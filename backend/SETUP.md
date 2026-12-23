# TaskFlow Backend Setup & RBAC Guide

## Overview
Spring Boot 3.4.5 (Java 21) REST API with:
- **Google OAuth2 Login** → issues a signed **JWT** stored in an `HttpOnly`, `SameSite=Lax` cookie (`taskflow_token`).
- **RBAC (`USER` / `ADMIN`)**:
  - `USER` (and `ADMIN`): `/api/v1/tasks/**`, `/api/v1/ai/**`, `/api/v1/auth/me`
  - `ADMIN` only: `/api/v1/admin/**` (`overview`, `users`, `users/{id}/role`, `tasks`, `tasks/{id}`)
  - Emails listed in `ADMIN_EMAILS` (comma-separated) are automatically granted `ADMIN` on OAuth2 login.
- **MySQL 8+ with Flyway** (`V1__init_schema.sql`, Hibernate `ddl-auto: validate`).
- **OpenRouter AI** via `POST /api/v1/ai/generate-tasks` (uses `RestClient`, never auto-saves).
- **Swagger UI** at `http://localhost:8080/swagger-ui.html`.

## Environment Variables
Copy `.env.example` values into your environment / IDE run configuration:
- `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
  - Google Cloud Console redirect URI: `http://localhost:8080/login/oauth2/code/google`
- `JWT_SECRET` (32+ chars), `JWT_COOKIE_SECURE` (`false` for local HTTP, `true` for HTTPS)
- `FRONTEND_URL` (`http://localhost:4200`)
- `ADMIN_EMAILS` (e.g. `you@gmail.com`)
- `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`

## Run & Test
(Requires Maven 3.9+ and MySQL 8+ running locally.)
```powershell
cd backend
mvn test
mvn spring-boot:run
```

## OAuth2 + JWT Flow
1. Angular navigates to `http://localhost:8080/oauth2/authorization/google`.
2. Google authenticates and redirects to `/login/oauth2/code/google`.
3. `OAuth2AuthenticationSuccessHandler` upserts the user, assigns `ADMIN` if email is in `ADMIN_EMAILS`, signs a JWT, sets the `HttpOnly` cookie, and redirects to `${FRONTEND_URL}/oauth2/callback`.
4. Angular calls `GET /api/v1/auth/me` with `withCredentials: true`, reads the user's `role`, and routes `ADMIN` → `/admin/overview` or `USER` → `/app/all`.
