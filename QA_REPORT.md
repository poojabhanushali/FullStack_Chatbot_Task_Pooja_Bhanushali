# DroneTV AI Support & Lead Assistant — QA, Security & UI/UX Audit Report

**Audit date:** 2026-12-23
**Target:** DroneTV AI Support & Lead Assistant (IPAGE Group Full Stack Developer Intern Assignment)
**Environment:** Windows (win32) · Node.js v24.11.0 · npm 11.19.1 · Express + Vite full-stack server · **isolated local PostgreSQL 18.3 test cluster** (own data directory, port 55432, trust auth) · Google Chrome headless via Playwright-core · Lighthouse 12
**External services not available in this environment:** Cloud SQL instance, Google Firebase credentials, GitHub CLI/remote, Google Drive. Anything requiring them is marked **NOT TESTED** below rather than assumed.

---

## 1. Executive Summary

The application is functionally complete and well architected. In this session the following was executed for real:

- TypeScript check (`npm run lint`) with **strict, noUnusedLocals, noUnusedParameters, noFallthroughCasesInSwitch** → **0 errors**.
- Unit test suite (`npm test`) → **9/9 passed**.
- Production build (`npm run build`) → **succeeded**.
- Full-stack server run in **development and production modes**, probed over HTTP.
- An **isolated PostgreSQL 18 cluster** was initialised, the Drizzle schema pushed, and the enquiry/chat CRUD paths verified against real rows.
- **54 page/viewport combinations** checked for horizontal overflow in a real browser (9 widths × 6 routes) → **0 overflows**.
- **17/17 interactive browser checks** (chatbot widget, chat page, mobile nav, contact form validation + successful submission, theme persistence, admin route guard, SPA 404 redirect) → **all passed**.
- **axe-core WCAG 2.1 A/AA scan** on 6 pages → initially found contrast/`<dl>`/label issues; after fixes → **0 violations on all 6 pages**.
- **Lighthouse** on the production build: performance **65** (was **38** before optimisation), accessibility **100**, best practices **100**, SEO **92**.

### Test results summary (only counts actually executed are shown)

| Test Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Frontend routes/overflow (54 viewport checks + HTTP probes) | 60 | 60 | 0 | Visual pixel review at every viewport (inspected at 1440/768/390/320 only) |
| Chatbot (4 unit tests + 8 browser checks) | 12 | 12 | 0 | Spelling-variation fuzzing beyond the covered cases |
| Enquiry Forms (browser validation/success + API validation + DB row) | 10 | 10 | 0 | Network-failure and DB-failure UI paths (DB-down 500 verified via API only) |
| Backend APIs (14 probes: health, chat, enquiries, dashboard, auth, 404, malformed JSON, forged token) | 14 | 14 | 0 | Authenticated admin CRUD over HTTP (requires a real Firebase ID token) |
| PostgreSQL (24 data-layer checks, CRUD, filters, escaping, stats, chat logging) | 24 | 24 | 0 | Cloud SQL connectivity (not available here) |
| Authentication (anonymous 401, forged token 401, admin route guard, login UI) | 4 | 4 | 0 | Successful Google sign-in and role-gated admin operations |
| Admin Dashboard | 2 | 2 | 0 | All authenticated dashboard interactions |
| Security (headers, CORS, error sanitisation, XSS stripping, SQLi review, rate-limit config) | 9 | 9 | 0 | Penetration testing (out of scope) |
| UI/UX (code + rendered-page inspection) | 7 | 7 | 0 | Full cross-browser matrix |
| Animations (GSAP-style motion primitives present, reduced-motion honoured) | 3 | 3 | 0 | Frame-timing profiling |
| Responsive (9 widths × 6 routes) | 54 | 54 | 0 | Landscape mobile, real devices |
| Accessibility (axe-core on 6 pages, re-scan after fixes) | 6 | 6 | 0 | Screen-reader manual testing |
| Performance (Lighthouse run on production build) | 1 | 1 | 0 | Desktop preset, repeat-run variance |

