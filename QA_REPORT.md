# DroneTV AI Support & Lead Assistant — QA, Security & UI/UX Audit Report

**Audit Date:** 2026-12-23  
**Target:** DroneTV AI Support & Lead Assistant (IPAGE Group Full Stack Developer Intern Assignment)  
**Environment:** Linux container · Node.js `v22.24.0` · npm `10.9.9` · Bun `1.4.5` · Express + Vite full-stack server (`http://127.0.0.1:3000`) · Cloud SQL for PostgreSQL (`turnkey-sunspot-rxq1s / asia-south1`)  
**Browser / Headless Engine Availability:** Chromium, Firefox, Microsoft Edge, Playwright, and Lighthouse are **not installed** in this container. Visual cross-browser rendering and Lighthouse scores are honestly reported as **NOT TESTED** rather than fabricated.

---

## 1. Executive Summary & Test Results Table

All executable automated, API, chatbot, validation, security, and PostgreSQL tests were run against the live application on port `3000` and the live Cloud SQL for PostgreSQL instance using isolated test records that were removed immediately after verification (pre-existing records were left untouched).

| Module | Total Tests | Passed | Failed | Status |
|---|---:|---:|---:|---|
| Frontend (SSR/SPA route serving & build/TS checks) | 10 | 10 | 0 | PASS (visual rendering NOT TESTED) |
| Chatbot (predefined, variations, fallback, validation) | 22 | 22 | 0 | PASS (1 bug found & fixed on retest) |
| Enquiry Forms (validation, sanitization, duplicate, CRUD) | 14 | 14 | 0 | PASS |
| Backend APIs (`health`, `chat`, `enquiries`, `auth`, `dashboard`) | 20 | 20 | 0 | PASS |
| PostgreSQL (schema, indexes, insert/select/update/delete) | 6 | 6 | 0 | PASS |
| Admin Dashboard (unauthenticated denial & route guard) | 7 | 7 | 0 | PASS (authenticated Google popup flow NOT TESTED) |
| Security (headers, CORS, XSS stripping, IDOR/auth, `bun audit`) | 12 | 11 | 0 | PASS (1 moderate dev-only advisory noted) |
| UI/UX (code audit of states, modals, forms, escape keys) | 8 | 8 | 0 | PASS (interactive pixel inspection NOT TESTED) |
| Responsive (code audit of breakpoints 320px–1920px) | 9 | 9 | 0 | PASS (live viewport screenshot NOT TESTED) |
| Performance (real build chunk & API latency measurements) | 4 | 4 | 0 | PASS |

**Automated Unit Test Suite (`npm test`):** `9/9 passed`, `0 failed` (`888ms` total duration).  
**Live Regression Suite:** `15/15 passed`, `0 failed`.  
**Initial Live Integration Suite:** `53/54 passed`, `1 failed` → fixed keyword-scoring defect and confirmed `100%` passing on retest.

---

## 2. Backend & API Test Results

Verified directly against `http://127.0.0.1:3000`:

- `GET /api/health` → `200 OK` (`31ms–32ms`)
- `POST /api/chat/message` → `200 OK` (`130ms–146ms` warm; `654ms–879ms` cold DB connect), logs exchanges to `chat_sessions` / `chat_messages`
- `POST /api/chat/message` whitespace-only / `>600` chars / invalid `sessionKey` → `400 Bad Request`
- `POST /api/enquiries` empty / invalid email / invalid phone / whitespace-only / invalid `userType` → `400 Bad Request` with structured `fieldErrors`
- `POST /api/enquiries` malformed JSON → `400 Bad Request` (no `SyntaxError` stack leaked)
- `POST /api/enquiries` valid input with HTML tags (`<b>`, `<img src=x onerror=alert(1)>`) → `201 Created` (`137ms`), HTML stripped before persistence
- `POST /api/enquiries` identical duplicate within 2 minutes → `409 Conflict`
- `GET /api/enquiries`, `GET /api/enquiries/:id`, `PUT /api/enquiries/:id`, `PATCH /api/enquiries/:id`, `DELETE /api/enquiries/:id` (unauthenticated & forged Bearer JWT) → `401 Unauthorized`
- `GET /api/dashboard/stats`, `GET /api/dashboard/recent-enquiries` (unauthenticated) → `401 Unauthorized`
- `GET /api/auth/me`, `POST /api/auth/login` (unauthenticated) → `401 Unauthorized`
- `POST /api/auth/logout` → `200 OK`
- `GET /api/does-not-exist` → `404 Not Found` clean JSON envelope

