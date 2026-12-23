# Open-Source ERP Reverse-Engineering Map (`/reverse-engineer-anything` + `/rea-tool-design`)

**Target Architecture:** `astrivix-erp` — Cloudflare Workers (`worker/**`) + D1 SQLite (`astrivix-erp-db`, `migrations/0002_relational_erp.sql`) + Static Next.js 15 Export (`./out`) in **Daylight Studio Ceramic** (`#eaedf2` / `#f8fafc` / `#ffffff` / `#0f172a`).  
**Live REA Runtime Evidence IDs:**
- **IDURAR API Network Capture:** `ev_90213fba0a9fa5c1973406b97f66bd06edb8dfee7a9da4ad4b0372966427fece` (`34` API transactions)
- **Horilla Web/API Network Capture:** `ev_c2b26677575442b2e8cda88b055d4e49cc746cef4523e7b7d27cb40704ca42b4` (`98` HTTP transactions)
- **Horilla SQLite Schema Snapshot (`482` tables):** `ev_615350aec6bc524bc91454a26dcd7652200ca0ff310ae7c2958d930792bb1a0a`
- **Horilla `attendance_attendance` Snapshot:** `ev_c6e8a16f240e15b1d4b3eb5ad8151a5cccc281067f1954ec88ff44cc4b8e6156`
- **Horilla `leave_historicalleaverequest` (`HorillaAuditLog`):** `ev_6e5f59b674716e3991d5f7bae3bfa6e2321ca2e85967669a139fc1a9c1e0bc06`

---

## 1. End-to-End Feature, Schema & Workflow Adaptation Matrix

