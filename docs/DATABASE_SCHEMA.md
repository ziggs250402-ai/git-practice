# TypeMind AI — Database Schema

This document describes the PostgreSQL schema initialized by `server/database.js`.
The application creates missing tables and indexes at startup with `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS`; it does not currently use a migration framework.

## ERD

Mở sơ đồ trực tiếp tại [DATABASE_ERD.svg](./DATABASE_ERD.svg). Sơ đồ Mermaid bên dưới cũng được giữ lại để chỉnh sửa khi schema thay đổi.

## Entity relationships

```mermaid
erDiagram
    users ||--o{ practice_sessions : has
    users ||--o{ user_favorites : saves
    vocabulary ||--o{ user_favorites : favorited
    users ||--o| user_goals : sets
    users ||--o{ collections : owns
    collections ||--o{ collection_items : contains
    vocabulary ||--o{ collection_items : included
    users ||--o{ documents : owns
    users ||--o{ user_progress : tracks
    users ||--o{ daily_plans : plans
    users ||--o{ abuse_reports : submits
    users ||--o{ game_scores : earns
    users ||--o{ user_vocabulary_status : learns
    vocabulary ||--o{ user_vocabulary_status : tracks
    users ||--o{ quiz_attempts : completes
    topics |o--o{ quiz_attempts : categorizes
    topics ||--o{ vocabulary : groups
    topics ||--o{ practice_sessions : categorizes
```

`practice_sessions.user_id` and `practice_sessions.topic_id` are nullable. `abuse_reports.user_id` is nullable so a report can remain after its user account is removed.

## Tables

### `users`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `id` | `BIGINT` | Primary key, generated identity | User identifier |
| `name` | `VARCHAR(60)` | Not null | Display name |
| `email` | `VARCHAR(254)` | Not null, unique | Login email |
| `password_hash` | `VARCHAR(255)` | Not null | bcrypt password hash; never store a plain password |
| `role` | `VARCHAR(20)` | Not null, default `'user'` | Application role, normally `user` or `admin` |
| `status` | `VARCHAR(20)` | Not null, default `'active'` | Account status, normally `active` or `blocked` |
| `created_at` | `TIMESTAMP` | Not null, default current timestamp | Creation time |

### `topics`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `id` | `BIGINT` | Primary key, generated identity | Topic identifier |
| `name` | `VARCHAR(50)` | Not null, unique | Topic name |
| `description` | `VARCHAR(500)` | Not null, default `''` | Topic description |
| `status` | `VARCHAR(20)` | Not null, default `'active'` | Topic visibility/status |

### `vocabulary`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `id` | `BIGINT` | Primary key, generated identity | Vocabulary identifier |
| `word` | `VARCHAR(40)` | Not null | English word |
| `meaning` | `VARCHAR(100)` | Not null | Vietnamese meaning |
| `level` | `VARCHAR(2)` | Not null | CEFR level used by the app (A1, A2, B1) |
| `topic_id` | `BIGINT` | Not null, FK → `topics.id` | Owning topic |

Unique constraint: (`word`, `topic_id`). Deleting a topic referenced by vocabulary is restricted by the foreign key unless its vocabulary rows are deleted first.

### `practice_sessions`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `id` | `BIGINT` | Primary key, generated identity | Session identifier |
| `user_id` | `BIGINT` | Nullable, FK → `users.id` | Account that owns the session; null for guest sessions |
| `mode` | `VARCHAR(20)` | Not null | Practice mode |
| `topic_id` | `BIGINT` | Nullable, FK → `topics.id` | Selected topic, if any |
| `target` | `TEXT` | Not null | Text shown to type |
| `typed` | `TEXT` | Not null | Text entered by the player |
| `duration` | `INTEGER` | Not null | Elapsed duration in seconds |
| `wpm` | `DOUBLE PRECISION` | Not null | Words per minute |
| `accuracy` | `DOUBLE PRECISION` | Not null | Accuracy percentage/value calculated by the app |
| `correct_chars` | `INTEGER` | Not null | Correct characters |
| `total_chars` | `INTEGER` | Not null | Characters entered |
| `created_at` | `TIMESTAMP` | Not null, default current timestamp | Session time |

Index: `idx_sessions_user` on (`user_id`, `created_at`).

### `user_favorites`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `user_id` | `BIGINT` | Not null, FK → `users.id` with `ON DELETE CASCADE` | User who saved the word |
| `vocabulary_id` | `BIGINT` | Not null, FK → `vocabulary.id` with `ON DELETE CASCADE` | Saved vocabulary item |
| `created_at` | `TIMESTAMP` | Not null, default current timestamp | Save time |

Composite primary key: (`user_id`, `vocabulary_id`).

### `user_goals`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `user_id` | `BIGINT` | Primary key, FK → `users.id` with `ON DELETE CASCADE` | User who owns the goal |
| `daily_minutes` | `INTEGER` | Not null, default `10` | Daily practice goal in minutes |
| `daily_wpm` | `DOUBLE PRECISION` | Not null, default `30` | Target typing speed |
| `updated_at` | `TIMESTAMP` | Not null, default current timestamp | Last update time |

