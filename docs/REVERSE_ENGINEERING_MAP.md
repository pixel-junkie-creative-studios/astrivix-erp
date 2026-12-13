# Open-Source ERP Reverse-Engineering Map (`/reverse-engineer-anything` + `/rea-tool-design`)

**Downloaded Reference Repositories:**
1. `twentyhq/twenty` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-erp-ref`
2. `sarmakska/staff-portal` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\staff-portal`
3. `horilla-opensource/horilla` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\horilla`
4. `nocobase/nocobase` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\nocobase`
5. `frappe/frappe_docker` -> `C:\Users\romyr\.gemini\antigravity\scratch\opensource-refs\frappe_docker`

## Feature Adaptation Matrix

| Reference Repo & Module | Reverse-Engineered Capability | Astrixx Implementation |
|---|---|---|
| `twentyhq/twenty` (`workspace-member`, `object-record`, `views`) | Dynamic member roster, custom CRM records, Kanban/list pipelines, full CRUD | `store.tsx` (`addTeamMember`, `updateTeamMember`, `deleteTeamMember`, `addCustomer`, `updateCustomer`, `deleteCustomer`, `addInvoice`, `updateInvoice`, `deleteInvoice`) |
| `sarmakska/staff-portal` (`app`, `middleware`, `lib`) | Strict staff self-service isolation, role-gated login/logout, submission forms | `TeamSupervisionView.tsx` + `page.tsx` role gate (Interns & Marketing/Lead Gen Execs see ONLY their restricted workspace, objectives, submissions, and staff chat) |
| `horilla-opensource/horilla` (`employee`, `pms`, `attendance`, `horilla_audit`) | Employee onboarding roster (`AST-001`..`AST-003`), OKRs/objectives, supervisor sign-off audit | `constants.ts` (official Astrixx Marketing & Lead Gen team from PDF) + `TeamObjective` & `WorkSubmission` audit trail |

## Strict Access & Isolation Rules
- **Founders / Supervisors (`Romy Roy`, `Akshay Kamal`)**: Full access to all ERP modules (Management, Deal Pipeline, Customers, Invoices & Settlements, Memedeck & Lead Scraper, Schedule, Growth Reports, Interns & Supervision, Team Chat) + full Add/Edit/Delete CRUD on all client, invoice, deal, and staff records.
- **Interns & Marketing / Lead Gen Executives (`AST-001 Munavar Ali PM`, `AST-002 Anandhu A`, `AST-003 Chithra Thampan`, etc.)**: Zero access to company financials, client directories, deal pricing, or growth reports. Restricted strictly to their Staff Workspace (login/logout, assigned objectives, deliverable submission, lead upload if lead-gen, and Interns & Marketing chat).
