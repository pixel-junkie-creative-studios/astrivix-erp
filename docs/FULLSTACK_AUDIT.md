# Astrivix ERP — Gate 2 Full-Stack Code & Security Audit (`FULLSTACK_AUDIT.md`)

**Audit Date:** 2026-12-21  
**Target Repository:** `C:\Users\romyr\.gemini\antigravity\scratch\astrivix-erp`  
**Audit Standard:** `ORIGINAL_REQUEST.md`, `SPEC.md`, and `/vibecoding-fullstack-auditor`  
**Verification Snapshot:** `npm test` (`18/18` passing, including `ASTRIVIX_CHECK_OUT_BUNDLE=1`), `npm run typecheck` (`0` errors), `npm run lint` (`0` warnings/errors)

---

## Overall Gate 2 Verdict: **FAIL**

> **Reason:** One **HIGH** severity security vulnerability (**Stored XSS via unvalidated URL schemes** in `deliverableUrl`, `deliverableFile.url`, `mediaAttachments[].url`, and `vault_assets.url`) remains open and allows an authenticated Staff/Intern session to execute arbitrary JavaScript in a Founder's browser when clicking a submitted deliverable or chat attachment link. Zero `CRITICAL` findings remain.

---

## 1. Severity-Ranked Findings

### [HIGH] H-01 — Stored XSS via Unvalidated URL Schemes (`javascript:` / `data:`) in Deliverable, Chat, Report & Vault Links
- **Files & Lines:**
  - `src/lib/validation.ts:653` (`validateSubmissionInput` — `deliverableUrl`)
  - `src/lib/validation.ts:729` (`validateDailyReportInput` — `mediaAttachments[i].url`)
  - `src/lib/validation.ts:876` (`validateChatMessageInput` — `deliverableFile.url`)
  - `src/lib/validation.ts:1049` (`validateVaultAssetInput` — `url`)
  - `src/components/ui/TeamSupervisionView.tsx:788, 1485` (`<a href={sub.deliverableUrl} target="_blank" rel="noreferrer">`)
  - `src/components/CollaborationFloor.tsx:382` (`<a href={msg.deliverableFile.url} target="_blank" rel="noopener noreferrer">`)
  - `src/components/AssetVault.tsx:181` (`<a href={asset.url} target="_blank" rel="noreferrer">`)
- **Description:**
  Server-side validators accept any non-empty string up to 500 characters for URL fields without validating the URL protocol/scheme. An authenticated Staff/Intern (`AST-001`–`AST-003`) can submit `deliverableUrl: "javascript:..."` via `POST /api/submissions` or `deliverableFile: { name: "brief.pdf", size: "1 KB", type: "application/pdf", url: "javascript:..." }` via `POST /api/chat/messages`. Those raw strings are persisted in D1 (`submissions.deliverable_url`, `chat_messages.deliverable_file_json`) and rendered directly into `<a href={...}>` elements in the Founder's Deliverables Review Queue (`TeamSupervisionView.tsx:1485`) and Team Chat (`CollaborationFloor.tsx:382`). Because the CSP header (`worker/security.ts:13`) allows `'unsafe-inline'` in `script-src` for Next.js static export hydration, clicking the link executes attacker-controlled JavaScript in the Founder's authenticated browser context (cross-role privilege escalation).
- **Remediation:**
  1. Add a strict `asSafeHttpOrDeliverableUrl()` validator in `src/lib/validation.ts` permitting **only** `https://`, `http://` (optional or prod-https), or relative `/api/deliverables/` paths (explicitly rejecting `javascript:`, `vbscript:`, `data:`, and protocol-relative `//` URLs), and apply it to `deliverableUrl`, `deliverableFile.url`, `mediaAttachments[].url`, and `vault_assets.url`.
  2. Add a client-side `safeHref(url)` guard in `TeamSupervisionView.tsx`, `CollaborationFloor.tsx`, and `AssetVault.tsx` before rendering `<a href={...}>`.

---