| Observed Reference System & Module | Observed Runtime / Source Capability | `astrivix-erp` Target (`D1` / `Worker` / `Ceramic UI`) |
|---|---|---|
| **`horilla-opensource/horilla`** (`horilla_auth`, `horilla_api`, `axes`) | JWT + session auth; `django-axes` login lockout by username+IP; `/api/v1/auth/login/` returning `capabilities` role booleans; `/health/` omitting exact patch version (`status: ok, product: horilla, api: 1`) | `worker/auth.ts` (`POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`) using PBKDF2-SHA256 + SHA-256 hashed `HttpOnly` cookie (`astrivix_session`), atomic SQL `auth_rate_limits` lockout (`8` failures -> `15m`) keyed by `CF-Connecting-IP`, and `GET /api/health` |
| **`horilla-opensource/horilla`** (`attendance`, `leave`, `pms`) | `attendance_attendance` (`attendance_date`, `attendance_clock_in`, `attendance_clock_out`, `at_work_second`, `attendance_validated`); `LeaveRequest` (`status`: `requested`->`approved`/`rejected`, `requested_days`, `modified_by`); `Objective` / `EmployeeObjective` (Manager assigns, Staff views & updates own progress, Staff `POST /api/v1/pms/objective/` blocked) | `migrations/0002_relational_erp.sql` (`attendance_records`, `daily_reports`, `leave_requests`, `expense_requests`, `early_clockout_requests`, `objectives`, `submissions`, `deliverable_files`); `POST /api/attendance/{clock-in,clock-out}` with UTC `report_date` daily-report lock (`409 needs_report`); `/api/objectives` (`POST` Founder-only, `PATCH` assigned Staff status only) |
| **`horilla-opensource/horilla`** (`horilla_audit`) & **`iDempiere`** (`AD_ChangeLog`) | `HorillaAuditLog` (`django-simple-history`) automatically capturing row-level history (`history_id`, `history_date`, `history_user_id`, `history_type`) on every create/update/delete; **also fixes Horilla's observed `/settings/audit-history/` Staff `200` leak** | Server-only append-only `audit_logs` table (`timestamp` UTC ISO-8601, `actor_id`, `actor_name`, `actor_role`, `entity_type`, `entity_id`, `entity_label`, `action`, `summary`, `changes_json`); `GET /api/audit-logs` strictly returns `403` to Staff and UI tab is hidden |
| **`idurar/idurar-erp-crm`** (`Admin`/`AdminPassword`, `Client`, `Quote`, `Invoice`, `Payment`, `Dashboard`) | Split credentials (`Admin` vs `AdminPassword`); strict Joi schema validation (`400` on unknown/bad fields); server-generated atomic invoice `number`/`year` & server-computed `subTotal`/`taxTotal`/`total`; `paymentStatus` state transitions (`unpaid`->`partially`->`paid`) with overpayment rejection (`amount <= total - discount - credit`); **also fixes IDURAR Community's unimplemented `quote/convert`** | `users.password_hash` omitted from all API DTOs; `worker/validation.ts` strict payload validation; `/api/invoices` & `/api/customers` & `/api/leads` strictly Founder-only (`403` Staff) with server-enforced `paidAmount` / `balance` / `paymentStatus` math and Printable Ceramic Invoice modal |
| **`frappe/erpnext`** (`Sales Invoice`, `Quotation`, `India Compliance` GST) & **`Tryton`** / **`LedgerSMB`** | Double-entry/immutable invoice lifecycle (`docstatus` `0`/`1`/`2`), India GST breakdown (CGST/SGST/IGST, HSN/SAC codes, tax rate math), and strict state transitions preventing client tampering | `invoices` table & `ClientInvoiceGeneratorModal.tsx` supporting GST tax percentage/calculation, itemized line totals, settlement status (`unpaid`/`partially`/`paid`), and immutable server audit entries on settlement |
| **`frappe/crm`** (`crm_deal`, `crm_status_change_log`) & **`twentyhq/twenty`** (`workspace-member`, `object-record`) | Deal stage transitions with duration/owner logs (`from`->`to`, `log_owner`); dynamic Workspace Member directory CRUD; Kanban + table pipeline views | `users` CRUD (`/api/users`, `/api/users/:id` for `AST-004`+ roster additions), `leads` pipeline (`SalesPipelineKanban.tsx`, `SalesOverviewView.tsx`, `SalesCustomersView.tsx`) strictly isolated to Founders (`403` Staff) |
| **`frappe/hrms`** (`Attendance`, `Leave Application`, `Expense Claim`) & **`Kimai`** / **`OrangeHRM`** | Submittable (`is_submittable=1`) Employee Self-Service requests (`Attendance`, `Leave`, `Expense`) vs. Approver actions; strict server-side clock-in/out duration (`work_session_minutes`, `late_entry`, `early_exit`) | Staff Self-Service tabs in `TeamSupervisionView.tsx` + `ClockOutModal.tsx` (`clockIn`, `clockOut`, `submitDailyDrop`, `submitWorkDeliverable`, `submitLeaveRequest`, `submitExpenseRequest`, `requestEarlyClockOut`) paired with Founder approval actions (`/api/*/review`) |
| **`The-Commit-Company/Raven`** (`raven_document_notification`, `raven_bot`) | Event-driven ERP-to-chat alerts on document submit/settlement with `FORBIDDEN_DOCUMENT_TYPES` loop guard and channel/DM isolation | Worker automatically posts system alerts into `chat_messages` on invoice payment (`Paid`), deliverable review, or leave/expense approval (no recursive trigger), with Staff restricted to `interns-marketing` / `general-strategy` |
| **`sarmakska/staff-portal`** (`middleware.ts`, RLS) & **`Odoo`** (`ir.rule`) & **`Carbon`** (`RLS`) | Middleware + database row-level security isolating employees to their own records and stripped directory metadata (`StaffDirectoryEntry`), hiding executive/financial/CRM modules | `worker/rbac.ts` + `/api/workspace/state`: Staff receive **ONLY** own scoped records + sanitized `teamDirectory` (no other users' `email`/`phone`/`passwordHash`) + allowed chat channels; **ZERO** `customers`, `leads`, `invoices`, `campaigns`, `auditLogs`, `devices`, or task `budget` |
| **`Plane` / `AureusERP` / `Crater` / `Dolibarr`** | Light Ceramic workspace navigation (`List`/`Kanban`/`Calendar`), policy-per-resource modular permissions, and clean printable invoice modals | Daylight Studio Ceramic design system (`#eaedf2` canvas, `#f8fafc` shell, `#ffffff` cards, `#0f172a` primary ink, zero neon colors) across `AstrivixLoginPortal`, `GlassySidebarV5`, `SolvikTopBar`, Founder ERP views, and Staff `TeamSupervisionView` |

---

## 2. Reverse-Engineered Security & RBAC Matrix (Applied to `astrivix-erp`)

Observing Horilla and IDURAR live highlighted 5 concrete security & correctness invariants that `astrivix-erp` enforces server-side in `worker/`:

1. **Fail-Closed Auth & Legacy Route Elimination (vs. current `astrivix-erp` split-brain):**
   - Unlike Horilla's web `/settings/audit-history/` (which returned `200` to a non-staff Employee during live Playwright testing), every `/api/*` endpoint in `astrivix-erp` (except `/api/health`, `/api/auth/login`, `/api/auth/logout`) checks the `astrivix_session` `HttpOnly` cookie and returns **`401`** if missing/expired/revoked, and **`403`** for `status !== 'approved'` users on operational endpoints.
   - All unauthenticated persona-bypass routes (`/romy`, `/akshay`, `/binil`, `/jithin`, `/founder`, `/astrodeck`) and dead `src/app/api/**` handlers are deleted.
2. **Row-Level Staff-to-Staff & Role Isolation (from Odoo `ir.rule` + StaffPortal RLS + Horilla `CompanyScopedBackend`):**
   - **Founders (`007` Romy Roy, `003` Akshay Kamal):** Full access to `/api/customers`, `/api/leads`, `/api/invoices`, `/api/campaigns`, `/api/audit-logs`, `/api/users`, `/api/invites`, `/api/approvals`, `/api/hunter/*`, `/api/sync/devices`, and all review endpoints.
   - **Staff/Interns (`AST-001`–`AST-003`+):** Receive **`403`** on all Founder-only endpoints, **`403`** when attempting to transition another staff member's objective (`PATCH /api/objectives/:id/status`) or download another staff member's deliverable (`GET /api/deliverables/:id`), and `POST` mutations bind `user_id` / `submitter_id` / `sender_id` strictly from `session.userId` (never trusting client-supplied IDs).
3. **Server-Authoritative Financial & Attendance Math (from IDURAR `paymentController` + Frappe `HRMS` + Kimai):**
   - Invoice `subTotal`, `taxTotal`, `total`, `balance`, and `paymentStatus` (`unpaid` / `partially` / `paid`) are computed and validated server-side; overpayments and client-forged totals are rejected.
   - Attendance `clock-out` enforces today's UTC `report_date` daily report OR an approved `early_clockout_requests` row (returning **`409` `{ ok: false, reason: 'needs_report' }`** when blocked) and computes `work_session_minutes` from UTC ISO-8601 timestamps.
4. **Immutable Server-Written Audit Trail (from Horilla `HorillaAuditLog` + iDempiere `AD_ChangeLog`):**
   - All mutations write directly to `audit_logs` inside the Worker (never client-generated locale strings or client-submitted audit payloads).
5. **Upload & Transport Hardening (from Frappe `deep-app-audit` + IDURAR Joi validation):**
   - `/api/deliverables/upload` enforces MIME allowlist (`PDF/PNG/JPEG/WEBP/TXT/CSV/XLSX`), `<= 1.5 MB` size limit, filename sanitization (rejecting `..` and null bytes), and `GET /api/deliverables/:id` serves `Content-Disposition: attachment` + `X-Content-Type-Options: nosniff`.
   - Mutating `/api/*` requests enforce strict same-origin `Origin` checks (`403` on mismatch) and `Idempotency-Key` deduplication.

---

## 3. Canonical Roster & D1 Target Mapping

| Reference Pattern | `astrivix-erp` Canonical Implementation |
|---|---|
| Horilla `HorillaUser` + `Employee` (`badge_id`) + `Company` | `users` table: `007` (`Romy Roy`, `founder`), `003` (`Akshay Kamal`, `founder`), `AST-001` (`Munavar Ali PM`, `intern`), `AST-002` (`Anandhu A`, `marketing_exec`), `AST-003` (`Chithra Thampan`, `intern`), plus dynamic `AST-004`+ additions |
| IDURAR `Client` + `Invoice` + `Payment` + ERPNext GST | `customers`, `leads`, `invoices` tables with GST-compatible tax calculation, payment settlements, and Ceramic printable invoice view |
| Horilla `Attendance` + `LeaveRequest` + `Objective` | `attendance_records`, `daily_reports`, `leave_requests`, `expense_requests`, `early_clockout_requests`, `objectives`, `submissions`, `deliverable_files` |
| Raven `Channel` + `Message` + `Notification` | `chat_messages`, `memos`, `kanban_tasks`, `vault_assets` with automated ERP alerts on settlement/approvals |
| Horilla `HorillaAuditLog` + Frappe `Activity Log` | `audit_logs` (server append-only) + `idempotency_keys` + `auth_rate_limits` |
