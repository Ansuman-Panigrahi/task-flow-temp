-- TaskFlow Initial Schema
-- Indexing rationale:
-- 1. uk_users_email: enforces unique email and accelerates OAuth2 lookup by email.
-- 2. uk_users_provider_id: accelerates lookup by OAuth2 provider + provider_id.
-- 3. idx_tasks_user_completed_due_date: composite index matching user task list filtering
--    by (user_id, completed, due_date) without redundant single-column indexes on user_id.
-- 4. idx_tasks_user_due_date: supports Today / Upcoming views across both active & completed tasks.

CREATE TABLE users (
    id          BINARY(16)   NOT NULL,
    name        VARCHAR(150) NOT NULL,
    email       VARCHAR(255) NOT NULL,
    picture     VARCHAR(500) NULL,
    provider    VARCHAR(30)  NOT NULL,
    provider_id VARCHAR(255) NOT NULL,
    role        VARCHAR(20)  NOT NULL DEFAULT 'USER',
    created_at  DATETIME(6)  NOT NULL,
    updated_at  DATETIME(6)  NOT NULL,
    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT uk_users_provider_id UNIQUE (provider, provider_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tasks (
    id          BINARY(16)   NOT NULL,
    title       VARCHAR(255) NOT NULL,
    description TEXT         NULL,
    completed   BOOLEAN      NOT NULL DEFAULT FALSE,
    priority    VARCHAR(20)  NOT NULL DEFAULT 'MEDIUM',
    due_date    DATE         NULL,
    user_id     BINARY(16)   NOT NULL,
    created_at  DATETIME(6)  NOT NULL,
    updated_at  DATETIME(6)  NOT NULL,
    CONSTRAINT pk_tasks PRIMARY KEY (id),
    CONSTRAINT fk_tasks_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_tasks_user_completed_due_date (user_id, completed, due_date),
    INDEX idx_tasks_user_due_date (user_id, due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
