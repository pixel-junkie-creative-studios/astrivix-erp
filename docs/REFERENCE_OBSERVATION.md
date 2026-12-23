# Live Open-Source Reference Observation Log (`M1`)

**Observed Systems:**
1. **Reference A (HRMS / PMS / Attendance / Audit):** `horilla-opensource/horilla` (`C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\horilla`, commit `df40aa1`) — running locally on Python 3.12.10 + Django 5.2.20 + SQLite 3 (`TestDB.sqlite3`) at `http://127.0.0.1:8000`
2. **Reference B (CRM / Quote-to-Invoice / Payments / Workspace):** `idurar/idurar-erp-crm` (`C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\idurar-erp-crm`, commit `055fe64`) — running locally on Node v24.18.0 + Express 5 + Mongoose 8 + `mongodb-memory-server` (MongoDB 7.0.24) + React 19 + Ant Design 6 + Vite 8 at `http://127.0.0.1:8888` & `http://127.0.0.1:3000`

**Tooling Used:** Python `playwright` 1.63.0 (Chromium headless, separate Admin/Staff contexts + HAR capture) and `rea@6.7.0` CLI (`rea inspect-web-network-capture`, `rea inspect-sqlite-database`).  
**Cleanup Verified:** Both local servers were stopped cleanly after capture; zero processes remain bound to `:8000`, `:8888`, or `:3000`.

---

## 1. Reference A: `horilla-opensource/horilla` (Local SQLite Setup & Live Run)

### 1.1 Environment, Dependencies & Windows Python 3.12 Install Notes
```powershell
cd C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\horilla
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```
- **Windows Python 3.12 Wheel Verification:** All 130+ packages in `requirements.txt` installed cleanly with exit code `0`:
  - `spacy==3.8.21` + `en_core_web_sm==3.8.0` (mandatory: `recruitment/views/views.py` imports `spacy` at module scope; verified `spacy.load('en_core_web_sm')` pipeline `['tok2vec', 'tagger', 'parser', 'attribute_ruler', 'lemmatizer', 'ner']`).
  - `PyMuPDF==1.28.2`, `pillow==13.0.0`, `cryptography==50.0.2`, `Django==5.2.20`, `djangorestframework==3.18.3`, `djangorestframework-simplejwt==5.5.1`, `django-axes==8.3.1`.
  - `pyzk==0.9` (sdist-only pure Python package) built cleanly via `setuptools==84.1.0` with no C compiler required.
- **SQLite `.env` Configuration (`horilla/.env`):**
  - `DATABASE_URL` left unset so `horilla/settings/base.py` falls back to discrete `DB_*` SQLite configuration with `PRAGMA journal_mode=WAL`, `PRAGMA synchronous=NORMAL`, `PRAGMA busy_timeout=30000`:
  ```env
  DJANGO_SETTINGS_MODULE=horilla.settings
  SECRET_KEY=horilla-local-observation-secret-key-astrivix-m1-2026
  DEBUG=True
  ALLOWED_HOSTS=localhost,127.0.0.1
  CSRF_TRUSTED_ORIGINS=http://127.0.0.1:8000,http://localhost:8000
  TIME_ZONE=Asia/Kolkata
  DB_INIT_PASSWORD=HorillaInitPass2026!
  DB_ENGINE=django.db.backends.sqlite3
  DB_NAME=TestDB.sqlite3
  HORILLA_TELEMETRY=0
  HORILLA_VERSION_CHECK=0
  ```
