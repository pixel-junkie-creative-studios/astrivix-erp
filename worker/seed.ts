import {
  INITIAL_CAMPAIGNS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_CLIENT_HUNTER_LEADS,
  INITIAL_CUSTOMERS,
  INITIAL_DAILY_DROPS,
  INITIAL_INVOICES,
  INITIAL_KANBAN_TASKS,
  INITIAL_MEMOS,
  INITIAL_OBJECTIVES,
  INITIAL_SUBMISSIONS,
  INITIAL_TEAM_INVITES,
  INITIAL_VAULT_ASSETS,
} from '../src/lib/constants';
import type { Role, UserStatus } from '../src/types';
import type { D1Database, D1PreparedStatement } from './types';
import { hashPassword } from './security';
import { safeJsonParse, utcNowIso, utcTodayDate } from './db';

interface SeedUserDef {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  customEmail: string;
  phone?: string;
  role: Role;
  designation: string;
  department: string;
  avatarIcon: string;
  status: UserStatus;
  joinedAt: string;
  isVerified: boolean;
  isCoFounder: boolean;
  supervisorId?: string;
  clockedIn: boolean;
  clockInTime?: string;
  defaultPassword: string;
}

const CANONICAL_SEED_USERS: SeedUserDef[] = [
  {
    id: 'user-romy',
    employeeId: '007',
    name: 'Romy Roy',
    email: 'romy.ops@astrivix.in',
    customEmail: 'romy.ops@astrivix.in',
    role: 'founder',
    designation: 'Co-Founder & Head of Operations',
    department: 'Operations & Client Delivery',
    avatarIcon: 'advisory',
    status: 'approved',
    joinedAt: '2026-02-10',
    isVerified: true,
    isCoFounder: true,
    clockedIn: true,
    clockInTime: '2026-12-16T04:00:00.000Z',
    defaultPassword: 'astrivix@007',
  },
  {
    id: 'user-akshay',
    employeeId: '003',
    name: 'Akshay Kamal',
    email: 'akshay.bde@astrivix.in',
    customEmail: 'akshay.bde@astrivix.in',
    role: 'founder',
    designation: 'Co-Founder & Head of Growth',
    department: 'Growth & Client Acquisition',
    avatarIcon: 'growth',
    status: 'approved',
    joinedAt: '2026-02-15',
    isVerified: true,
    isCoFounder: true,
    clockedIn: true,
    clockInTime: '2026-12-16T04:00:00.000Z',
    defaultPassword: 'astrivix@003',
  },
  {
    id: 'user-ast-001',
    employeeId: 'AST-001',
    name: 'Munavar Ali PM',
    email: 'munavaralipmkkr@gmail.com',
    customEmail: 'munavaralipmkkr@gmail.com',
    phone: '+91 92076 35061',
    role: 'intern',
    designation: 'Marketing Intern',
    department: 'Marketing',
    avatarIcon: 'marketing',
    status: 'approved',
    joinedAt: '2026-12-14',
    isVerified: true,
    isCoFounder: false,
    supervisorId: 'user-akshay',
    clockedIn: false,
    defaultPassword: 'astrivix@ast001',
  },
  {
    id: 'user-ast-002',
    employeeId: 'AST-002',
    name: 'Anandhu A',
    email: 'anadhuanandhu18@gmail.com',
    customEmail: 'anadhuanandhu18@gmail.com',
    phone: '+91 70348 14152',
    role: 'marketing_exec',
    designation: 'Marketing and Lead Gen Exec',
    department: 'Marketing',
    avatarIcon: 'marketing',
    status: 'approved',
    joinedAt: '2026-12-14',
    isVerified: true,
    isCoFounder: false,
    supervisorId: 'user-akshay',
    clockedIn: false,
    defaultPassword: 'astrivix@ast002',
  },
  {
    id: 'user-ast-003',
    employeeId: 'AST-003',
    name: 'Chithra Thampan',
    email: 'chithra.seoexpert@gmail.com',
    customEmail: 'chithra.seoexpert@gmail.com',
    phone: '+91 81298 06351',
    role: 'intern',
    designation: 'Marketing Intern',
    department: 'Marketing',
    avatarIcon: 'marketing',
    status: 'approved',
    joinedAt: '2026-12-14',
    isVerified: true,
    isCoFounder: false,
    supervisorId: 'user-akshay',
    clockedIn: false,
    defaultPassword: 'astrivix@ast003',
  },
];

const LEGACY_USER_IDS = new Set(['user-founder', 'user-binil', 'user-jithin']);
const LEGACY_USER_EMAILS = new Set([
  'founder@astrivix.in',
  'binil.dev@astrivix.in',
  'jithin.dme@astrivix.in',
  'pixeljunkiestudios.in@gmail.com',
]);

