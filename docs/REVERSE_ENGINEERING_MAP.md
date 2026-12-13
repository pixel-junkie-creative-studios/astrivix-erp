# Open-Source ERP Reverse-Engineering Map (`/reverse-engineer-anything` + `/rea-tool-design`)

**Downloaded Reference Repositories:**
1. `twentyhq/twenty` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-erp-ref`
2. `sarmakska/staff-portal` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\staff-portal`
3. `horilla-opensource/horilla` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\horilla`
4. `nocobase/nocobase` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\nocobase`
5. `frappe/frappe_docker` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\frappe_docker`
6. `frappe/erpnext` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\erpnext`
7. `frappe/crm` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\crm`
8. `frappe/hrms` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\hrms`
9. `The-Commit-Company/Raven` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\Raven`
10. `idurar/idurar-erp-crm` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\idurar-erp-crm`
11. `frappe/skills` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\frappe-skills-official`
12. `lubusIN/frappe-skills` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\frappe-skills-lubus`

## Feature Adaptation Matrix

| Reference Repo & Module | Reverse-Engineered Capability | Astrixx Implementation |
|---|---|---|
| `twentyhq/twenty` (`workspace-member`, `object-record`, `views`) | Dynamic member roster, custom CRM records, Kanban/list pipelines, full CRUD | `store.tsx` (`addTeamMember`, `updateTeamMember`, `deleteTeamMember`, `addCustomer`, `updateCustomer`, `deleteCustomer`, `addInvoice`, `updateInvoice`, `deleteInvoice`) |
| `sarmakska/staff-portal` (`app`, `middleware`, `lib`) | Strict staff self-service isolation, role-gated login/logout, submission forms | `TeamSupervisionView.tsx` + `page.tsx` role gate (Interns & Marketing/Lead Gen Execs see ONLY their restricted workspace, objectives, submissions, and staff chat) |
| `horilla-opensource/horilla` (`employee`, `pms`, `attendance`, `horilla_audit`) | Employee onboarding roster (`AST-001`..`AST-003`), OKRs/objectives, `HorillaAuditLog` / `HorillaAuditInfo` field-level history | `constants.ts` (official Astrixx Marketing & Lead Gen team) + `TeamObjective`, `WorkSubmission`, & `AuditLogEntry` audit trail |
| `frappe/crm` (`crm_status_change_log`, `crm_deal`, `crm_lead`, `crm_service_level_agreement`) | Status transition duration logs (`from`, `to`, `from_date`, `to_date`, `duration`, `log_owner`), deal pipeline & SLA tracking | `AuditLogEntry` status/field transition logging in `store.tsx` + Deal Pipeline stage tracking |
| `The-Commit-Company/Raven` (`raven_integrations/doctype/raven_document_notification`, `raven_bot`, `notification.py`) | Event-driven ERP-to-chat alerts (`send_alert_on`: New/Update/Submit/Cancel/Delete, `FORBIDDEN_DOCUMENT_TYPES` loop guard, bot-dispatched channel/DM messages) | Automated ERP status alerts posted to `Team Chat` on invoice settlement / submission approval |
| `frappe/hrms` (`attendance`, `leave_application`, `expense_claim`) | Submittable (`is_submittable=1`) Attendance (`in_time`, `out_time`, `working_hours`, `late_entry`, `early_exit`), Leave Application (`from_date`, `to_date`, `half_day`, `total_leave_days`, `leave_approver`, `status`), Expense Claim (`expenses`, `total_claimed_amount`, `total_sanctioned_amount`, `expense_approver`, `approval_status`, `is_paid`) | `AttendanceRecord` clock-in/out + Staff Self-Service Leave & Expense requests in `TeamSupervisionView.tsx` with Romy/Akshay approval |
| `frappe/erpnext` (`sales_invoice`, `quotation`) & `idurar/idurar-erp-crm` (`Invoice.ts`, `Quote.ts`) | `Sales Invoice` (`naming_series`, `posting_date`, `due_date`, `items`, `net_total`, `taxes`, `grand_total`, `paid_amount`, `outstanding_amount`, `status`) & IDURAR `invoiceSchema` (`number`, `year`, `date`, `expiredDate`, `converted.from/quote`, `items`, `subTotal`, `taxTotal`, `total`, `credit`, `discount`, `paymentStatus`, `isOverdue`, `pdf`) | `CodeXRFinanceView.tsx` (Total Payment, Paid Amount, Balance Payment Pending, live modal balance calculation, Printable Invoice view) |
| `frappe/skills` & `lubusIN/frappe-skills` (`enterprise-patterns`, `printing-templates`, `deep-app-audit`, `review-ui-states`) | `docstatus` lifecycle (`0` Draft / `1` Submitted / `2` Cancelled), `Activity Log` `on_update` diffing, role-checked RPC mutations, print format templates | Role-gated mutations in `store.tsx`, `AuditLogEntry` diffing, Printable Invoice HTML/CSS layout |

## Core Reference Pattern Details

