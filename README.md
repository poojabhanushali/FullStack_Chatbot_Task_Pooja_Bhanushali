# DroneTV AI Support & Lead Assistant

Full-stack web application built for the **IPAGE Group — Full Stack Developer Intern** practical technical assignment.

The platform pairs an original DroneTV business website with a guided, rule-based support assistant, validated enquiry collection, a RESTful Express.js backend, persistent **Cloud SQL for PostgreSQL** storage via **Drizzle ORM**, and a protected **Admin Enquiry Dashboard**.

> Recommended GitHub repository name: `FullStack_Chatbot_Task_FirstName_LastName`

## Architecture

```
React + TypeScript (Vite) Frontend
        │  REST JSON / Bearer Firebase ID Token
        ▼
Node.js + Express.js + TypeScript Backend (server.ts)
        │  Zod Validation · Helmet · CORS · Rate Limiting · Auth Middleware
        ▼
Drizzle ORM (node-postgres Pool, parameterized queries)
        │  Unix Socket / Cloud SQL Auth Proxy
        ▼
Cloud SQL for PostgreSQL (users, enquiries, chat_sessions, chat_messages)
```

## Key Features

- **Public Business Website**
  - Responsive Home, Services, Training & Workshops, Support Assistant, and Contact pages.
  - Original DroneTV layout using only verified business context and contact details from `https://dronetv.in`.
  - Default light mode with an optional dark mode toggle.
  - Centralized content configuration (`src/data/droneTvContent.ts`).
- **Rule-Based Support Assistant**
  - Available both as a floating chat widget across public pages and on a dedicated `/chat` page.
  - Answers all 7 required predefined questions plus keyword/variation matching and graceful fallback for unknown queries.
  - Maintains session conversation history, shows timestamps, supports Reset Conversation, and logs exchanges to PostgreSQL.
  - Does not pretend to use generative AI — explicitly runs a curated, deterministic rule engine (`src/services/chatbotEngine.ts`).
  - Collects enquiries directly inside the chat panel (`source: "Chatbot"`).
- **Enquiry Management & REST API**
  - Full CRUD endpoints: `POST`, `GET`, `GET /:id`, `PUT /:id`, `PATCH /:id`, `DELETE /:id`.
  - Frontend and backend validation with Zod, HTML stripping/sanitization, phone/email validation, and recent-duplicate detection (`409 Conflict`).
  - Server-side search, filtering (`userType`, `status`, `source`), sorting, and pagination.
- **Secure Admin Dashboard (`/admin`)**
  - Protected via Google Sign-In (Firebase Authentication) with server-side ID token verification (`firebase-admin`) and PostgreSQL role authorization.
  - Live database-driven counts for Total, New, Contacted, In Progress, and Closed enquiries plus User Type and Source breakdowns.
  - Inline status updates, full detail editing modal with coordinator notes, and confirmation dialog for deletions.
  - No public admin registration route.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router, Tailwind CSS v4, Lucide Icons |
| Backend | Node.js, Express.js, TypeScript (`tsx`), Zod, Helmet, CORS, `express-rate-limit` |
| Database | Cloud SQL for PostgreSQL, Drizzle ORM, `pg` |
| Auth | Firebase Authentication (Google Sign-In) + `firebase-admin` token verification |

## Project Structure