### `collections`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `id` | `BIGINT` | Primary key, generated identity | Collection identifier |
| `user_id` | `BIGINT` | Not null, FK → `users.id` with `ON DELETE CASCADE` | Owner |
| `name` | `VARCHAR(60)` | Not null | Collection name |
| `created_at` | `TIMESTAMP` | Not null, default current timestamp | Creation time |

Unique constraint: (`user_id`, `name`).

### `collection_items`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `collection_id` | `BIGINT` | Not null, FK → `collections.id` with `ON DELETE CASCADE` | Parent collection |
| `vocabulary_id` | `BIGINT` | Not null, FK → `vocabulary.id` with `ON DELETE CASCADE` | Included word |

Composite primary key: (`collection_id`, `vocabulary_id`).

### `documents`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `id` | `BIGINT` | Primary key, generated identity | Document identifier |
| `user_id` | `BIGINT` | Not null, FK → `users.id` with `ON DELETE CASCADE` | Owner |
| `name` | `VARCHAR(120)` | Not null | Document name |
| `content` | `TEXT` | Not null | Document content |
| `created_at` | `TIMESTAMP` | Not null, default current timestamp | Creation time |

### `user_progress`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `user_id` | `BIGINT` | Not null, FK → `users.id` with `ON DELETE CASCADE` | User |
| `unit_id` | `VARCHAR(100)` | Not null | Learning unit identifier |
| `score` | `DOUBLE PRECISION` | Not null, default `0` | Progress score |
| `completed_at` | `TIMESTAMP` | Nullable | Completion time; null means not completed |

Composite primary key: (`user_id`, `unit_id`).

### `daily_plans`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `id` | `BIGINT` | Primary key, generated identity | Plan identifier |
| `user_id` | `BIGINT` | Not null, FK → `users.id` with `ON DELETE CASCADE` | Owner |
| `plan_date` | `DATE` | Not null | Plan date |
| `title` | `VARCHAR(200)` | Not null | Planned activity |
| `completed` | `BOOLEAN` | Not null, default `FALSE` | Completion flag |

Unique constraint: (`user_id`, `plan_date`, `title`).

### `abuse_reports`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `id` | `BIGINT` | Primary key, generated identity | Report identifier |
| `user_id` | `BIGINT` | Nullable, FK → `users.id` with `ON DELETE SET NULL` | Reporting user, if signed in |
| `reason` | `VARCHAR(100)` | Not null | Report category |
| `details` | `VARCHAR(2000)` | Not null, default `''` | Report details |
| `status` | `VARCHAR(20)` | Not null, default `'open'` | Report workflow status |
| `created_at` | `TIMESTAMP` | Not null, default current timestamp | Submission time |

### `game_scores`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `id` | `BIGINT` | Primary key, generated identity | Score record identifier |
| `user_id` | `BIGINT` | Not null, FK → `users.id` with `ON DELETE CASCADE` | Player |
| `game` | `VARCHAR(30)` | Not null | Game identifier |
| `score` | `INTEGER` | Not null | Score |
| `created_at` | `TIMESTAMP` | Not null, default current timestamp | Score time |

### `user_vocabulary_status`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `user_id` | `BIGINT` | Not null, FK → `users.id` with `ON DELETE CASCADE` | Learner |
| `vocabulary_id` | `BIGINT` | Not null, FK → `vocabulary.id` with `ON DELETE CASCADE` | Tracked word |
| `status` | `VARCHAR(20)` | Not null, default `'learning'`, CHECK: `learning`, `learned`, or `review` | Learning state |
| `updated_at` | `TIMESTAMP` | Not null, default current timestamp | Last status change |

Composite primary key: (`user_id`, `vocabulary_id`).

### `quiz_attempts`

| Column | Type | Rules / default | Description |
| --- | --- | --- | --- |
| `id` | `BIGINT` | Primary key, generated identity | Quiz attempt identifier |
| `user_id` | `BIGINT` | Not null, FK → `users.id` with `ON DELETE CASCADE` | Learner |
| `quiz_type` | `VARCHAR(30)` | Not null | Quiz format: multiple choice, fill blank, or matching |
| `topic_id` | `BIGINT` | Nullable, FK → `topics.id` | Topic used for the quiz |
| `level` | `VARCHAR(2)` | Not null | CEFR level |
| `correct_count` | `INTEGER` | Not null | Number of correct answers |
| `total_questions` | `INTEGER` | Not null | Questions in the attempt |
| `created_at` | `TIMESTAMP` | Not null, default current timestamp | Attempt time |

## Notes

- All timestamps are PostgreSQL `TIMESTAMP` values without an explicit time zone. The connection pool sets the session time zone to UTC.
- Role, level, mode, and game values are validated in application code where applicable; vocabulary status has a database `CHECK` constraint.
- Foreign keys without an explicit `ON DELETE` clause use PostgreSQL's default `NO ACTION` behavior.
- This file is documentation only. Update it alongside `server/database.js` whenever tables, columns, constraints, or indexes change.