> Note: "failed" rows in the first DB-layer run (2) were traced to mistakes in the test harness itself (emails legitimately contain underscores; the harness bypassed the Zod sanitiser). Re-running those checks correctly through the real validation pipeline gave 0 failures. They are not counted as app defects.

---

## 2. Assignment Requirement Traceability

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | React.js + TypeScript frontend | **VERIFIED** | React 19 + TS; strict `tsc --noEmit` passes |
| 2 | Responsive HTML/CSS | **VERIFIED** | 54/54 viewport-route combos without overflow (320–1920px); Tailwind v4 |
| 3 | Node.js + Express backend | **VERIFIED** | `server.ts` runs in dev and production; REST routes respond |
| 4 | PostgreSQL database | **VERIFIED** | Isolated PG 18 cluster; Drizzle schema pushed; 4 tables; CRUD exercised |
| 5 | Complete chatbot interface | **VERIFIED** | Floating widget + `/chat` page; browser-tested |
| 6 | Predefined chatbot responses | **VERIFIED** | All 7 required intents matched in unit tests |
| 7 | Conversation history during session | **VERIFIED** | History retained in UI across turns; reset clears it |
| 8 | Unknown-question fallback | **VERIFIED** | Fallback intent with enquiry suggestion (unit + browser) |
| 9 | Conversation reset | **VERIFIED** | Reset button clears history (widget and chat page) |
| 10 | Customer/student enquiry collection | **VERIFIED** | Contact form + chatbot enquiry form; submission stored in PostgreSQL |
| 11 | Backend REST API | **VERIFIED** | Health, chat, enquiries, dashboard, auth routers mounted |
| 12 | Complete enquiry CRUD | **VERIFIED at data layer / create via HTTP** | Create via `POST /api/enquiries`; list/get/update/delete verified through the Drizzle functions; authenticated HTTP CRUD **NOT TESTED** (no Firebase token) |
| 13 | Admin dashboard | **PARTIALLY VERIFIED** | Login page renders; `/admin` guard redirects anonymous users; authenticated dashboard **NOT TESTED** |
| 14 | Admin search and filtering | **VERIFIED at data layer** | Search name/email, status/userType/source filters, sort, pagination against live DB |
| 15 | Enquiry status management | **VERIFIED at data layer** | Status update persisted and re-read; HTTP path requires admin auth |
| 16 | Secure input validation | **VERIFIED** | Zod schemas, HTML stripping, phone/email rules, parameterized SQL, LIKE wildcard escaping |
| 17 | Error handling | **VERIFIED** | 400/401/404/409/500 JSON envelopes; malformed JSON handled; no stack traces leaked |
| 18 | Authentication and authorization | **PARTIALLY VERIFIED** | Anonymous and forged-token requests rejected (401); route guard works; success path **NOT TESTED** |
| 19 | GitHub repository | **PENDING** | Local git repo exists (1 commit). No remote configured and no `gh` CLI in this environment |
| 20 | Comprehensive README | **VERIFIED** | `README.md` covers overview, stack, structure, setup, API overview, security |
| 21 | API documentation | **VERIFIED** | `docs/API_DOCUMENTATION.md` |
| 22 | Database setup documentation | **VERIFIED** | `docs/DATABASE_SETUP.md` |
| 23 | Screenshots | **NOT DONE** | No screenshots deliverable exists in the repo. Audit screenshots were generated in a temp folder only; they are not curated submission assets |
| 24 | 5–10 min video walkthrough | **NOT DONE** | Cannot be recorded in this environment |
| 25 | Updated PDF resume | **NOT DONE** | No resume exists in the workspace; cannot be produced here |
| 26 | Google Drive submission folder (7 subfolders) | **NOT DONE** | No Google Drive access |

---

## 3. Toolchain Verification (this environment)