const SCHEMA_SQL: string[] = [
  `CREATE TABLE IF NOT EXISTS erp_meta (id INTEGER PRIMARY KEY, global_version INTEGER NOT NULL DEFAULT 1)`,
  `INSERT OR IGNORE INTO erp_meta (id, global_version) VALUES (1, 1)`,
  `CREATE TABLE IF NOT EXISTS device_sessions (device_id TEXT PRIMARY KEY, employee_id TEXT, ip_address TEXT, user_agent TEXT, last_seen TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, employee_id TEXT UNIQUE NOT NULL, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
    custom_email TEXT, phone TEXT, role TEXT NOT NULL, designation TEXT NOT NULL, department TEXT NOT NULL,
    avatar_icon TEXT NOT NULL DEFAULT 'marketing', status TEXT NOT NULL DEFAULT 'approved', joined_at TEXT NOT NULL,
    is_verified INTEGER NOT NULL DEFAULT 1, is_co_founder INTEGER NOT NULL DEFAULT 0, supervisor_id TEXT,
    password_hash TEXT NOT NULL, clocked_in INTEGER NOT NULL DEFAULT 0, clock_in_time TEXT,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_users_employee_id ON users(employee_id)`,
  `CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`,
  `CREATE INDEX IF NOT EXISTS idx_users_status ON users(status)`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY, token_hash TEXT UNIQUE NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id TEXT, ip_address TEXT, user_agent TEXT, created_at TEXT NOT NULL, expires_at TEXT NOT NULL, revoked_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)`,
  `CREATE TABLE IF NOT EXISTS auth_rate_limits (
    rate_key TEXT PRIMARY KEY, failures INTEGER NOT NULL DEFAULT 0, locked_until TEXT, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, contact_person TEXT NOT NULL, role TEXT NOT NULL, company TEXT NOT NULL,
    initials TEXT NOT NULL, open_pipeline TEXT NOT NULL, work_scope TEXT NOT NULL, last_contact TEXT NOT NULL,
    tier TEXT NOT NULL, score INTEGER NOT NULL DEFAULT 80, email TEXT NOT NULL, phone TEXT NOT NULL,
    starred INTEGER NOT NULL DEFAULT 0, joined_month TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_customers_company ON customers(company)`,
  `CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY, company_name TEXT NOT NULL, signal_source TEXT NOT NULL, detected_friction TEXT NOT NULL,
    decision_maker TEXT NOT NULL, contact_email TEXT, contact_phone TEXT, estimated_budget TEXT NOT NULL,
    seat12_skeptic_verdict TEXT, outbound_circle TEXT, outbound_status TEXT NOT NULL, last_activity TEXT NOT NULL,
    entered_by TEXT, crm_stage TEXT, deal_readiness_score INTEGER, qualification_notes TEXT, recommended_action TEXT,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_leads_company_name ON leads(company_name)`,
  `CREATE INDEX IF NOT EXISTS idx_leads_crm_stage ON leads(crm_stage)`,
  `CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY, num TEXT NOT NULL, due TEXT NOT NULL, status TEXT NOT NULL, amount TEXT NOT NULL,
    paid_amount TEXT, company TEXT NOT NULL, client TEXT NOT NULL, role TEXT NOT NULL, items_json TEXT NOT NULL,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_invoices_company ON invoices(company)`,
  `CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status)`,
  `CREATE TABLE IF NOT EXISTS objectives (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL, assignee_id TEXT NOT NULL,
    assignee_name TEXT NOT NULL, supervisor_id TEXT NOT NULL, supervisor_name TEXT NOT NULL, due_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'assigned', created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_objectives_assignee ON objectives(assignee_id)`,
  `CREATE INDEX IF NOT EXISTS idx_objectives_status ON objectives(status)`,
  `CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY, objective_id TEXT, submitter_id TEXT NOT NULL, submitter_name TEXT NOT NULL,
    submitter_role TEXT NOT NULL, supervisor_id TEXT NOT NULL, title TEXT NOT NULL, deliverable_url TEXT,
    notes TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', review_note TEXT, reviewed_by TEXT,
    submitted_at TEXT NOT NULL, reviewed_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_submissions_submitter ON submissions(submitter_id)`,
  `CREATE INDEX IF NOT EXISTS idx_submissions_objective ON submissions(objective_id)`,
  `CREATE TABLE IF NOT EXISTS daily_reports (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, user_name TEXT NOT NULL, role TEXT NOT NULL, department TEXT NOT NULL,
    report_date TEXT NOT NULL, timestamp TEXT NOT NULL, wins TEXT NOT NULL, blockers TEXT NOT NULL,
    plan_tomorrow TEXT NOT NULL, metrics TEXT, attachments_json TEXT, media_attachments_json TEXT,
    tags_json TEXT NOT NULL, lead_count INTEGER DEFAULT 0, working_hours TEXT, review_status TEXT DEFAULT 'submitted',
    reviewed_by TEXT, review_note TEXT, reviewed_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_daily_reports_user_date ON daily_reports(user_id, report_date)`,
  `CREATE TABLE IF NOT EXISTS attendance_records (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, user_name TEXT NOT NULL, role TEXT NOT NULL, attendance_date TEXT NOT NULL,
    clock_in TEXT NOT NULL, clock_out TEXT, status TEXT NOT NULL DEFAULT 'on_duty', work_session_minutes INTEGER DEFAULT 0,
    late_entry INTEGER NOT NULL DEFAULT 0, early_exit INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_attendance_user_date ON attendance_records(user_id, attendance_date)`,
  `CREATE TABLE IF NOT EXISTS leave_requests (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, user_name TEXT NOT NULL, role TEXT NOT NULL, leave_type TEXT NOT NULL,
    start_date TEXT NOT NULL, end_date TEXT NOT NULL, reason TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
    requested_at TEXT NOT NULL, approved_by TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_leave_requests_user ON leave_requests(user_id)`,
  `CREATE TABLE IF NOT EXISTS expense_requests (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, user_name TEXT NOT NULL, role TEXT NOT NULL, category TEXT NOT NULL,
    amount TEXT NOT NULL, date TEXT NOT NULL, description TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
    requested_at TEXT NOT NULL, approved_by TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_expense_requests_user ON expense_requests(user_id)`,
  `CREATE TABLE IF NOT EXISTS early_clockout_requests (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, user_name TEXT NOT NULL, user_role TEXT NOT NULL, request_date TEXT NOT NULL,
    requested_at TEXT NOT NULL, reason TEXT NOT NULL, target_manager TEXT NOT NULL DEFAULT 'any',
    status TEXT NOT NULL DEFAULT 'pending', reviewed_by TEXT, reviewed_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_early_clockout_user_date ON early_clockout_requests(user_id, request_date)`,
  `CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY, sender_id TEXT NOT NULL, sender_name TEXT NOT NULL, sender_role TEXT NOT NULL,
    sender_icon TEXT NOT NULL, timestamp TEXT NOT NULL, text TEXT NOT NULL, is_ai INTEGER NOT NULL DEFAULT 0,
    channel_id TEXT NOT NULL, attachments_json TEXT, post_type TEXT DEFAULT 'standard', approval_status TEXT,
    approved_by TEXT, deliverable_file_json TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_chat_messages_channel ON chat_messages(channel_id, timestamp)`,
  `CREATE TABLE IF NOT EXISTS memos (
    id TEXT PRIMARY KEY, submitter_id TEXT NOT NULL, submitter_name TEXT NOT NULL, submitter_role TEXT NOT NULL,
    submitter_email TEXT NOT NULL, category TEXT NOT NULL, priority TEXT NOT NULL, subject TEXT NOT NULL,
    details TEXT NOT NULL, attachments_json TEXT, status TEXT NOT NULL DEFAULT 'pending', founder_response TEXT,
    created_at TEXT NOT NULL, resolved_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_memos_submitter ON memos(submitter_id)`,
  `CREATE TABLE IF NOT EXISTS kanban_tasks (
    id TEXT PRIMARY KEY, client TEXT NOT NULL, title TEXT NOT NULL, description TEXT NOT NULL, department TEXT NOT NULL,
    assignee TEXT NOT NULL, assignee_id TEXT, priority TEXT NOT NULL, deadline TEXT NOT NULL, status TEXT NOT NULL,
    budget TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_kanban_tasks_assignee ON kanban_tasks(assignee_id)`,
  `CREATE TABLE IF NOT EXISTS vault_assets (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL, type TEXT NOT NULL, url TEXT NOT NULL,
    size TEXT, uploaded_by TEXT NOT NULL, uploaded_at TEXT NOT NULL, tags_json TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS campaigns (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, platform TEXT NOT NULL, daily_spend TEXT NOT NULL, total_spend TEXT NOT NULL,
    roas REAL NOT NULL, conversions INTEGER NOT NULL, ctr TEXT NOT NULL, status TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS team_invites (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, employee_id TEXT NOT NULL, role TEXT NOT NULL,
    designation TEXT NOT NULL, invite_code TEXT UNIQUE NOT NULL, invite_link TEXT NOT NULL, status TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS approval_requests (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, applicant_name TEXT NOT NULL, applicant_email TEXT NOT NULL,
    requested_role TEXT NOT NULL, applicant_icon TEXT NOT NULL, requested_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending', reassigned_role TEXT, notified_founder_email TEXT NOT NULL,
    founder_name TEXT NOT NULL, email_sent_timestamp TEXT NOT NULL, app_sec_verified INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE INDEX IF NOT EXISTS idx_approval_requests_user ON approval_requests(user_id)`,
  `CREATE TABLE IF NOT EXISTS deliverable_files (
    id TEXT PRIMARY KEY, submission_id TEXT, uploader_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    filename TEXT NOT NULL, mime_type TEXT NOT NULL, size_bytes INTEGER NOT NULL, content_base64 TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_deliverable_files_uploader ON deliverable_files(uploader_id)`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY, timestamp TEXT NOT NULL, actor_id TEXT NOT NULL, actor_name TEXT NOT NULL,
    actor_role TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL, entity_label TEXT NOT NULL,
    action TEXT NOT NULL, summary TEXT NOT NULL, changes_json TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_id)`,
  `CREATE TABLE IF NOT EXISTS idempotency_keys (
    key TEXT PRIMARY KEY, user_id TEXT NOT NULL, endpoint TEXT NOT NULL, response_status INTEGER NOT NULL,
    response_body TEXT NOT NULL, created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_idempotency_created ON idempotency_keys(created_at)`,
];

let schemaPromise: Promise<void> | null = null;

function extractDatePortion(ts: unknown, fallbackDate: string): string {
  if (typeof ts === 'string' && /^\d{4}-\d{2}-\d{2}/.test(ts)) {
    return ts.slice(0, 10);
  }
  return fallbackDate;
}

async function backfillFromLegacyCollections(db: D1Database, now: string): Promise<void> {
  const tableCheck = await db
    .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name='erp_collections'`)
    .first<{ name: string }>();

  if (!tableCheck) return;

  const rows = await db
    .prepare(`SELECT collection_key, payload FROM erp_collections`)
    .all<{ collection_key: string; payload: string }>();

  if (!rows.results || rows.results.length === 0) return;

  const byKey = new Map<string, unknown[]>();
  for (const r of rows.results) {
    const parsed = safeJsonParse<unknown>(r.payload, []);
    if (Array.isArray(parsed)) {
      byKey.set(r.collection_key, parsed);
    }
  }

  const stmts: D1PreparedStatement[] = [];
  const today = utcTodayDate();

  // Backfill non-legacy users
  const legacyUsers = (byKey.get('users') ?? []) as Array<Record<string, unknown>>;
  const seedPwdMap = new Map(CANONICAL_SEED_USERS.map((u) => [u.id, u.defaultPassword]));
  const nameToId = new Map<string, string>();
  for (const u of CANONICAL_SEED_USERS) {
    nameToId.set(u.name.toLowerCase(), u.id);
  }

  for (const u of legacyUsers) {
    const id = String(u.id || '').trim();
    const email = String(u.email || '').trim().toLowerCase();
    if (!id || !email) continue;
    if (LEGACY_USER_IDS.has(id) || LEGACY_USER_EMAILS.has(email)) continue;

    const empId = String(u.employeeId || id).trim();
    const rawPass =
      (typeof u.password === 'string' && u.password.trim()) ||
      seedPwdMap.get(id) ||
      `astrivix@${empId.toLowerCase()}`;
    const pwdHash = await hashPassword(rawPass);
    const name = String(u.name || empId);
    nameToId.set(name.toLowerCase(), id);

    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO users (
             id, employee_id, name, email, custom_email, phone, role, designation, department,
             avatar_icon, status, joined_at, is_verified, is_co_founder, supervisor_id,
             password_hash, clocked_in, clock_in_time, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20)`
        )
        .bind(
          id,
          empId,
          name,
          email,
          typeof u.customEmail === 'string' ? u.customEmail.toLowerCase() : email,
          typeof u.phone === 'string' ? u.phone : null,
          String(u.role || 'intern'),
          String(u.designation || 'Team Member'),
          String(u.department || 'Marketing'),
          String(u.avatarIcon || 'marketing'),
          String(u.status || 'approved'),
          String(u.joinedAt || today),
          u.isVerified === false ? 0 : 1,
          u.isCoFounder === true || u.role === 'founder' ? 1 : 0,
          typeof u.supervisorId === 'string' ? u.supervisorId : null,
          pwdHash,
          u.clockedIn === true ? 1 : 0,
          typeof u.clockInTime === 'string' ? u.clockInTime : null,
          now,
          now
        )
    );
  }

  // Customers
  for (const c of (byKey.get('customers') ?? []) as Array<Record<string, unknown>>) {
    if (!c.id) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO customers (
             id, name, contact_person, role, company, initials, open_pipeline, work_scope,
             last_contact, tier, score, email, phone, starred, joined_month, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17)`
        )
        .bind(
          String(c.id),
          String(c.name || ''),
          String(c.contactPerson || ''),
          String(c.role || ''),
          String(c.company || c.name || ''),
          String(c.initials || 'AX'),
          String(c.openPipeline || '₹0'),
          String(c.workScope || ''),
          String(c.lastContact || ''),
          String(c.tier || 'SMB'),
          Number(c.score ?? 80),
          String(c.email || ''),
          String(c.phone || ''),
          c.starred ? 1 : 0,
          String(c.joinedMonth || 'Current'),
          now,
          now
        )
    );
  }

  // Leads
  for (const l of (byKey.get('leads') ?? []) as Array<Record<string, unknown>>) {
    if (!l.id) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO leads (
             id, company_name, signal_source, detected_friction, decision_maker, contact_email, contact_phone,
             estimated_budget, seat12_skeptic_verdict, outbound_circle, outbound_status, last_activity,
             entered_by, crm_stage, deal_readiness_score, qualification_notes, recommended_action, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19)`
        )
        .bind(
          String(l.id),
          String(l.companyName || ''),
          String(l.signalSource || 'Direct'),
          String(l.detectedFriction || ''),
          String(l.decisionMaker || ''),
          typeof l.contactEmail === 'string' ? l.contactEmail : null,
          typeof l.contactPhone === 'string' ? l.contactPhone : null,
          String(l.estimatedBudget || '₹0'),
          typeof l.seat12SkepticVerdict === 'string' ? l.seat12SkepticVerdict : null,
          typeof l.outboundCircle === 'string' ? l.outboundCircle : null,
          String(l.outboundStatus || 'Drafted'),
          String(l.lastActivity || ''),
          typeof l.enteredBy === 'string' ? l.enteredBy : null,
          typeof l.crmStage === 'string' ? l.crmStage : 'prospect',
          typeof l.dealReadinessScore === 'number' ? l.dealReadinessScore : null,
          typeof l.qualificationNotes === 'string' ? l.qualificationNotes : null,
          typeof l.recommendedAction === 'string' ? l.recommendedAction : null,
          now,
          now
        )
    );
  }

  // Invoices
  for (const inv of (byKey.get('invoices') ?? []) as Array<Record<string, unknown>>) {
    if (!inv.id) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO invoices (
             id, num, due, status, amount, paid_amount, company, client, role, items_json, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)`
        )
        .bind(
          String(inv.id),
          String(inv.num || ''),
          String(inv.due || ''),
          String(inv.status || 'Draft'),
          String(inv.amount || '₹0'),
          typeof inv.paidAmount === 'string' ? inv.paidAmount : '₹0',
          String(inv.company || ''),
          String(inv.client || ''),
          String(inv.role || ''),
          JSON.stringify(Array.isArray(inv.items) ? inv.items : []),
          now,
          now
        )
    );
  }

  // Objectives
  for (const o of (byKey.get('objectives') ?? []) as Array<Record<string, unknown>>) {
    if (!o.id || LEGACY_USER_IDS.has(String(o.assigneeId || ''))) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO objectives (
             id, title, description, assignee_id, assignee_name, supervisor_id, supervisor_name,
             due_date, status, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`
        )
        .bind(
          String(o.id),
          String(o.title || ''),
          String(o.description || ''),
          String(o.assigneeId || ''),
          String(o.assigneeName || ''),
          String(o.supervisorId || 'user-akshay'),
          String(o.supervisorName || 'Akshay Kamal'),
          String(o.dueDate || today),
          String(o.status || 'assigned'),
          String(o.createdAt || now),
          now
        )
    );
  }

  // Submissions
  for (const s of (byKey.get('submissions') ?? []) as Array<Record<string, unknown>>) {
    if (!s.id || LEGACY_USER_IDS.has(String(s.submitterId || ''))) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO submissions (
             id, objective_id, submitter_id, submitter_name, submitter_role, supervisor_id, title,
             deliverable_url, notes, status, review_note, reviewed_by, submitted_at, reviewed_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)`
        )
        .bind(
          String(s.id),
          typeof s.objectiveId === 'string' ? s.objectiveId : null,
          String(s.submitterId || ''),
          String(s.submitterName || ''),
          String(s.submitterRole || 'intern'),
          String(s.supervisorId || 'user-akshay'),
          String(s.title || ''),
          typeof s.deliverableUrl === 'string' ? s.deliverableUrl : null,
          String(s.notes || ''),
          String(s.status || 'pending'),
          typeof s.reviewNote === 'string' ? s.reviewNote : null,
          typeof s.reviewedBy === 'string' ? s.reviewedBy : null,
          String(s.submittedAt || now),
          typeof s.reviewedAt === 'string' ? s.reviewedAt : null
        )
    );
  }

  // Daily drops
  for (const d of (byKey.get('dailyDrops') ?? []) as Array<Record<string, unknown>>) {
    if (!d.id || LEGACY_USER_IDS.has(String(d.userId || ''))) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO daily_reports (
             id, user_id, user_name, role, department, report_date, timestamp, wins, blockers, plan_tomorrow,
             metrics, attachments_json, media_attachments_json, tags_json, lead_count, working_hours,
             review_status, reviewed_by, review_note, reviewed_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20)`
        )
        .bind(
          String(d.id),
          String(d.userId || ''),
          String(d.userName || ''),
          String(d.role || 'intern'),
          String(d.department || 'Marketing'),
          extractDatePortion(d.timestamp, '2026-12-16'),
          String(d.timestamp || now),
          String(d.wins || ''),
          String(d.blockers || ''),
          String(d.planTomorrow || ''),
          typeof d.metrics === 'string' ? d.metrics : null,
          Array.isArray(d.attachments) ? JSON.stringify(d.attachments) : null,
          Array.isArray(d.mediaAttachments) ? JSON.stringify(d.mediaAttachments) : null,
          JSON.stringify(Array.isArray(d.tags) ? d.tags : []),
          typeof d.leadCount === 'number' ? d.leadCount : 0,
          typeof d.workingHours === 'string' ? d.workingHours : null,
          typeof d.reviewStatus === 'string' ? d.reviewStatus : 'submitted',
          typeof d.reviewedBy === 'string' ? d.reviewedBy : null,
          typeof d.reviewNote === 'string' ? d.reviewNote : null,
          typeof d.reviewedAt === 'string' ? d.reviewedAt : null
        )
    );
  }

  // Leave requests
  for (const lr of (byKey.get('leaveRequests') ?? []) as Array<Record<string, unknown>>) {
    if (!lr.id || LEGACY_USER_IDS.has(String(lr.userId || ''))) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO leave_requests (
             id, user_id, user_name, role, leave_type, start_date, end_date, reason, status, requested_at, approved_by
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`
        )
        .bind(
          String(lr.id),
          String(lr.userId || ''),
          String(lr.userName || ''),
          String(lr.role || 'intern'),
          String(lr.leaveType || 'pto'),
          String(lr.startDate || today),
          String(lr.endDate || today),
          String(lr.reason || ''),
          String(lr.status || 'pending'),
          String(lr.requestedAt || now),
          typeof lr.approvedBy === 'string' ? lr.approvedBy : null
        )
    );
  }

  // Expense requests
  for (const er of (byKey.get('expenseRequests') ?? []) as Array<Record<string, unknown>>) {
    if (!er.id || LEGACY_USER_IDS.has(String(er.userId || ''))) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO expense_requests (
             id, user_id, user_name, role, category, amount, date, description, status, requested_at, approved_by
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`
        )
        .bind(
          String(er.id),
          String(er.userId || ''),
          String(er.userName || ''),
          String(er.role || 'intern'),
          String(er.category || 'other'),
          String(er.amount || '₹0'),
          String(er.date || today),
          String(er.description || ''),
          String(er.status || 'pending'),
          String(er.requestedAt || now),
          typeof er.approvedBy === 'string' ? er.approvedBy : null
        )
    );
  }

  // Early clockout requests
  for (const ec of (byKey.get('earlyClockOutRequests') ?? []) as Array<Record<string, unknown>>) {
    if (!ec.id || LEGACY_USER_IDS.has(String(ec.userId || ''))) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO early_clockout_requests (
             id, user_id, user_name, user_role, request_date, requested_at, reason, target_manager, status, reviewed_by, reviewed_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`
        )
        .bind(
          String(ec.id),
          String(ec.userId || ''),
          String(ec.userName || ''),
          String(ec.userRole || 'intern'),
          extractDatePortion(ec.requestedAt, '2026-12-16'),
          String(ec.requestedAt || now),
          String(ec.reason || ''),
          String(ec.targetManager || 'any'),
          String(ec.status || 'pending'),
          typeof ec.reviewedBy === 'string' ? ec.reviewedBy : null,
          typeof ec.reviewedAt === 'string' ? ec.reviewedAt : null
        )
    );
  }

  // Attendance records
  for (const ar of (byKey.get('attendanceRecords') ?? []) as Array<Record<string, unknown>>) {
    if (!ar.id || LEGACY_USER_IDS.has(String(ar.userId || ''))) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO attendance_records (
             id, user_id, user_name, role, attendance_date, clock_in, clock_out, status,
             work_session_minutes, late_entry, early_exit, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)`
        )
        .bind(
          String(ar.id),
          String(ar.userId || ''),
          String(ar.userName || ''),
          String(ar.role || 'intern'),
          String(ar.date || today),
          String(ar.clockIn || now),
          typeof ar.clockOut === 'string' ? ar.clockOut : null,
          String(ar.status || 'clocked_out'),
          typeof ar.workSessionMinutes === 'number' ? ar.workSessionMinutes : 0,
          ar.lateEntry ? 1 : 0,
          ar.earlyExit ? 1 : 0,
          now,
          now
        )
    );
  }

  // Chat messages
  for (const m of (byKey.get('chatMessages') ?? []) as Array<Record<string, unknown>>) {
    if (!m.id || LEGACY_USER_IDS.has(String(m.senderId || ''))) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO chat_messages (
             id, sender_id, sender_name, sender_role, sender_icon, timestamp, text, is_ai,
             channel_id, attachments_json, post_type, approval_status, approved_by, deliverable_file_json
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)`
        )
        .bind(
          String(m.id),
          String(m.senderId || ''),
          String(m.senderName || ''),
          String(m.senderRole || 'intern'),
          String(m.senderIcon || 'marketing'),
          String(m.timestamp || now),
          String(m.text || ''),
          m.isAi ? 1 : 0,
          String(m.channelId || 'general-strategy'),
          Array.isArray(m.attachments) ? JSON.stringify(m.attachments) : null,
          typeof m.postType === 'string' ? m.postType : 'standard',
          typeof m.approvalStatus === 'string' ? m.approvalStatus : null,
          typeof m.approvedBy === 'string' ? m.approvedBy : null,
          m.deliverableFile ? JSON.stringify(m.deliverableFile) : null
        )
    );
  }

  // Memos
  for (const m of (byKey.get('memos') ?? []) as Array<Record<string, unknown>>) {
    if (!m.id || LEGACY_USER_IDS.has(String(m.submitterId || ''))) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO memos (
             id, submitter_id, submitter_name, submitter_role, submitter_email, category, priority,
             subject, details, attachments_json, status, founder_response, created_at, resolved_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)`
        )
        .bind(
          String(m.id),
          String(m.submitterId || ''),
          String(m.submitterName || ''),
          String(m.submitterRole || 'intern'),
          String(m.submitterEmail || ''),
          String(m.category || 'strategic_decision'),
          String(m.priority || 'medium'),
          String(m.subject || ''),
          String(m.details || ''),
          Array.isArray(m.attachments) ? JSON.stringify(m.attachments) : null,
          String(m.status || 'pending'),
          typeof m.founderResponse === 'string' ? m.founderResponse : null,
          String(m.createdAt || now),
          typeof m.resolvedAt === 'string' ? m.resolvedAt : null
        )
    );
  }

  // Kanban tasks
  for (const t of (byKey.get('kanbanTasks') ?? []) as Array<Record<string, unknown>>) {
    if (!t.id) continue;
    const assigneeName = String(t.assignee || '');
    const resolvedAssigneeId =
      typeof t.assigneeId === 'string'
        ? t.assigneeId
        : nameToId.get(assigneeName.toLowerCase()) || null;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO kanban_tasks (
             id, client, title, description, department, assignee, assignee_id,
             priority, deadline, status, budget, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)`
        )
        .bind(
          String(t.id),
          String(t.client || ''),
          String(t.title || ''),
          String(t.description || ''),
          String(t.department || 'Marketing'),
          assigneeName,
          resolvedAssigneeId,
          String(t.priority || 'medium'),
          String(t.deadline || ''),
          String(t.status || 'backlog'),
          typeof t.budget === 'string' ? t.budget : null,
          now,
          now
        )
    );
  }

  // Vault assets
  for (const v of (byKey.get('vaultAssets') ?? []) as Array<Record<string, unknown>>) {
    if (!v.id) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO vault_assets (
             id, title, category, type, url, size, uploaded_by, uploaded_at, tags_json
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`
        )
        .bind(
          String(v.id),
          String(v.title || ''),
          String(v.category || 'Branding'),
          String(v.type || 'Document'),
          String(v.url || ''),
          typeof v.size === 'string' ? v.size : null,
          String(v.uploadedBy || 'Romy Roy'),
          String(v.uploadedAt || today),
          JSON.stringify(Array.isArray(v.tags) ? v.tags : [])
        )
    );
  }

  // Campaigns
  for (const camp of (byKey.get('campaigns') ?? []) as Array<Record<string, unknown>>) {
    if (!camp.id) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO campaigns (
             id, name, platform, daily_spend, total_spend, roas, conversions, ctr, status
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`
        )
        .bind(
          String(camp.id),
          String(camp.name || ''),
          String(camp.platform || 'Meta'),
          String(camp.dailySpend || '₹0'),
          String(camp.totalSpend || '₹0'),
          Number(camp.roas ?? 0),
          Number(camp.conversions ?? 0),
          String(camp.ctr || '0%'),
          String(camp.status || 'active')
        )
    );
  }

  // Invites
  for (const inv of (byKey.get('invites') ?? []) as Array<Record<string, unknown>>) {
    if (!inv.id || LEGACY_USER_EMAILS.has(String(inv.email || '').toLowerCase())) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO team_invites (
             id, name, email, employee_id, role, designation, invite_code, invite_link, status, created_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
        )
        .bind(
          String(inv.id),
          String(inv.name || ''),
          String(inv.email || '').toLowerCase(),
          String(inv.employeeId || ''),
          String(inv.role || 'intern'),
          String(inv.designation || ''),
          String(inv.inviteCode || `AX-${inv.id}`),
          String(inv.inviteLink || ''),
          String(inv.status || 'pending'),
          String(inv.createdAt || today)
        )
    );
  }

  // Approval requests
  for (const ar of (byKey.get('approvalRequests') ?? []) as Array<Record<string, unknown>>) {
    if (!ar.id || LEGACY_USER_IDS.has(String(ar.userId || ''))) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO approval_requests (
             id, user_id, applicant_name, applicant_email, requested_role, applicant_icon,
             requested_at, status, reassigned_role, notified_founder_email, founder_name,
             email_sent_timestamp, app_sec_verified
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)`
        )
        .bind(
          String(ar.id),
          String(ar.userId || ''),
          String(ar.applicantName || ''),
          String(ar.applicantEmail || '').toLowerCase(),
          String(ar.requestedRole || 'intern'),
          String(ar.applicantIcon || 'marketing'),
          String(ar.requestedAt || now),
          String(ar.status || 'pending'),
          typeof ar.reassignedRole === 'string' ? ar.reassignedRole : null,
          String(ar.notifiedFounderEmail || 'romy.ops@astrivix.in'),
          String(ar.founderName || 'Romy Roy & Akshay Kamal'),
          String(ar.emailSentTimestamp || now),
          ar.appSecVerified === false ? 0 : 1
        )
    );
  }

  // Audit logs
  for (const al of (byKey.get('auditLogs') ?? []) as Array<Record<string, unknown>>) {
    if (!al.id || LEGACY_USER_IDS.has(String(al.actorId || ''))) continue;
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO audit_logs (
             id, timestamp, actor_id, actor_name, actor_role, entity_type, entity_id,
             entity_label, action, summary, changes_json
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`
        )
        .bind(
          String(al.id),
          String(al.timestamp || now),
          String(al.actorId || ''),
          String(al.actorName || ''),
          String(al.actorRole || 'founder'),
          String(al.entityType || 'member'),
          String(al.entityId || ''),
          String(al.entityLabel || ''),
          String(al.action || 'updated'),
          String(al.summary || ''),
          Array.isArray(al.changes) ? JSON.stringify(al.changes) : null
        )
    );
  }

  if (stmts.length > 0) {
    // Batch in chunks of 40 to stay comfortably under D1 statement limits
    for (let i = 0; i < stmts.length; i += 40) {
      await db.batch(stmts.slice(i, i + 40));
    }
  }
}

async function seedCanonicalDefaults(db: D1Database, now: string): Promise<void> {
  const stmts: D1PreparedStatement[] = [];
  const nameToId = new Map<string, string>();

  for (const u of CANONICAL_SEED_USERS) {
    nameToId.set(u.name.toLowerCase(), u.id);
    const pwdHash = await hashPassword(u.defaultPassword);
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO users (
             id, employee_id, name, email, custom_email, phone, role, designation, department,
             avatar_icon, status, joined_at, is_verified, is_co_founder, supervisor_id,
             password_hash, clocked_in, clock_in_time, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20)`
        )
        .bind(
          u.id,
          u.employeeId,
          u.name,
          u.email,
          u.customEmail,
          u.phone ?? null,
          u.role,
          u.designation,
          u.department,
          u.avatarIcon,
          u.status,
          u.joinedAt,
          u.isVerified ? 1 : 0,
          u.isCoFounder ? 1 : 0,
          u.supervisorId ?? null,
          pwdHash,
          u.clockedIn ? 1 : 0,
          u.clockInTime ?? null,
          now,
          now
        )
    );
  }

  for (const inv of INITIAL_TEAM_INVITES) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO team_invites (
             id, name, email, employee_id, role, designation, invite_code, invite_link, status, created_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
        )
        .bind(
          inv.id,
          inv.name,
          inv.email,
          inv.employeeId,
          inv.role,
          inv.designation,
          inv.inviteCode,
          inv.inviteLink,
          inv.status,
          inv.createdAt
        )
    );
  }

  for (const c of INITIAL_CUSTOMERS) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO customers (
             id, name, contact_person, role, company, initials, open_pipeline, work_scope,
             last_contact, tier, score, email, phone, starred, joined_month, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17)`
        )
        .bind(
          c.id,
          c.name,
          c.contactPerson,
          c.role,
          c.company,
          c.initials,
          c.openPipeline,
          c.workScope,
          c.lastContact,
          c.tier,
          c.score,
          c.email,
          c.phone,
          c.starred ? 1 : 0,
          c.joinedMonth,
          now,
          now
        )
    );
  }

  for (const l of INITIAL_CLIENT_HUNTER_LEADS) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO leads (
             id, company_name, signal_source, detected_friction, decision_maker, contact_email, contact_phone,
             estimated_budget, seat12_skeptic_verdict, outbound_circle, outbound_status, last_activity,
             entered_by, crm_stage, deal_readiness_score, qualification_notes, recommended_action, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19)`
        )
        .bind(
          l.id,
          l.companyName,
          l.signalSource,
          l.detectedFriction,
          l.decisionMaker,
          l.contactEmail ?? null,
          l.contactPhone ?? null,
          l.estimatedBudget,
          l.seat12SkepticVerdict ?? null,
          l.outboundCircle ?? null,
          l.outboundStatus,
          l.lastActivity,
          l.enteredBy ?? 'Akshay Kamal',
          l.crmStage ?? 'prospect',
          l.dealReadinessScore ?? null,
          l.qualificationNotes ?? null,
          l.recommendedAction ?? null,
          now,
          now
        )
    );
  }

  for (const inv of INITIAL_INVOICES) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO invoices (
             id, num, due, status, amount, paid_amount, company, client, role, items_json, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)`
        )
        .bind(
          inv.id,
          inv.num,
          inv.due,
          inv.status,
          inv.amount,
          inv.paidAmount ?? '₹0',
          inv.company,
          inv.client,
          inv.role,
          JSON.stringify(inv.items),
          now,
          now
        )
    );
  }

  for (const o of INITIAL_OBJECTIVES) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO objectives (
             id, title, description, assignee_id, assignee_name, supervisor_id, supervisor_name,
             due_date, status, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`
        )
        .bind(
          o.id,
          o.title,
          o.description,
          o.assigneeId,
          o.assigneeName,
          o.supervisorId,
          o.supervisorName,
          o.dueDate,
          o.status,
          o.createdAt,
          now
        )
    );
  }

  for (const s of INITIAL_SUBMISSIONS) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO submissions (
             id, objective_id, submitter_id, submitter_name, submitter_role, supervisor_id, title,
             deliverable_url, notes, status, review_note, reviewed_by, submitted_at, reviewed_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)`
        )
        .bind(
          s.id,
          s.objectiveId ?? null,
          s.submitterId,
          s.submitterName,
          s.submitterRole,
          s.supervisorId,
          s.title,
          s.deliverableUrl ?? null,
          s.notes,
          s.status,
          s.reviewNote ?? null,
          s.reviewedBy ?? null,
          s.submittedAt,
          s.reviewedAt ?? null
        )
    );
  }

  for (const d of INITIAL_DAILY_DROPS) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO daily_reports (
             id, user_id, user_name, role, department, report_date, timestamp, wins, blockers, plan_tomorrow,
             metrics, attachments_json, media_attachments_json, tags_json, lead_count, working_hours,
             review_status, reviewed_by, review_note, reviewed_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20)`
        )
        .bind(
          d.id,
          d.userId,
          d.userName,
          d.role,
          d.department,
          extractDatePortion(d.timestamp, '2026-12-16'),
          d.timestamp,
          d.wins,
          d.blockers,
          d.planTomorrow,
          d.metrics ?? null,
          d.attachments ? JSON.stringify(d.attachments) : null,
          d.mediaAttachments ? JSON.stringify(d.mediaAttachments) : null,
          JSON.stringify(d.tags),
          d.leadCount ?? 0,
          d.workingHours ?? null,
          d.reviewStatus ?? 'submitted',
          d.reviewedBy ?? null,
          d.reviewNote ?? null,
          d.reviewedAt ?? null
        )
    );
  }

  for (const m of INITIAL_CHAT_MESSAGES) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO chat_messages (
             id, sender_id, sender_name, sender_role, sender_icon, timestamp, text, is_ai,
             channel_id, attachments_json, post_type, approval_status, approved_by, deliverable_file_json
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)`
        )
        .bind(
          m.id,
          m.senderId,
          m.senderName,
          m.senderRole,
          m.senderIcon,
          m.timestamp,
          m.text,
          m.isAi ? 1 : 0,
          m.channelId,
          m.attachments ? JSON.stringify(m.attachments) : null,
          m.postType ?? 'standard',
          m.approvalStatus ?? null,
          m.approvedBy ?? null,
          m.deliverableFile ? JSON.stringify(m.deliverableFile) : null
        )
    );
  }

  for (const memo of INITIAL_MEMOS) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO memos (
             id, submitter_id, submitter_name, submitter_role, submitter_email, category, priority,
             subject, details, attachments_json, status, founder_response, created_at, resolved_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)`
        )
        .bind(
          memo.id,
          memo.submitterId,
          memo.submitterName,
          memo.submitterRole,
          memo.submitterEmail,
          memo.category,
          memo.priority,
          memo.subject,
          memo.details,
          memo.attachments ? JSON.stringify(memo.attachments) : null,
          memo.status,
          memo.founderResponse ?? null,
          memo.createdAt,
          memo.resolvedAt ?? null
        )
    );
  }

  for (const task of INITIAL_KANBAN_TASKS) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO kanban_tasks (
             id, client, title, description, department, assignee, assignee_id,
             priority, deadline, status, budget, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)`
        )
        .bind(
          task.id,
          task.client,
          task.title,
          task.description,
          task.department,
          task.assignee,
          nameToId.get(task.assignee.toLowerCase()) ?? null,
          task.priority,
          task.deadline,
          task.status,
          task.budget ?? null,
          now,
          now
        )
    );
  }

  for (const asset of INITIAL_VAULT_ASSETS) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO vault_assets (
             id, title, category, type, url, size, uploaded_by, uploaded_at, tags_json
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`
        )
        .bind(
          asset.id,
          asset.title,
          asset.category,
          asset.type,
          asset.url,
          asset.size ?? null,
          asset.uploadedBy,
          asset.uploadedAt,
          JSON.stringify(asset.tags)
        )
    );
  }

  for (const camp of INITIAL_CAMPAIGNS) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO campaigns (
             id, name, platform, daily_spend, total_spend, roas, conversions, ctr, status
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`
        )
        .bind(
          camp.id,
          camp.name,
          camp.platform,
          camp.dailySpend,
          camp.totalSpend,
          camp.roas,
          camp.conversions,
          camp.ctr,
          camp.status
        )
    );
  }

  for (let i = 0; i < stmts.length; i += 40) {
    await db.batch(stmts.slice(i, i + 40));
  }
}

export async function ensureSchemaAndSeed(db: D1Database): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const schemaStmts = SCHEMA_SQL.map((sql) => db.prepare(sql));
      await db.batch(schemaStmts);

      const countRow = await db
        .prepare(`SELECT COUNT(*) AS cnt FROM users`)
        .first<{ cnt: number }>();

      if (Number(countRow?.cnt ?? 0) === 0) {
        const now = utcNowIso();
        await backfillFromLegacyCollections(db, now);
        await seedCanonicalDefaults(db, now);
      }
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}

export function resetSchemaSeedGuardForTest(): void {
  schemaPromise = null;
}