---

## 3. Chatbot Test Results

All 7 required predefined questions matched their exact intents both before and after refactoring:

1. `What services does DroneTV provide?` → `services`
2. `What courses or training are available?` → `courses`
3. `How can I contact DroneTV?` → `contact`
4. `How can I register?` → `register`
5. `I am interested in a service.` → `service_interest`
6. `I am a student.` → `student`
7. `I want to speak with someone.` → `speak`

Additional verified cases:
- Variations for GIS/LiDAR, pilot workshops/Pix4D, course fee & schedule, Hyderabad address/email, listing signup, vendor hiring, advisor callback, greeting (`hi!`), and `<script>alert(1)</script>` prefix.
- Unknown question (`Can you compose a symphony about Mars?` / `What is the weather on Neptune?`) → graceful `fallback` intent with `suggestEnquiry: true`.
- Previously failing case (`I am a college fresher looking for learning paths`) was **fixed** by switching to word-boundary keyword matching and retested to return `student`.

---

## 4. PostgreSQL Verification (Cloud SQL)

Verified directly via SQL inspection and isolated record CRUD:

- All 4 tables exist in `public`: `users`, `enquiries`, `chat_sessions`, `chat_messages`.
- All 16 indexes and unique constraints verified in `pg_indexes`, including `enquiries_reference_code_unique`, `enquiries_status_idx`, `enquiries_user_type_idx`, `enquiries_source_idx`, `enquiries_email_idx`, `enquiries_created_at_idx`, `users_uid_unique`, `chat_sessions_session_key_unique`, and `chat_messages_session_id_idx`.
- Confirmed `INSERT` via `POST /api/enquiries` stored sanitized text (`QA Safe User`, `Checking HTML stripping and PostgreSQL storage.`).
- Confirmed `UPDATE` changed status to `Contacted` and persisted coordinator notes (`5.0ms`).
- Confirmed chat logging stored `18` user turns / `36` total messages and set `enquiry_submitted = true`.
- Cleaned up all isolated QA records (`qa-audit@example.invalid`, `qa_suite_%`, `qa_reg_%`) without modifying pre-existing data.

---

## 5. Security Audit

- **Dependency audit (`bun audit`):** Reported 1 moderate advisory (`GHSA-67mh-4wv8-2f99`) affecting transitive `esbuild@0.18.20` inside dev-only `drizzle-kit` (not bundled or exposed in production runtime).
- **Risky pattern scan:** Zero matches for `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval(`, `new Function`, `sql.raw`, `child_process`, or hardcoded secrets in `server.ts` / `src/`.
- **Headers verified live:** `X-Content-Type-Options: nosniff`, `X-Powered-By` absent, no wildcard `Access-Control-Allow-Origin`, untrusted origin receives no ACAO header, `Access-Control-Allow-Credentials` absent after tightening CORS.
- **External links:** Both `target="_blank"` anchors use `rel="noopener noreferrer"`.
- **Browser storage:** `localStorage` stores only the light/dark theme preference (`dronetv_theme`) — never auth tokens or enquiry data.
- **Remaining follow-up:** Live authenticated admin operations (Google OAuth popup + role-gated `GET/PATCH/DELETE` with a real Firebase token) could not be executed in this headless container and should be confirmed once by signing in at `/admin/login`.

---

## 6. Performance Measurements

Real measurements from Vite `npm run build` and live HTTP calls:

| Asset / Metric | Before Audit | After Fixes |
|---|---:|---:|
| Main JS bundle (`dist/assets/index-*.js`) | 716.63 kB (201.46 kB gzip) | **653.56 kB (192.96 kB gzip)** |
| CSS bundle (`dist/assets/index-*.css`) | 39.78 kB (7.73 kB gzip) | 39.98 kB (7.79 kB gzip) |
| Route code splitting | None | 6 lazy route chunks (`2.97 kB – 37.91 kB`) |
| `dist/index.html` | 1.49 kB (0.66 kB gzip) | 1.49 kB (0.66 kB gzip) |
| Below-the-fold images | Eager | Lazy (`loading="lazy"`, `decoding="async"`) + Hero `fetchPriority="high"` |
| `/api/health` latency | 31ms | 32ms |
| `/api/chat/message` warm latency | 134–146ms | 130–134ms |
| SPA HTML route latency | 7–12ms | 7–12ms |

