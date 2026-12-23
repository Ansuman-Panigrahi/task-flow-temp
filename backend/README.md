# Build TaskFlow Backend — Spring Boot REST API

Act as a senior Java backend engineer. Build a clean, secure, production-oriented backend for the existing TaskFlow Angular application.

The backend must be implemented inside the existing `backend/` directory. First inspect the workspace and understand the frontend's Todo model and functionality. Do not modify the Angular frontend unless absolutely necessary.

The objective is to build a functional REST API using Java 21, Spring Boot, Spring Security, OAuth2, Hibernate, Spring Data JPA and MySQL.

# 1. Technology Stack

Use:

- Java 21
- Latest stable Spring Boot version compatible with Java 21.
- Maven
- Spring Web
- Spring Security
- Spring Security OAuth2 Client
- Spring Data JPA
- Hibernate ORM
- MySQL 8+
- Jakarta Validation
- JWT authentication
- Flyway database migrations
- Lombok (only where it improves readability)
- JUnit 5 and Mockito
- Spring Boot Actuator
- Springdoc OpenAPI / Swagger UI

Use compatible dependency versions managed through Spring Boot dependency management. Avoid unnecessary dependencies.

# 2. Architecture

Use a modular monolithic architecture with a layered structure.

Organize packages by feature rather than putting every class into one large package.

Suggested structure:

```text
backend/
├── src/
│   ├── main/
│   │   ├── java/com/taskflow/
│   │   │   ├── TaskflowApplication.java
│   │   │   ├── config/
│   │   │   ├── security/
│   │   │   ├── auth/
│   │   │   │   ├── controller/
│   │   │   │   ├── service/
│   │   │   │   └── dto/
│   │   │   ├── user/
│   │   │   │   ├── entity/
│   │   │   │   ├── repository/
│   │   │   │   ├── service/
│   │   │   │   └── dto/
│   │   │   ├── task/
│   │   │   │   ├── controller/
│   │   │   │   ├── entity/
│   │   │   │   ├── repository/
│   │   │   │   ├── service/
│   │   │   │   └── dto/
│   │   │   ├── common/
│   │   │   │   ├── exception/
│   │   │   │   └── response/
│   │   └── resources/
│   │       ├── application.yml
│   │       └── db/migration/
│   └── test/
├── pom.xml
└── README.md
```

You may adjust the package structure if necessary, but maintain separation of responsibilities.

# 3. Database — MySQL

Create a MySQL database named `taskflow`.

Use Hibernate/JPA for ORM and MySQL for persistence.

## User entity

Fields:

- id — UUID or generated identifier.
- name.
- email — unique and not null.
- picture/profile image URL.
- provider — GOOGLE.
- providerId — Google account identifier.
- createdAt.
- updatedAt.

## Task entity

Fields:

- id — UUID.
- title — required, maximum 255 characters.
- description — optional text.
- completed — boolean, default false.
- priority — enum: LOW, MEDIUM, HIGH.
- dueDate — optional date.
- createdAt.
- updatedAt.
- user — Many-to-One relationship with User.

A user must only be able to access and modify their own tasks.

## Database optimization

Do not simply create tables without considering query performance.

Implement appropriate indexes:

- Unique index on user email.
- Index on task user_id.
- Composite index on user_id and completed.
- Composite index on user_id and due_date.

Evaluate whether a composite index on `(user_id, completed, due_date)` would better support the actual filtering queries. Avoid redundant indexes.

Use appropriate constraints:

- Primary keys.
- Foreign keys.
- Unique constraints.
- Not-null constraints.

Use Flyway migrations to manage database schema changes.

Configure Hibernate with `ddl-auto: validate` rather than automatic schema creation or updates in the normal application configuration.

Use `@Table`, `@Column`, `@Index`, `@UniqueConstraint` and relationship annotations appropriately.

Explain the indexing decisions in the README.

# 4. Spring Data JPA and Hibernate

Use:

- `@Entity`
- `@Id`
- `@GeneratedValue`
- `@ManyToOne`
- `@OneToMany` only where genuinely needed.
- `@JoinColumn`
- `@Enumerated`
- `@CreationTimestamp` or equivalent lifecycle management.
- `@UpdateTimestamp` or equivalent lifecycle management.
- `JpaRepository`
- Derived query methods and JPQL where appropriate.
- `@Transactional` for transactional service operations.