### [MEDIUM] M-01 — Unhandled SQLite `UNIQUE` Constraint Failure Returns HTTP 500 on `PATCH /api/users/:id`
- **Files & Lines:**
  - `worker/routes/admin.ts:175-177, 204-217` (`handleUsersRoute` `PATCH`)
  - `migrations/0002_relational_erp.sql:8` (`email TEXT UNIQUE NOT NULL`)
- **Description:**
  While `POST /api/users` (`worker/routes/admin.ts:91-96`) explicitly checks for duplicate `employee_id` and `email` and returns `409 Conflict`, `PATCH /api/users/:id` allows updating `email` without a prior uniqueness check. Supplying an email already assigned to another user causes D1/SQLite to throw `UNIQUE constraint failed: users.email`, which bubbles to `worker/index.ts:245-248` and returns HTTP `500` with the raw SQLite error message.
- **Remediation:**
  Query `SELECT id FROM users WHERE LOWER(email) = ?1 AND id != ?2 LIMIT 1` before `commitAtomicBatch` in `PATCH /api/users/:id` and return `409 Conflict` (`{ ok: false, error: 'Email already exists.' }`).

---

### [LOW] L-01 — `PATCH /api/users/:id` Does Not Revoke Sessions on Password Rotation or Guard Against Demoting the Last Founder
- **Files & Lines:**
  - `worker/routes/admin.ts:179-192, 209-215`
- **Description:**
  `PATCH /api/users/:id` revokes active sessions only when `v.data.status === 'rejected'`, leaving existing sessions valid if a Founder rotates a compromised user's password (`v.data.password`) or changes a user's `role`. Additionally, while `DELETE /api/users/:id` (`admin.ts:244-251`) prevents deleting the last Founder account, `PATCH /api/users/:id` does not prevent demoting the last Founder (`role: 'intern'`).
- **Remediation:**
  Revoke active sessions for `userIdParam` when `v.data.password !== undefined` or `v.data.role !== undefined`, and enforce the last-Founder check before downgrading a Founder's role.

---

### [LOW] L-02 — Early Clock-Out Chat Notification and Request Record Can Drift Out of Sync
- **Files & Lines:**
  - `worker/routes/workspace.ts:933-948` (`POST /api/early-clockouts`)
  - `worker/routes/workspace.ts:968-1006` (`POST /api/early-clockouts/:id/review`)
  - `worker/routes/workspace.ts:1107-1127` (`POST /api/chat/messages/:id/approval`)
- **Description:**
  Creating an early clock-out request inserts both an `early_clockout_requests` row and a `pending_approval` row in `chat_messages` (`general-strategy`). Reviewing the request via `/api/early-clockouts/:id/review` leaves the chat message's `approval_status` as `'pending'`, and approving the chat message via `/api/chat/messages/:id/approval` does not update `early_clockout_requests.status`.
- **Remediation:**
  Either post the early clock-out chat notification as `post_type = 'standard'` (status-only alert, matching Leave/Expense approvals) or update both tables atomically on review.

---

### [LOW] L-03 — `attendance_records` Leaves Previous-Day `on_duty` Rows Open Across UTC Midnight
- **Files & Lines:**
  - `worker/routes/workspace.ts:539-562, 615-647`
- **Description:**
  If a staff member clocks in on day `D` and forgets to clock out before UTC midnight, clocking in on day `D+1` inserts a new `'on_duty'` row (because line 540 filters `attendance_date = ?2`). Subsequent clock-out (`617`) updates only `ORDER BY clock_in DESC LIMIT 1`, leaving day `D`'s row permanently `'on_duty'`.
- **Remediation:**
  Auto-close stale prior `'on_duty'` rows for that `user_id` on new clock-in or close all open `'on_duty'` rows on clock-out.

---

### [LOW] L-04 — Malformed Percent-Encoding in Route Params Triggers HTTP 500
- **Files & Lines:**
  - `worker/index.ts:56, 59, 245-248` (`matchPath` `decodeURIComponent`)
- **Description:**
  `decodeURIComponent(parts[0])` throws `URIError` on malformed percent sequences (e.g., `/api/deliverables/%ZZ`), returning HTTP `500` instead of `400`/`404`.
- **Remediation:**
  Wrap `decodeURIComponent` in `try/catch` and return `{ matched: false }` (producing `404`).

