-- Relational D1 Schema for Astrivix ERP (0002)
-- All timestamps are UTC ISO-8601 strings.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  employee_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  custom_email TEXT,
  phone TEXT,
  role TEXT NOT NULL,
  designation TEXT NOT NULL,
  department TEXT NOT NULL,
  avatar_icon TEXT NOT NULL DEFAULT 'marketing',
  status TEXT NOT NULL DEFAULT 'approved',
  joined_at TEXT NOT NULL,
  is_verified INTEGER NOT NULL DEFAULT 1,
  is_co_founder INTEGER NOT NULL DEFAULT 0,
  supervisor_id TEXT,
  password_hash TEXT NOT NULL,
  clocked_in INTEGER NOT NULL DEFAULT 0,
  clock_in_time TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_employee_id ON users(employee_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  token_hash TEXT UNIQUE NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_id TEXT,
  ip_address TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);

CREATE TABLE IF NOT EXISTS auth_rate_limits (
  rate_key TEXT PRIMARY KEY,
  failures INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  initials TEXT NOT NULL,
  open_pipeline TEXT NOT NULL,
  work_scope TEXT NOT NULL,
  last_contact TEXT NOT NULL,
  tier TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 80,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  starred INTEGER NOT NULL DEFAULT 0,
  joined_month TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_customers_company ON customers(company);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  company_name TEXT NOT NULL,
  signal_source TEXT NOT NULL,
  detected_friction TEXT NOT NULL,
  decision_maker TEXT NOT NULL,
  contact_email TEXT,
  contact_phone TEXT,
  estimated_budget TEXT NOT NULL,
  seat12_skeptic_verdict TEXT,
  outbound_circle TEXT,
  outbound_status TEXT NOT NULL,
  last_activity TEXT NOT NULL,
  entered_by TEXT,
  crm_stage TEXT,
  deal_readiness_score INTEGER,
  qualification_notes TEXT,
  recommended_action TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leads_company_name ON leads(company_name);
CREATE INDEX IF NOT EXISTS idx_leads_crm_stage ON leads(crm_stage);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  num TEXT NOT NULL,
  due TEXT NOT NULL,
  status TEXT NOT NULL,
  amount TEXT NOT NULL,
  paid_amount TEXT,
  company TEXT NOT NULL,
  client TEXT NOT NULL,
  role TEXT NOT NULL,
  items_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_invoices_company ON invoices(company);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);

CREATE TABLE IF NOT EXISTS objectives (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  assignee_id TEXT NOT NULL,
  assignee_name TEXT NOT NULL,
  supervisor_id TEXT NOT NULL,
  supervisor_name TEXT NOT NULL,
  due_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'assigned',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_objectives_assignee ON objectives(assignee_id);
CREATE INDEX IF NOT EXISTS idx_objectives_status ON objectives(status);

CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  objective_id TEXT,
  submitter_id TEXT NOT NULL,
  submitter_name TEXT NOT NULL,
  submitter_role TEXT NOT NULL,
  supervisor_id TEXT NOT NULL,
  title TEXT NOT NULL,
  deliverable_url TEXT,
  notes TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  review_note TEXT,
  reviewed_by TEXT,
  submitted_at TEXT NOT NULL,
  reviewed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_submissions_submitter ON submissions(submitter_id);
CREATE INDEX IF NOT EXISTS idx_submissions_objective ON submissions(objective_id);

CREATE TABLE IF NOT EXISTS daily_reports (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT NOT NULL,
  report_date TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  wins TEXT NOT NULL,
  blockers TEXT NOT NULL,
  plan_tomorrow TEXT NOT NULL,
  metrics TEXT,
  attachments_json TEXT,
  media_attachments_json TEXT,
  tags_json TEXT NOT NULL,
  lead_count INTEGER DEFAULT 0,
  working_hours TEXT,
  review_status TEXT DEFAULT 'submitted',
  reviewed_by TEXT,
  review_note TEXT,
  reviewed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_daily_reports_user_date ON daily_reports(user_id, report_date);

CREATE TABLE IF NOT EXISTS attendance_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  role TEXT NOT NULL,
  attendance_date TEXT NOT NULL,
  clock_in TEXT NOT NULL,
  clock_out TEXT,
  status TEXT NOT NULL DEFAULT 'on_duty',
  work_session_minutes INTEGER DEFAULT 0,
  late_entry INTEGER NOT NULL DEFAULT 0,
  early_exit INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_attendance_user_date ON attendance_records(user_id, attendance_date);

CREATE TABLE IF NOT EXISTS leave_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  role TEXT NOT NULL,
  leave_type TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  requested_at TEXT NOT NULL,
  approved_by TEXT
);

CREATE INDEX IF NOT EXISTS idx_leave_requests_user ON leave_requests(user_id);

CREATE TABLE IF NOT EXISTS expense_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  role TEXT NOT NULL,
  category TEXT NOT NULL,
  amount TEXT NOT NULL,
  date TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  requested_at TEXT NOT NULL,
  approved_by TEXT
);