### 1. Field-Level Audit Logs (`horilla_audit`, `frappe/crm`, `frappe/erpnext`, `lubusIN/frappe-skills`)
- **Horilla (`horilla_audit/models.py`)**: Extends `django-simple-history` (`HistoricalRecords`) via `HorillaAuditLog` and `HorillaAuditInfo` (`history_title`, `history_description`, `history_highlight`, `history_tags` M2M to `AuditTag`), capturing per-field diffs and actor metadata.
- **Frappe CRM (`crm_status_change_log/crm_status_change_log.json`)**: Tracks state transitions as a child table with `from`, `to`, `from_date`, `to_date`, `duration`, `from_type`, `to_type`, `last_status_change_log`, and `log_owner`.
- **ERPNext & Frappe Skills (`enterprise-patterns.md`)**: `track_changes: 1` on DocTypes (`Sales Invoice`, `Attendance`) plus `on_update` hooks checking `doc.has_value_changed(...)` to write `Activity Log` entries (`reference_doctype`, `reference_name`, `action`, `data`).

### 2. Raven Chat ERP Alerts (`The-Commit-Company/Raven`)
- **`raven_document_notification.py`**: Configurable ERP document triggers (`document_type`, `send_alert_on` in `["New Document", "Update", "Submit", "Cancel", "Delete"]`, optional `condition`, `recipients` via `User`/`Channel`/`DocField`/`Jinja`, and `Raven Bot` `sender`).
- **Loop Prevention**: `FORBIDDEN_DOCUMENT_TYPES = frozenset({"Raven Message"})` prevents recursive alert storms when posting to chat.
- **Delivery (`notification.py`)**: Dispatches channel/DM alerts with `link_doctype` and `link_document` references, respecting `allow_notifications` and quiet hours.

### 3. HRMS Attendance, Leave & Expense (`frappe/hrms`)
- **Attendance (`attendance.json`, `is_submittable=1`, `track_changes=1`)**: `employee`, `attendance_date`, `status`, `shift`, `in_time`, `out_time`, `working_hours`, `standard_working_hours`, `late_entry`, `early_exit`, `half_day_status`, `leave_type`, `leave_application`.
- **Leave Application (`leave_application.json`, `is_submittable=1`)**: `employee`, `leave_type`, `from_date`, `to_date`, `half_day`, `half_day_date`, `total_leave_days`, `leave_balance`, `leave_approver`, `posting_date`, `status`.
- **Expense Claim (`expense_claim.json`, `is_submittable=1`)**: `employee`, `expense_approver`, `approval_status`, `expenses` (child table), `taxes`, `advances`, `total_claimed_amount`, `total_sanctioned_amount`, `total_advance_amount`, `grand_total`, `total_amount_reimbursed`, `is_paid`, `mode_of_payment`, `clearance_date`, `status`.

### 4. Invoice & Quotation Schemas (`frappe/erpnext` & `idurar/idurar-erp-crm`)
- **ERPNext `Sales Invoice` (`sales_invoice.json`)**: `naming_series`, `customer`, `posting_date`, `due_date`, `currency`, `items` (child table), `total_qty`, `net_total`, `taxes`, `total_taxes_and_charges`, `grand_total`, `rounded_total`, `discount_amount`, `paid_amount`, `outstanding_amount`, `payment_terms_template`, `payment_schedule`, `letter_head`, `status`.
- **ERPNext `Quotation` (`quotation.json`)**: `naming_series`, `quotation_to`, `party_name`, `transaction_date`, `valid_till`, `revision_of`, `is_latest_revision`, `items`, `net_total`, `taxes`, `grand_total`, `lost_reasons`, `competitors`, `status`.
- **IDURAR `Invoice.ts` & `Quote.ts`**: Mongoose schemas with `number`, `year`, `date`, `expiredDate`, `client` (autopopulated), `converted: { from: 'quote' | 'offer', quote, offer }`, `items` (`productSnapshot`, `itemName`, `quantity`, `price`, `total`), `taxRate`, `subTotal`, `taxTotal`, `total`, `currency`, `discount`, `credit`, `paymentStatus` (`unpaid` | `paid` | `partially`), `isOverdue`, `approved`, `status` (`draft` | `pending` | `sent` | `refunded` | `cancelled` | `on hold`), and `pdf` path.

## Strict Access & Isolation Rules
- **Founders / Supervisors (`Romy Roy`, `Akshay Kamal`)**: Full access to all ERP modules (Management, Deal Pipeline, Customers, Invoices & Settlements, Memedeck & Lead Scraper, Schedule, Growth Reports, Interns & Supervision, Team Chat, Audit Log) + full Add/Edit/Delete CRUD on all client, invoice, deal, and staff records, plus Leave/Expense approvals.
- **Interns & Marketing / Lead Gen Executives (`AST-001 Munavar Ali PM`, `AST-002 Anandhu A`, `AST-003 Chithra Thampan`, etc.)**: Zero access to company financials, client directories, deal pricing, audit logs, or growth reports. Restricted strictly to their Staff Workspace (login/logout, clock-in/out, assigned objectives, deliverable submission, self-service leave/expense requests, lead upload if lead-gen, and Interns & Marketing chat).
