# Security Summary

**Reviewed Files**: 36  
**Issues Resolved**: 3

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Concurrent First-Admin Claim | `src/db/users.ts` | 25 | Two simultaneous first-time Google logins could both observe zero existing admins in the database before inserting. | High | Fixed | Acquired a PostgreSQL transaction-scoped advisory lock (`pg_advisory_xact_lock`) before checking admin count. |
| Unescaped Search Wildcards | `src/db/enquiries.ts` | 127 | Admin search text passed `%` and `_` directly into `ILIKE` patterns, causing wildcard matching instead of literal search. | Medium | Fixed | Escaped `\`, `%`, and `_` before building the parameterized `ilike` pattern. |
| Unnecessary CORS Credentials Flag | `server.ts` | 57 | CORS enabled `credentials: true` even though authentication uses Bearer headers rather than cookies. | Low | Fixed | Set `credentials: false` and added explicit `app.disable('x-powered-by')`. |
| Dev Dependency Advisory (`bun audit`) | `package.json` | 30 | Transitive `esbuild@0.18.20` under dev-only `drizzle-kit` carries a moderate dev-server advisory (`GHSA-67mh-4wv8-2f99`). | Low | Needs Follow-Up | Dev-only tool; not served in production builds. Upgrade when `drizzle-kit` bumps its transitive `esbuild`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `src/db/index.ts`, `.env.example` | Database credentials load strictly from server-side `process.env` (`SQL_*`) and never enter client code. |
| Parameterized Database Queries | `src/db/enquiries.ts`, `src/db/chat.ts`, `src/db/users.ts` | All reads, writes, filters, and updates use Drizzle ORM parameterized queries. |
| Access Control | `src/middleware/auth.ts`, `src/routes/enquiries.ts`, `src/routes/dashboard.ts` | Protected admin routes verify Google sign-in ID tokens via Firebase Admin and enforce the PostgreSQL `admin` role. |
| Safe Rendering & Input Sanitization | `src/validators/enquiry.ts`, `src/components/*.tsx` | Untrusted text is validated with Zod, HTML tags are stripped before storage, and React renders all text safely. |
| Rate Limiting & Headers | `server.ts` | Helmet security headers, strict origin allowlist, and rate limiters protect write, chat, and auth endpoints. |

## PoC Verification

### Concurrent First-Admin Claim
| Field | Value |
|---|---|
| Issue Type | Race Condition in Role Bootstrap |
| Impact | High |
| Affected File | `src/db/users.ts:25` |
| Test Scenario | Two simultaneous first-time sign-ins arrive when `users` has 0 admin rows. |

#### How It Was Fixed
Added `SELECT pg_advisory_xact_lock(724819201)` inside the Drizzle transaction prior to querying existing admin counts.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Transaction A enters `syncVerifiedUser` | Acquires advisory lock |
| 2 | Transaction B enters concurrently | Waits until Transaction A commits |
| 3 | Transaction A sees `0` admins, inserts `role: 'admin'`, commits | Lock released |
| 4 | Transaction B resumes, counts `1` admin, inserts `role: 'viewer'` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Concurrent first-time logins can no longer both claim administrator privileges.

### HTML Tag Stripping on Public Enquiry Submission
| Field | Value |
|---|---|
| Issue Type | Untrusted HTML Input |
| Impact | Medium |
| Affected File | `src/validators/enquiry.ts:22` |
| Test Scenario | `POST /api/enquiries` with `fullName: "QA Safe <b>User</b>"` and `message: "<img src=x onerror=alert(1)> Checking HTML stripping and PostgreSQL storage."` |

#### How It Was Fixed
`sanitizeText` removes HTML tags and control characters via Zod transform prior to persistence, and React renders values as escaped text nodes.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request hits `POST /api/enquiries` | Passed to `createEnquirySchema` |
| 2 | `sanitizeText` strips `<b>` and `<img ...>` | Stored as `"QA Safe User"` and clean message text |
| 3 | PostgreSQL verification query | **Handled Safely** |

#### Conclusion
**Fix Verified** - Verified live against `POST /api/enquiries` and Cloud SQL PostgreSQL.