---

### [LOW] L-05 — Client `refreshState(true)` vs Background Poll Version Ordering & `PendingApprovalScreen` Founder Guard
- **Files & Lines:**
  - `src/lib/store.tsx:420-452` (`refreshState`)
  - `src/app/page.tsx:57` (`if (currentUser.status !== 'approved' && !isFounder)`)
- **Description:**
  1. When `refreshState(true)` runs concurrently with an already-in-flight background `refreshState(false)` poll, an out-of-order response can temporarily overwrite `versionRef.current` with an older version. Tracking a monotonic request sequence ref prevents stale poll responses from updating state.
  2. `page.tsx:57` skips `PendingApprovalScreen` if `isFounder` is true, whereas `worker/index.ts:113` blocks any user with `status !== 'approved'` (regardless of role) with `403` on `/api/workspace/state`. Removing `&& !isFounder` aligns UI gating with server enforcement.

---

### [LOW] L-06 — Unbounded Growth of `idempotency_keys` / `sessions` & Unused Client `src/lib/ollama.ts`
- **Files & Lines:**
  - `migrations/0002_relational_erp.sql:31-44, 387-396`
  - `worker/db.ts:552-591`
  - `src/lib/ollama.ts:1-275`
  - `worker/routes/admin.ts:1205-1287` (`handleHunterScan`)
- **Description:**
  - `idempotency_keys` and expired/revoked `sessions` rows are never pruned (periodic TTL cleanup on login/idempotency write would keep D1 compact).
  - `src/lib/ollama.ts` (275 lines) is unreferenced in the active codebase since `@astrixx` was moved server-side to `worker/routes/workspace.ts:86-98`.
  - `handleHunterScan` returns static placeholder prospect objects rather than querying a live scraper or D1 table (acceptable as a deterministic Worker replacement for the retired Next.js mock route, but documented for transparency).

---

### [INFO] I-01 — Verification & Deliverable Checklist Status
- **CSP `'unsafe-inline'` Context (`worker/security.ts:13`):** Required by `SPEC.md` §4.1 for Next.js 15 static export (`output: 'export'`) inline hydration scripts; reinforces why **H-01** (`javascript:` URL injection) must be closed.
- **Per-IP Credential Stuffing (`worker/routes/auth.ts:72`):** Rate limiting is keyed by `${CF-Connecting-IP}::${normalizedId}` per `SPEC.md` §4.4 (8 failures -> 15m lockout). Adding a secondary IP-only window cap is a recommended defense-in-depth enhancement.
- **Unused Legacy Asset (`public/astrivixwhitetransprnts.png`):** No longer imported by any `src/` component (`AstrivixLoginPortal.tsx` uses `<AstrivixMark />`), though the file remains in `public/`.
- **Pending M1/M6 Artifacts:** `docs/REFERENCE_OBSERVATION.md` (`SPEC.md` §3.3) and `docs/E2E_VERIFICATION_REPORT.md` (`SPEC.md` §6 / M6) are not yet present in `docs/` as of this Gate 2 audit.

---

## 2. Compliance Verification Matrix