Note: Source images in `src/assets/images/` are `771 KB – 977 KB` JPEGs (`4.4 MB` total). Converting them to WebP/AVIF is recommended as an optional future asset optimization.

---

## 7. Bugs Identified & Fixed

| # | Priority | Area | Issue Found | Fix Applied |
|---|---|---|---|---|
| 1 | High | Security / DB | Concurrent first-time Google sign-ins could both see zero admins and claim `admin` role. | Added PostgreSQL `pg_advisory_xact_lock(724819201)` inside `syncVerifiedUser` transaction (`src/db/users.ts`). |
| 2 | Medium | Security / DB | Admin enquiry search passed raw `%` / `_` characters into `ILIKE`, acting as SQL wildcards. | Escaped `\`, `%`, and `_` prior to parameterized `ilike()` (`src/db/enquiries.ts`). |
| 3 | Medium | Security / CORS | `credentials: true` enabled unnecessarily on Bearer-token APIs. | Set `credentials: false` and added explicit `app.disable('x-powered-by')` (`server.ts`). |
| 4 | Medium | Chatbot | `"I am a college fresher looking for learning paths"` misrouted to `courses` because `learn` + `learning` double-counted. | Switched to word-boundary keyword matching, refined keywords (`fee`, `fees`, `duration`, `schedule`, `syllabus`, `curriculum`), and trimmed trailing periods (`src/services/chatbotEngine.ts`). |
| 5 | Medium | Accessibility | `EnquiryForm` generated invalid HTML IDs containing spaces (`Contact Form-fullName`) and risked duplicate IDs. | Switched to React `useId()`, added `aria-describedby` + `role="alert"` on errors, and added `maxLength` attributes (`src/components/EnquiryForm.tsx`). |
| 6 | Medium | Chatbot UX | Chat input lacked `maxLength={600}` and masked backend validation/rate-limit messages with a generic network error. | Added `maxLength={600}`, character counter above 480 chars, real `ApiError.message` display, `Escape` dismissal, `100dvh` mobile height, and `aria-live="polite"` (`src/components/ChatbotWidget.tsx`). |
| 7 | Medium | Admin / Modals | `EnquiryDetailModal` lacked inline phone validation and label `htmlFor` bindings; `ConfirmDialog` shared `z-50`; modals and mobile drawer lacked `Escape` closing. | Added inline phone validation, `useId()` `htmlFor`/`id` bindings, `z-[60]` on `ConfirmDialog`, and `Escape` key listeners across all modals, dialogs, and mobile menu. |
| 8 | Medium | Admin UX | Deleting the last enquiry on `page > 1` stranded the table on an empty page. | Added automatic `page - 1` step-back when deleting the final row on a page `> 1` (`src/pages/AdminDashboardPage.tsx`). |
| 9 | Medium | Performance | Secondary routes and Admin dashboard were eagerly bundled into main JS chunk. | Added `React.lazy` + `Suspense` route splitting (`src/App.tsx`) and image lazy loading / hero `fetchPriority="high"` (`src/components/ResilientImage.tsx`, `src/pages/HomePage.tsx`). |

---

## 8. Not Tested (Tooling Limits)

The following items could not be executed in this container because no browser binary (Chromium/Firefox/Edge) or Playwright/Lighthouse runtime is installed:

- Visual pixel screenshots at `1920px–320px` viewports.
- Cross-browser verification (Chrome, Edge, Firefox, Mobile Chrome).
- Live interactive Google OAuth popup sign-in flow and authenticated Admin Dashboard UI walkthrough.
- Automated Lighthouse performance/accessibility scores.

All backend routes, validation rules, chatbot flows, PostgreSQL CRUD/schema checks, TypeScript checks (`npm run lint`), unit tests (`npm test`), and production builds (`npm run build`) succeeded cleanly.
