# DroneTV Database Setup Guide (PostgreSQL / Cloud SQL)

DroneTV uses **Cloud SQL for PostgreSQL** managed via **Drizzle ORM** (`src/db/schema.ts`).

## Tables & Indexes

### 1. `users`
Stores verified Firebase Auth accounts and server-enforced roles.
- `id` `SERIAL PRIMARY KEY`
- `uid` `TEXT UNIQUE NOT NULL` (Firebase Auth UID)
- `email` `TEXT NOT NULL`
- `display_name` `TEXT`
- `role` `TEXT NOT NULL DEFAULT 'viewer'` (`'admin'` | `'viewer'`)
- `created_at` `TIMESTAMP NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMP NOT NULL DEFAULT NOW()`
- Indexes: `users_email_idx`, `users_role_idx`

### 2. `enquiries`
Stores all customer, student, and general enquiries submitted from the website, contact form, or support assistant.
- `id` `SERIAL PRIMARY KEY`
- `reference_code` `TEXT UNIQUE NOT NULL`
- `full_name` `TEXT NOT NULL`
- `email` `TEXT NOT NULL`
- `phone` `TEXT NOT NULL`
- `user_type` `TEXT NOT NULL DEFAULT 'Customer'` (`'Student'` | `'Customer'` | `'Other'`)
- `interest` `TEXT NOT NULL`
- `subject` `TEXT`
- `message` `TEXT NOT NULL`
- `source` `TEXT NOT NULL DEFAULT 'Website'` (`'Website'` | `'Chatbot'` | `'Contact Form'`)
- `status` `TEXT NOT NULL DEFAULT 'New'` (`'New'` | `'Contacted'` | `'In Progress'` | `'Closed'`)
- `notes` `TEXT`
- `created_at` `TIMESTAMP NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMP NOT NULL DEFAULT NOW()`
- Indexes: `enquiries_status_idx`, `enquiries_user_type_idx`, `enquiries_source_idx`, `enquiries_email_idx`, `enquiries_created_at_idx`

### 3. `chat_sessions`
Tracks guided chatbot conversations.
- `id` `SERIAL PRIMARY KEY`
- `session_key` `TEXT UNIQUE NOT NULL`
- `user_message_count` `INTEGER NOT NULL DEFAULT 0`
- `last_intent` `TEXT`
- `enquiry_submitted` `BOOLEAN NOT NULL DEFAULT FALSE`
- `created_at` `TIMESTAMP NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMP NOT NULL DEFAULT NOW()`
- Index: `chat_sessions_updated_at_idx`

### 4. `chat_messages`
Stores individual user and assistant turns linked to `chat_sessions.id` (`ON DELETE CASCADE`).
- `id` `SERIAL PRIMARY KEY`
- `session_id` `INTEGER NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE`
- `sender` `TEXT NOT NULL` (`'user'` | `'bot'`)
- `content` `TEXT NOT NULL`
- `intent` `TEXT`
- `created_at` `TIMESTAMP NOT NULL DEFAULT NOW()`
- Index: `chat_messages_session_id_idx`

## Applying Schema Changes

Ensure `SQL_HOST`, `SQL_DB_NAME`, `SQL_ADMIN_USER`, and `SQL_ADMIN_PASSWORD` are set, then push schema updates:

```bash
npx drizzle-kit push --config=src/db/drizzle.config.ts --force
```

## Verification Query

```sql
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;
```