Important requirements:

- Avoid unnecessary bidirectional relationships.
- Prevent infinite JSON serialization caused by entity relationships.
- Never expose JPA entities directly from REST controllers.
- Use DTOs for requests and responses.
- Avoid N+1 queries.
- Understand and use lazy loading appropriately.
- Avoid unnecessary EAGER relationships.

# 5. Authentication — Google OAuth2 + JWT

Implement authentication using Spring Security.

Authentication flow:

1. Angular redirects the user to the backend Google OAuth2 login endpoint.
2. Spring Security redirects to Google's authorization page.
3. Google authenticates the user and redirects back to the backend.
4. Backend validates the OAuth2 login response.
5. Backend identifies the user using the Google provider ID and email.
6. If the user does not exist, create a user record.
7. Backend generates its own signed JWT.
8. Redirect the browser to the Angular frontend with the authentication result handled securely.

Important security requirements:

- Never expose Google client secrets or JWT signing secrets in Angular.
- Read credentials from environment variables.
- Use a secure JWT signing key.
- Validate JWT signature and expiration.
- Use Spring Security's JWT resource-server support where appropriate.
- Implement a JWT authentication filter or equivalent Spring Security authentication mechanism.
- Protect task endpoints.
- Allow unauthenticated access only to necessary public endpoints and OAuth2 authentication routes.
- Configure CORS for the Angular development origin.
- Use secure handling of JWTs. Prefer an HttpOnly, Secure cookie with appropriate SameSite settings over exposing tokens in URLs or browser local storage.
- Never place JWTs in query parameters.
- Configure CSRF protection appropriately for the chosen cookie-based authentication approach.
- Do not trust user IDs supplied by Angular to determine task ownership.

Provide a clear explanation of the OAuth2 login flow and subsequent JWT-authenticated API requests in README.md.

# 6. REST API Endpoints

Use `/api/v1` as the API base path.

## Authentication

Implement:

```http
GET /api/v1/auth/me
POST /api/v1/auth/logout
```

Configure Google OAuth2 login through Spring Security.

`auth/me` should return the currently authenticated user's profile.

Logout should invalidate the authentication session/token cookie as appropriate.

## Tasks

Implement:

```http
GET    /api/v1/tasks
GET    /api/v1/tasks/{id}
POST   /api/v1/tasks
PUT    /api/v1/tasks/{id}
PATCH  /api/v1/tasks/{id}/complete
DELETE /api/v1/tasks/{id}
```

Support optional filtering:

```http
GET /api/v1/tasks?status=ACTIVE
GET /api/v1/tasks?status=COMPLETED
GET /api/v1/tasks?priority=HIGH
GET /api/v1/tasks?dueDate=2026-12-23
```

Combine filters when appropriate.

Add pagination and sorting using Spring Data's `Pageable`.

Use correct HTTP status codes:

- 200 OK
- 201 Created
- 204 No Content
- 400 Bad Request
- 401 Unauthorized
- 403 Forbidden
- 404 Not Found
- 500 Internal Server Error

# 7. DTOs and Validation

Create separate DTOs for:

- CreateTaskRequest
- UpdateTaskRequest
- TaskResponse
- UserResponse

Use Jakarta Bean Validation:

- `@NotBlank`
- `@Size`
- `@NotNull`
- Other relevant constraints.

Do not accept user ownership information from the request body. Derive the authenticated user from Spring Security's SecurityContext.

# 8. Exception Handling

Implement centralized exception handling using `@RestControllerAdvice`.

Handle:

- Resource not found.
- Validation failures.
- Invalid request data.
- Unauthorized access.
- Access denied.
- Database-related failures.

Return consistent error responses containing:

- timestamp
- status
- error
- message
- path

Never expose internal exception traces or sensitive database details to clients.

# 9. Spring AI + OpenRouter Integration

Add an AI feature using Spring AI.

Use OpenRouter as the model provider through its OpenAI-compatible API.

Configure:

- Spring AI ChatClient.
- OpenRouter base URL.
- API key from an environment variable.
- Configurable model name.

Implement:

```http
POST /api/v1/ai/generate-tasks
```