- **Migrations, Seeding & Server Startup:**
  - `.\.venv\Scripts\python.exe manage.py check` -> `System check identified no issues (0 silenced).`
  - `.\.venv\Scripts\python.exe manage.py migrate --no-input` -> Applied all migrations across 45 Django apps into `TestDB.sqlite3` (exit code `0`).
  - Seeded `Astrivix Studio` company, `Day Shift`, `Casual Leave`, Admin/Founder (`007` Romy Roy, `is_superuser=True`), Staff (`AST-001` Munavar Ali PM, `is_superuser=False, is_staff=False`, `reporting_manager_id=Romy`), and PMS `Objective` (`Q4 Client Growth & Content Pipeline`).
  - **Key Implementation Discovery During Seeding:** `Employee`'s `post_save` signal automatically creates an empty `EmployeeWorkInformation` row with `company_id=None`. Using `get_or_create` leaves `company_id=None`, causing `TenantScopedJWTAuthentication` to reject every Staff API request with `403 {"detail":"This account is not assigned to a company."}`! Switching to `EmployeeWorkInformation.objects.update_or_create(...)` resolved company scoping cleanly.
  - Started server via `.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000 --noreload`.

### 1.2 Observed Endpoints, Payloads & Role Isolation (Horilla)

| Check / Workflow | Method & Endpoint | Actor | HTTP Status | Observed Payload / Behavior |
|---|---|---|---|---|
| Liveness probe | `GET /health/` | Public | `200` | `{"status": "ok", "product": "horilla", "api": 1}` — deliberately omits exact patch release string to avoid CVE fingerprinting |
| Readiness probe | `GET /ready/` | Public | `200` | `{"status": "ok", "database": "ok", "scheduler": "missing"}` |
| Unauthenticated API gate | `GET /api/v1/attendance/attendance/`, `/api/v1/pms/objective/`, `/api/v1/leave/request/` | Anonymous | `401` | `{"detail":"Authentication credentials were not provided."}` |
| Admin JWT Login + Capabilities | `POST /api/v1/auth/login/` | `007` Romy Roy | `200` | Returns `access` + `refresh` JWT, `employee: {id:1, full_name:"Romy Roy"}`, `capabilities: {version:"2.5.0", role:"hrexec", permissions:{approve_leave:true, approve_attendance:true, view_team:true, edit_employee:true, view_payslip:true}}` |
| Staff JWT Login + Capabilities | `POST /api/v1/auth/login/` | `AST-001` Munavar | `200` | Returns `employee: {id:2, full_name:"Munavar Ali PM"}`, `capabilities: {version:"2.5.0", role:"employee", permissions:{approve_leave:false, approve_attendance:false, view_team:false, edit_employee:false, view_payslip:false}}` |
| Staff Clock-In | `POST /api/v1/attendance/clock-in/` | `AST-001` | `200` | `{"message":"Clocked-In"}` — writes `attendance_attendance` row (`attendance_date: "2026-12-21"`, `attendance_clock_in: "18:25:00"`, `shift_name: "Day Shift"`) |
| Staff Own Attendance Read | `GET /api/v1/attendance/my-attendance/` | `AST-001` | `200` | Returns scoped `results[0]` for `AST-001` (`attendance_worked_hour: "00:00"`, `attendance_clock_out: null`) |
| Staff Clock-Out | `POST /api/v1/attendance/clock-out/` | `AST-001` | `200` | `{"message":"Clocked-Out"}` |
| Staff Assigned PMS Objectives | `GET /api/v1/pms/employee-objective/` | `AST-001` | `200` | Returns assigned `"Q4 Client Growth & Content Pipeline"` (`status: "In Progress"`, `progress_percentage: 0`, `start_date: "2026-12-21"`, `end_date: "2027-01-20"`) |
| Staff Leave Request Create | `POST /api/v1/leave/user-request/` | `AST-001` | `201` | Creates `Casual Leave` request (`requested_days: 1.0`, `status: "requested"`, `modified_by: 2`) AND triggers `HorillaAuditLog` row in `leave_historicalleaverequest` |
| Staff Attempt Admin Objective Create | `POST /api/v1/pms/objective/` | `AST-001` | `401` | `{"message":"No permission"}` — RBAC blocks Staff from creating global Objectives |
| Admin Attendance Supervision | `GET /api/v1/attendance/attendance/` | `007` Romy Roy | `200` | Returns team attendance list including `badge_id: "AST-001"`, `employee_first_name: "Munavar"` |
| Web UI: Admin Dashboard & Modules | `GET /`, `/employee/employee-view/`, `/attendance/attendance-view/`, `/leave/request-view/`, `/pms/objective-list-view/`, `/settings/audit-history/` | `007` (Playwright) | `200` | `/` redirects to `/dashboard/`; displays full 14-item Admin sidebar (`Dashboard`, `Employee`, `Attendance`, `Leave`, `Payroll`, `Recruitment`, `Onboarding`, `Offboarding`, `Surveys`, `Performance`, `Project`, `Assets`, `Tickets`, `Reports`); `0` console errors |
| Web UI: Staff Self-Service vs. Leak Finding | `GET /`, `/attendance/view-my-attendance/`, `/leave/user-request-view/`, `/pms/objective-list-view/`, `/settings/audit-history/` | `AST-001` (Playwright) | `200` | `/` redirects to `/my-dashboard/` with reduced 8-item sidebar (hides Recruitment/Onboarding/Offboarding/Surveys/Project/Reports); `/pms/objective-list-view/` renders `"1 My Objectives"`. **Important RBAC gap observed in Horilla web view:** direct navigation to `/settings/audit-history/` returned `200` to Staff (`Munavar Ali Pm`) instead of `403`—in `astrivix-erp` we explicitly lock down `/api/audit-logs` and all settings/admin views with server `403` + UI hiding. |