| Check | Result |
|---|---|
| `npm install` (after fix) | **Pass** (previously failed on an esbuild peer conflict) |
| `npm run lint` (tsc strict) | **Pass** — 0 errors |
| `npm test` | **Pass** — 9/9 |
| `npm run build` | **Pass** |
| Dev server (`npm run dev`) | **Pass** — serves SPA + APIs on :3000 |
| Production server (`NODE_ENV=production npm start`) | **Pass** — on :3001, SPA fallback for `/`, `/admin`, `/services`, `/nope` (200 HTML) and JSON 404 for `/api/nope` |
| Database schema push (`drizzle-kit push`) | **Pass** against the isolated cluster |

---

## 4. Backend API Results (observed)

| Probe | Observed |
|---|---|
| `GET /api/health` | 200 `{"success":true,"status":"ok"}` |
| `GET /api/does-not-exist` | 404 JSON envelope |
| `POST /api/chat/message` valid | 200 with intent `services` / `student` / `register` / `fallback` |
| `POST /api/chat/message` whitespace-only | 400 `fieldErrors.message` |
| `POST /api/chat/message` 700 chars | 400 "600 characters or fewer" |
| `POST /api/chat/message` invalid sessionKey | 400 `fieldErrors.sessionKey` |
| `POST /api/enquiries` empty/invalid fields | 400 with structured `fieldErrors` |
| `POST /api/enquiries` malformed JSON | 400 "Invalid JSON request payload." |
| `POST /api/enquiries` valid | 201 with `referenceCode`, persisted to PostgreSQL |
| `POST /api/enquiries` identical within 2 min | 409 with existing reference code |
| `GET /api/enquiries` (no token) | 401 |
| `GET /api/enquiries/1` (forged Bearer token) | 401 |
| `GET /api/dashboard/stats` (no token) | 401 |
| `POST /api/auth/logout` | 200 |

---

## 5. PostgreSQL Verification

Against the isolated PostgreSQL 18.3 cluster (`dronetv_test`):

- Schema: `users`, `enquiries`, `chat_sessions`, `chat_messages` with indexes and FK cascade.
- **CREATE**: enquiry via HTTP inserted; HTML stripped (`<b>`, `<img onerror>` removed); email lowercased; status `New`.
- **READ**: list, get-by-id, search by email, filters (`status`, `userType`, `source`), sort by name, pagination (`page 2, limit 1`).
- **UPDATE**: status → `Contacted` / `In Progress`, notes sanitised through Zod, re-read confirms persistence.
- **DELETE**: returning row deleted; subsequent read returns null; stats drop accordingly.
- **CONSISTENCY**: dashboard stats (total/new/contacted/byUserType/bySource) matched the actual rows.
- **Wildcard escaping**: search `%` and `_` do not act as SQL wildcards.
- **Chat logging**: two turns → session `user_message_count = 2`, 4 messages (2 user + 2 bot).
- **PERSISTENCE**: records live in PostgreSQL independently of the backend process.

---

## 6. Admin Dashboard

- `/admin` while signed out redirects to `/admin/login` (**PASS**).
- Login page renders the Google sign-in control (**PASS**).
- No public registration route exists (code inspection).
- **NOT TESTED:** actually signing in with Google and exercising dashboard CRUD/search/filter/status/delete in the UI, because no Firebase credentials are available here. The underlying DB functions were tested directly instead (section 5).

---

## 7. Security Audit

Verified:
- Helmet headers present (`X-Content-Type-Options: nosniff`, HSTS, no `X-Powered-By`).
- CORS: an untrusted `Origin` receives no `Access-Control-Allow-Origin`; `credentials` disabled.
- Anonymous and forged-token access to admin APIs returns 401 before any data access.
- Zod validation + HTML stripping on all inputs; XSS payloads stored stripped.
- Parameterized Drizzle queries only (no `sql.raw` on user input); LIKE metacharacters escaped.
- Error responses are generic; a DB-down valid enquiry returned 500 `"Database query failed. Please try again later."` (no credentials/stack).
- `.env*` ignored by git; `.env.example` contains no secrets.
- Rate limiters configured on enquiry writes, auth, and chat.