```
server.ts                         # Express entry point, security middleware, Vite integration
src/
  components/                     # Navbar, Footer, ChatbotWidget, EnquiryForm, modals, guards
  context/                        # AuthContext, ThemeContext, ToastContext
  data/droneTvContent.ts          # Centralized verified DroneTV content & contact info
  db/
    schema.ts                     # PostgreSQL tables & indexes (Drizzle)
    index.ts                      # Lazy pg.Pool connection manager (SQL_* env vars)
    drizzle.config.ts             # Drizzle Kit configuration
    users.ts                      # Atomic user sync & admin role logic
    enquiries.ts                  # Parameterized CRUD, filtering, pagination & stats
    chat.ts                       # Persistent chat session & message logging
  lib/
    firebase.ts                   # Client Firebase Auth SDK
    firebase-admin.ts             # Server Firebase Admin verifier
  middleware/auth.ts              # requireAuth & requireAdmin Express middleware
  pages/                          # Home, Services, Courses, Contact, Chat, AdminLogin, AdminDashboard
  routes/                         # auth, chat, dashboard, enquiries REST routers
  services/
    api.ts                        # Typed frontend API client
    chatbotEngine.ts              # Predefined rule-based response engine
  validators/enquiry.ts           # Zod validation & sanitization helpers
  types/index.ts                  # Shared frontend TypeScript interfaces
docs/
  API_DOCUMENTATION.md            # Detailed REST endpoint specs & examples
  DATABASE_SETUP.md               # PostgreSQL schema, indexes & setup guide
```

## Environment Variables

Copy `.env.example` and configure your environment (never commit secrets):

- `APP_URL` — Public base URL of the app (used for CORS allowlist).
- `SQL_HOST` — PostgreSQL host or Cloud SQL Auth Proxy Unix socket path.
- `SQL_PORT` — Optional PostgreSQL port when not using the default `5432`.
- `SQL_USER` — Application database user (read/write).
- `SQL_PASSWORD` — Application database password.
- `SQL_DB_NAME` — PostgreSQL database name.
- `SQL_ADMIN_USER` / `SQL_ADMIN_PASSWORD` — Dev-only credentials used by Drizzle Kit when pushing schema changes.
- `ADMIN_EMAILS` — Optional comma-separated list of Google email addresses always granted `admin` role.

## Admin Setup

- Sign in at `/admin/login` using Google.
- If no user with `role = 'admin'` exists yet in the PostgreSQL `users` table, the first verified Google account is atomically assigned `admin` access.
- Subsequent accounts default to `viewer` unless their email is listed in `ADMIN_EMAILS` or updated in PostgreSQL.

## API Endpoints Overview

See [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md) for complete request/response payloads.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server liveness check |
| `POST` | `/api/chat/message` | Public | Rule-based assistant reply & session logging |
| `POST` | `/api/enquiries` | Public | Create a new enquiry |
| `GET` | `/api/enquiries` | Admin | List enquiries (search, filter, sort, paginate) |
| `GET` | `/api/enquiries/:id` | Admin | Fetch a single enquiry |
| `PUT` / `PATCH` | `/api/enquiries/:id` | Admin | Update enquiry details or status |
| `DELETE` | `/api/enquiries/:id` | Admin | Delete an enquiry permanently |
| `GET` | `/api/auth/me` | Authenticated | Return synced account profile and role |
| `POST` | `/api/auth/login` | Authenticated | Verify admin access and return profile |
| `POST` | `/api/auth/logout` | Public | Stateless logout acknowledgment |
| `GET` | `/api/dashboard/stats` | Admin | Live enquiry counts by status, type, and source |
| `GET` | `/api/dashboard/recent-enquiries` | Admin | Most recent enquiries |

## Commands

```bash
# Install dependencies
npm install

# Run full-stack development server (Express + Vite on port 3000)
npm run dev

# Push Drizzle schema to PostgreSQL
npx drizzle-kit push --config=src/db/drizzle.config.ts

# Type-check codebase
npm run lint

# Build frontend for production
npm run build

# Start production Express server
NODE_ENV=production npm start
```

## Security Measures

- Parameterized Drizzle ORM queries preventing SQL injection.
- Zod schema validation and HTML stripping on all untrusted inputs.
- Verified Firebase ID tokens on all protected admin routes.
- Helmet security headers, restricted CORS origins, and rate limiting on write/auth/chat routes.
- Sanitized error responses that never expose stack traces or database credentials.
- Safe React text rendering (no raw HTML injection).