### 1.3 `/reverse-engineer-anything` Runtime Evidence (Horilla)
- **HAR Network Capture (`rea inspect-web-network-capture`):**
  - **Evidence ID:** `ev_c2b26677575442b2e8cda88b055d4e49cc746cef4523e7b7d27cb40704ca42b4`
  - **SHA-256:** `63023e0b28f8d41b584a9b5240f027d940bfed3cb545eac7ef7a4052106426c8` (`98` recorded HTTP transactions across Admin & Staff browser contexts)
- **SQLite Snapshot Inventory (`rea inspect-sqlite-database TestDB.sqlite3`):**
  - **Evidence ID:** `ev_615350aec6bc524bc91454a26dcd7652200ca0ff310ae7c2958d930792bb1a0a`
  - **Artifact:** `TestDB.sqlite3` (`10,252,288` bytes, SQLite `3.53.1`, UTF-8, `482` tables, SHA-256 `3a9c84f4164db92c1d58049d3997e79db0204e45421ccecf70caf9292bce2e5e`)
- **SQLite Table Snapshot (`attendance_attendance`):**
  - **Evidence ID:** `ev_c6e8a16f240e15b1d4b3eb5ad8151a5cccc281067f1954ec88ff44cc4b8e6156` — confirmed row `id=1`, `attendance_date="2026-12-21"`, `created_at="2026-12-21 12:55:03.623593"` (UTC stored in DB, rendered with `+05:30` offset by DRF serializer).
- **SQLite Audit History Snapshot (`leave_historicalleaverequest` / `HorillaAuditLog`):**
  - **Evidence ID:** `ev_6e5f59b674716e3991d5f7bae3bfa6e2321ca2e85967669a139fc1a9c1e0bc06` — confirmed historical audit row `history_id=1` recorded automatically on leave creation (`2026-12-21 12:55:04.638614`).

---

## 2. Reference B: `idurar/idurar-erp-crm` (Local In-Memory MongoDB + Vite Run)

### 2.1 Setup & Startup Commands
```powershell
cd C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\idurar-erp-crm\backend
npm install --no-audit --no-fund
cd ..\frontend
npm install --no-audit --no-fund
```
- Booted `MongoMemoryServer` (downloaded MongoDB `7.0.24`, bound ephemeral `mongodb://127.0.0.1:52533/idurar_local_obs`) with `JWT_SECRET` set, spawning `tsx src/server.ts` on `127.0.0.1:8888` and `vite --host 127.0.0.1 --port 3000` (proxying `/api` -> `http://localhost:8888/`).