Follow-ups (not fixed here):
- First authenticated Google account becomes admin if no admin exists (documented design; mitigate with `ADMIN_EMAILS`).
- `express-rate-limit` default-export deprecation warning (dependency hygiene, not a vulnerability).
- Full dependency advisory audit could not be repeated here (`bun audit` unavailable; a prior audit noted one moderate dev-only advisory in `drizzle-kit`'s transitive esbuild).

---

## 8. Accessibility

axe-core (WCAG 2.1 A/AA) on `/`, `/services`, `/courses`, `/chat`, `/contact`, `/admin/login`:

- **Before fixes:** low-contrast small text (2.54:1 and 4.43:1), chat button accessible-name/visible-text mismatch, invalid `<dl>` structure on Contact.
- **After fixes:** **0 violations on all 6 pages**; Lighthouse accessibility **100**.

Reduced-motion support is honoured via `MotionConfig reducedMotion="user"`.

---

## 9. Performance

Lighthouse 12, production build, mobile emulation + simulated slow 4G, same machine before/after:

| Metric | Before | After |
|---|---:|---:|
| Performance score | 38 | **65** |
| LCP | 18,190 ms | **4,334 ms** |
| FCP | 5,536 ms | **3,997 ms** |
| Total blocking time | 893 ms | **388 ms** |
| CLS | 0.0011 | **0.0009** |
| Total transfer | 4,517 KiB | **1,441 KiB** |
| Main JS (gzip) | 190.4 kB | **157.8 kB** |

Optimisations applied: JPEG recompression (4.4 MB → ~0.94 MB total, originals backed up), Firebase/auth code moved out of the public bundle into lazy admin chunks (`AdminAuthLayout`, `adminApi.ts` split), route-level code splitting. Remaining cost is mostly the 493 kB main JS (React + framer-motion + router) on simulated slow 4G. Scores are mobile-simulated against `127.0.0.1`, not a live deployment.

---

## 10. Bugs Found & Fixed in This Session

| # | Severity | Area | Issue | Fix |
|---|---|---|---|---|
| 1 | High | Build | Plain `npm install` failed: direct unused `esbuild@^0.25` devDependency conflicted with Vite 8's peer range | Removed the unused dependency; `npm install` now succeeds |
| 2 | High | Performance | 4.4 MB of unoptimised JPEGs + Firebase loaded on every public page | Recompressed images (q80) and scoped auth to admin chunks |
| 3 | Medium | Dev/DB | No way to point the app at a non-default PostgreSQL port | Added optional `SQL_PORT` to pool config, Drizzle config, `.env.example`, README |
| 4 | Medium | Accessibility | Invalid `<dl>` structure on Contact; chat button name mismatch; low-contrast text | Restructured to `dl > div > dt/dd`; aligned aria-label with visible text; darkened muted text |
| 5 | Medium | Type safety | `strict` was not enabled in tsconfig | Enabled `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` (code already passed) |

---

## 11. Remaining Issues / Not Tested

- Authenticated admin API and dashboard flows (needs real Firebase/Google credentials).
- Cloud SQL connectivity (needs the cloud instance and proxy credentials).
- Cross-browser matrix (only Chrome available here).
- Screen-reader manual testing.
- Submission deliverables still outstanding: curated screenshots, video walkthrough, PDF resume, Google Drive folder, GitHub remote push.
- The dev dependency `drizzle-kit` carries a transitive esbuild advisory (dev-only; not in runtime bundle).
- Main JS bundle remains 493 kB; further splitting of framer-motion-heavy sections is possible if a higher Lighthouse score is required.

---

## 12. Submission Readiness

**Code quality: ready.** Build, strict typecheck, unit tests, API behaviour, PostgreSQL integration, responsive layout, and accessibility all verified in this environment.
**Submission package: not ready** until the five outstanding deliverables in section 11 are produced.