Example request:

```json
{
  "prompt": "Help me prepare for my Spring Boot interview tomorrow"
}
```

Expected behavior:

- Send the user's prompt to the configured LLM through Spring AI.
- Ask the model to generate a structured list of tasks.
- Return structured JSON containing task titles, descriptions, priorities and optional due dates.
- Validate the model output before returning it.
- Do not automatically save generated tasks unless the user explicitly confirms.
- Handle model failures and invalid responses gracefully.
- Keep the OpenRouter API key strictly on the backend.

Keep AI functionality separate from task CRUD logic.

# 10. Unit and Integration Testing

Use JUnit 5, Mockito and Spring Boot Test.

Write meaningful tests for:

- TaskService.
- TaskController.
- TaskRepository where appropriate.
- Task creation and validation.
- Task completion.
- Task deletion.
- Task ownership enforcement.
- Authentication-related security rules.

Understand the difference between:

- `@Mock`
- `@InjectMocks`
- `@MockBean` / `@MockitoBean` depending on the Spring Boot version.
- `@WebMvcTest`
- `@DataJpaTest`
- `@SpringBootTest`

Use Mockito for isolated unit tests and Spring test slices for integration-focused tests.

Do not write meaningless tests just to increase test count.

# 11. Configuration

Use `application.yml`.

Keep sensitive values outside source code:

```yaml
spring:
  datasource:
    url: ${DB_URL}
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}

  security:
    oauth2:
      client:
        registration:
          google:
            client-id: ${GOOGLE_CLIENT_ID}
            client-secret: ${GOOGLE_CLIENT_SECRET}

  jpa:
    hibernate:
      ddl-auto: validate

app:
  jwt:
    secret: ${JWT_SECRET}

  frontend-url: ${FRONTEND_URL}

  ai:
    api-key: ${OPENROUTER_API_KEY}
    model: ${OPENROUTER_MODEL}
```

Adjust the actual Spring AI OpenRouter configuration to match the selected compatible Spring AI starter and version.

Provide a `.env.example` or environment-variable documentation containing placeholders only. Never commit actual secrets.

# 12. Swagger / API Documentation

Configure Swagger UI using Springdoc OpenAPI.

Document:

- Authentication endpoints.
- Task CRUD endpoints.
- Request and response DTOs.
- Validation rules.
- HTTP status codes.
- Authentication requirements.

Make it possible to inspect and test API endpoints through Swagger UI.

# 13. Code Quality

- Follow SOLID principles where appropriate.
- Keep controllers thin.
- Put business logic in services.
- Keep database operations in repositories.
- Use constructor injection.
- Avoid field injection.
- Use meaningful naming.
- Avoid unnecessary design patterns and abstractions.
- Avoid exposing entities directly.
- Add useful logging without logging passwords, tokens or sensitive information.
- Keep the application a modular monolith. Do not introduce microservices.

# 14. README and Learning Documentation

Create a useful README containing:

1. Project overview.
2. Technology stack.
3. Architecture diagram.
4. Package structure.
5. Database schema and indexes.
6. OAuth2 login and JWT authentication flow.
7. Task request lifecycle.
8. Hibernate and JPA usage.
9. Spring AI and OpenRouter integration.
10. API endpoint documentation.
11. Environment variable setup.
12. How to run the application.
13. How to run tests.

Explain important technical decisions instead of just listing technologies.

# 15. Implementation Process

Do not generate everything blindly in one pass.

Follow these stages:

1. Inspect the existing workspace and Angular Todo model.
2. Create the Spring Boot Maven project.
3. Configure MySQL and Flyway.
4. Implement User and Task entities and repositories.
5. Implement task CRUD APIs.
6. Add validation and global exception handling.
7. Implement Google OAuth2 and JWT security.
8. Add Spring AI with OpenRouter.
9. Write unit and integration tests.
10. Configure Swagger and document the project.
11. Run Maven tests and a production build.
12. Fix compilation, configuration and runtime errors.

After each stage, explain what was implemented and list any manual configuration required.

Do not claim a feature is complete unless it has been implemented and verified.

**Final objective:** Deliver a working, secure Spring Boot backend that integrates with the existing Angular TaskFlow frontend and provides a solid example of real-world Java backend development.