### 2.2 Observed Endpoints, Payloads & Business Invariants (IDURAR)

| Step / Workflow | Method & Endpoint | HTTP Status | Observed Payload / Invariant |
|---|---|---|---|
| Unauthenticated API isolation | `GET /api/{client/list, invoice/list, quote/list, dashboard/overview}` | `401` | `{"success":false,"result":null,"message":"No authentication token, authorization denied.","jwtExpired":true}` |
| First-run setup check & install | `GET /api/setup/status` -> `POST /api/setup` | `200` | Initial `installed: false, configured: true, connected: true`; setup wizard creates `Admin` (`role: "owner"`) + split `AdminPassword` (`bcryptjs` + per-user `salt`) + default `Setting` batch; `/setup` auto-redirects to `/login` once installed |
| UI Login Form | `POST /api/login?timestamp=...` | `200` | Returns JWT `token` + `role: "owner"`; redirects browser to `/` |
| Customer Creation | `POST /api/client/create` | `200` | Created `Acme Ceramic Works` (`_id: 6b2819f4f5123d4b7b827e2f`) |
| Quote Creation (Strict Joi Validation) | `POST /api/quote/create` | `200` | Rejects unknown fields (`400`); server computes `subTotal: 80000`, `taxTotal: 14400` (`18%`), `total: 94400` |
| Quote-to-Invoice Probe (Community Edition Finding) | `GET /api/quote/convert/:id` | `200` | Returns `{"success":false,"result":null,"message":"Convert to Invoice not implemented"}` — runtime observation revealed Community edition omits automated Quote->Invoice conversion, requiring direct `POST /api/invoice/create` |
| Invoice Creation (Server-Authoritative Math) | `POST /api/invoice/create` | `200` | Server assigns atomic `number: 1, year: 2026`, ignores client line totals, computes `subTotal: 80000, taxTotal: 14400, discount: 500, total: 94400, paymentStatus: "unpaid"`, sets `createdBy` from JWT |
| Partial Payment Recording | `POST /api/payment/create` (`amount: 40000`) | `200` | Atomically increments `credit: 40000` and updates `paymentStatus` -> `"partially"` |
| Overpayment Guard | `POST /api/payment/create` (`amount: 54900` > remaining `53900`) | `202` | Rejects overpayment: `{"success":false,"result":null,"message":"The Max Amount you can add is 53900"}` |
| Final Settlement | `POST /api/payment/create` (`amount: 53900`) | `200` | Updates `credit: 93900`, transitions `paymentStatus` -> `"paid"` |
| Dashboard Analytics | `GET /api/dashboard/overview` | `200` | Aggregates `revenue: {thisMonth: 94400}`, `invoices: {thisMonth: 1}`, `outstanding: {amount: 0}`, `quotes: {total: 2}`, and `recentActivity.{invoices, payments}` |
| Web UI Routes (Ant Design 6) | `GET /customer`, `/quote`, `/invoice` | `200` | Live tables display `Acme Ceramic Works`, Quote `#1001`, Invoice `#1` (`Paid`); `0` uncaught `pageerror`s |

### 2.3 `/reverse-engineer-anything` Runtime Evidence (IDURAR)
- **HAR Network Capture (`rea inspect-web-network-capture`):**
  - **Evidence ID:** `ev_90213fba0a9fa5c1973406b97f66bd06edb8dfee7a9da4ad4b0372966427fece`
  - **SHA-256:** `d2c71f51d0e3b34ab0b71965ff456a2d0193a0142f891a936c29518fe5d836c9` (`34` filtered `/api/` transactions including `/api/login`, `/api/setting/listAll`, `/api/dashboard/{overview,revenue-chart,top-customers}`, `/api/client/list`, `/api/quote/list`, `/api/invoice/list`; REA automatically flagged `1` credential header redaction per authenticated request).