CREATE INDEX IF NOT EXISTS idx_expense_requests_user ON expense_requests(user_id);

CREATE TABLE IF NOT EXISTS early_clockout_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  user_role TEXT NOT NULL,
  request_date TEXT NOT NULL,
  requested_at TEXT NOT NULL,
  reason TEXT NOT NULL,
  target_manager TEXT NOT NULL DEFAULT 'any',
  status TEXT NOT NULL DEFAULT 'pending',
  reviewed_by TEXT,
  reviewed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_early_clockout_user_date ON early_clockout_requests(user_id, request_date);

CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  sender_id TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  sender_role TEXT NOT NULL,
  sender_icon TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  text TEXT NOT NULL,
  is_ai INTEGER NOT NULL DEFAULT 0,
  channel_id TEXT NOT NULL,
  attachments_json TEXT,
  post_type TEXT DEFAULT 'standard',
  approval_status TEXT,
  approved_by TEXT,
  deliverable_file_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_channel ON chat_messages(channel_id, timestamp);

CREATE TABLE IF NOT EXISTS memos (
  id TEXT PRIMARY KEY,
  submitter_id TEXT NOT NULL,
  submitter_name TEXT NOT NULL,
  submitter_role TEXT NOT NULL,
  submitter_email TEXT NOT NULL,
  category TEXT NOT NULL,
  priority TEXT NOT NULL,
  subject TEXT NOT NULL,
  details TEXT NOT NULL,
  attachments_json TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  founder_response TEXT,
  created_at TEXT NOT NULL,
  resolved_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_memos_submitter ON memos(submitter_id);

CREATE TABLE IF NOT EXISTS kanban_tasks (
  id TEXT PRIMARY KEY,
  client TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  department TEXT NOT NULL,
  assignee TEXT NOT NULL,
  assignee_id TEXT,
  priority TEXT NOT NULL,
  deadline TEXT NOT NULL,
  status TEXT NOT NULL,
  budget TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_kanban_tasks_assignee ON kanban_tasks(assignee_id);

CREATE TABLE IF NOT EXISTS vault_assets (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  type TEXT NOT NULL,
  url TEXT NOT NULL,
  size TEXT,
  uploaded_by TEXT NOT NULL,
  uploaded_at TEXT NOT NULL,
  tags_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  platform TEXT NOT NULL,
  daily_spend TEXT NOT NULL,
  total_spend TEXT NOT NULL,
  roas REAL NOT NULL,
  conversions INTEGER NOT NULL,
  ctr TEXT NOT NULL,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS team_invites (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  employee_id TEXT NOT NULL,
  role TEXT NOT NULL,
  designation TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL,
  invite_link TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS approval_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  applicant_name TEXT NOT NULL,
  applicant_email TEXT NOT NULL,
  requested_role TEXT NOT NULL,
  applicant_icon TEXT NOT NULL,
  requested_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  reassigned_role TEXT,
  notified_founder_email TEXT NOT NULL,
  founder_name TEXT NOT NULL,
  email_sent_timestamp TEXT NOT NULL,
  app_sec_verified INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_approval_requests_user ON approval_requests(user_id);

CREATE TABLE IF NOT EXISTS deliverable_files (
  id TEXT PRIMARY KEY,
  submission_id TEXT,
  uploader_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  content_base64 TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_deliverable_files_uploader ON deliverable_files(uploader_id);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  entity_label TEXT NOT NULL,
  action TEXT NOT NULL,
  summary TEXT NOT NULL,
  changes_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_id);

CREATE TABLE IF NOT EXISTS idempotency_keys (
  key TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  response_status INTEGER NOT NULL,
  response_body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_idempotency_created ON idempotency_keys(created_at);