| Audit Area | Status | Evidence & File References |
|---|---|---|
| **PBKDF2-SHA256 & Constant-Time Verify** | **PASS** | `worker/security.ts:178-236` (`100_000` iterations, 16-byte CSPRNG salt, `timingSafeEqual`, downgrade bounds check); verified by `tests/security_and_constants.test.ts:29-53`. |
| **Zero Plaintext Passwords in Client / `./out`** | **PASS** | `src/types/index.ts` (`UserProfile` has no `password`), `src/lib/constants.ts` (`INITIAL_USERS` has no `password`), `worker/seed.ts:41-135` (server-only); verified by `ASTRIVIX_CHECK_OUT_BUNDLE=1 npm test`. |
| **Zero Auth Bypass Routes / Legacy Personas** | **PASS** | `src/app/api/**`, `src/app/{romy,akshay,binil,jithin,founder,astrodeck}/**`, and auth-bypass modals removed; `store.tsx` removes `switchUser`, `loginWithGoogle`, `actingPersona`; zero legacy persona hits in `src/` or `./out`. |
| **Session Hashing & Cookie Flags** | **PASS** | 256-bit random token hashed with SHA-256 (`worker/routes/auth.ts:135-136`, `worker/security.ts:242-281`); `HttpOnly; SameSite=Lax; Path=/` + HTTPS-conditional `; Secure` (`worker/security.ts:53-62, 104-130`). |
| **Rate Limiting & CSRF `Origin` & Headers** | **PASS** | Atomic SQL upsert lockout in `worker/routes/auth.ts:103-131`; `CF-Connecting-IP` only (`worker/security.ts:47-51`); `Origin` enforcement (`worker/security.ts:64-82`); `nosniff`, `DENY`, `no-store`, CSP (`worker/security.ts:7-45`). |
| **RBAC (`401`/`403`) & Row-Level Isolation** | **PASS (API) / FAIL (XSS H-01)** | All Worker routes require valid session (`401`) and `status === 'approved'` (`403`). Staff blocked (`403`) from all admin/finance/CRM/audit routes; `/api/workspace/state` omits Founder collections, strips `kanban_tasks.budget`, and returns sanitized `teamDirectory`; `/api/sync/state\|mutate` return `401`/`403`/`410`. Staff-to-Staff isolation enforced on `/api/objectives/:id/status`, `/api/submissions`, `/api/tasks/:id`, and `/api/deliverables/:id`. **Fails only on H-01 Stored XSS link vector.** |
| **Parameterized SQL & Atomic `db.batch`** | **PASS** | All D1 queries use bound `?1, ?2...` placeholders; mutations use `commitAtomicBatch` (`worker/db.ts:520-543`) incrementing `erp_meta.global_version` + writing `audit_logs`. |
| **Idempotency, UTC Timestamps & File Upload** | **PASS** | `handleIdempotency` (`worker/db.ts:552-591`); UTC ISO-8601 (`worker/db.ts:31-37`); `sanitizeAndValidateDeliverableFile` checks traversal, null bytes, 1.5 MB cap, MIME allowlist, and binary magic bytes (`src/lib/validation.ts:1069-1147`); download serves `Content-Disposition: attachment` + `nosniff` (`worker/routes/workspace.ts:1496-1505`). |
| **`ensureSchemaAndSeed` & `AbortController`** | **PASS** | Single module-level `schemaPromise` with error reset + idempotent `INSERT OR IGNORE` backfill (`worker/seed.ts:299-1313`); `AbortController` + listener/interval cleanup in `src/lib/store.tsx:455-529`. |
| **Daylight Studio Ceramic UI & `<AstrivixMark />`** | **PASS** | `#eaedf2` / `#f8fafc` / `#ffffff` / `#0f172a` enforced across `globals.css`, `layout.tsx` (light mode), `AstrivixLoginPortal.tsx`, and all components; zero banned dark/neon colors; `<AstrivixMark />` + `public/brand/*` SVGs + `docs/BRAND_SYSTEM.md` present. |
| **Test Suite Integrity (`tests/**`)** | **PASS** | Substantive integration tests running real `worker.fetch` against an in-memory `node:sqlite` (`DatabaseSync`) D1 adapter (`tests/helpers/d1_sqlite_mock.ts`), real WebCrypto PBKDF2, and full `src/lib/validation.ts` edge cases (`18/18` passing). |

---

## 3. Required Fixes Before Gate 2 Sign-Off

1. **Resolve H-01 (`HIGH`):** Restrict `deliverableUrl`, `deliverableFile.url`, `mediaAttachments[].url`, and `vault_assets.url` in `src/lib/validation.ts` to `https://`, `http://`, or `/api/deliverables/...`, add `safeHref()` guards in `TeamSupervisionView.tsx`, `CollaborationFloor.tsx`, and `AssetVault.tsx`, and add unit/integration tests verifying `javascript:` URLs are rejected with `400`.
2. **Resolve M-01 (`MEDIUM`, recommended):** Add duplicate-email conflict detection (`409 Conflict`) in `PATCH /api/users/:id` (`worker/routes/admin.ts`).
