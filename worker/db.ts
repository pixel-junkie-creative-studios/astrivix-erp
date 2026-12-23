import type {
  AdCampaign,
  ApprovalRequest,
  AttendanceRecord,
  AuditActionType,
  AuditEntityType,
  AuditFieldChange,
  AuditLogEntry,
  ChatMessage,
  ClientHunterLead,
  CustomerRecord,
  DailyDropReport,
  DirectMemo,
  EarlyClockOutRequest,
  ExpenseRequest,
  InvoiceLineItem,
  InvoiceRecord,
  KanbanTask,
  LeaveRequest,
  Role,
  StaffDirectoryEntry,
  TeamInvite,
  TeamObjective,
  UserProfile,
  VaultAsset,
  WorkSubmission,
} from '../src/types';
import type { D1Database, D1PreparedStatement, UserRow } from './types';
import { jsonResponse } from './security';

export function utcNowIso(): string {
  return new Date().toISOString();
}

export function utcTodayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function normalizeClientKey(val?: string | null): string {
  return (val || '').trim().toLowerCase();
}

export function parseCurrencyNumber(val?: string | null): number {
  if (!val) return 0;
  const n = Number(val.replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export function formatCurrencyInr(num: number): string {
  return `₹${Math.max(0, Math.round(num)).toLocaleString('en-IN')}`;
}

export function resolveInvoiceAmounts(
  amountStr: string,
  paidStr: string | undefined,
  requestedStatus: InvoiceRecord['status']
): { amount: string; paidAmount: string; status: InvoiceRecord['status'] } {
  const totalNum = parseCurrencyNumber(amountStr);
  let paidNum = parseCurrencyNumber(paidStr);

  if (requestedStatus === 'Paid' && totalNum > 0) {
    paidNum = totalNum;
  } else if (paidNum > totalNum && totalNum > 0) {
    paidNum = totalNum;
  }

  let finalStatus: InvoiceRecord['status'] = requestedStatus;
  if (totalNum > 0 && paidNum >= totalNum) {
    finalStatus = 'Paid';
    paidNum = totalNum;
  } else if (paidNum > 0 && paidNum < totalNum) {
    finalStatus = 'Partial';
  } else if (requestedStatus === 'Paid' && totalNum === 0) {
    finalStatus = 'Paid';
  }

  return {
    amount: totalNum > 0 ? formatCurrencyInr(totalNum) : amountStr,
    paidAmount: formatCurrencyInr(paidNum),
    status: finalStatus,
  };
}

export function rowToUserProfile(row: UserRow): UserProfile {
  return {
    id: row.id,
    employeeId: row.employee_id,
    name: row.name,
    email: row.email,
    ...(row.custom_email ? { customEmail: row.custom_email } : {}),
    ...(row.phone ? { phone: row.phone } : {}),
    role: row.role,
    designation: row.designation,
    avatarIcon: row.avatar_icon,
    status: row.status,
    joinedAt: row.joined_at,
    clockedIn: row.clocked_in === 1,
    ...(row.clock_in_time ? { clockInTime: row.clock_in_time } : {}),
    department: row.department,
    isVerified: row.is_verified === 1,
    isCoFounder: row.is_co_founder === 1,
    ...(row.supervisor_id ? { supervisorId: row.supervisor_id } : {}),
  };
}

export function rowToStaffDirectoryEntry(row: UserRow): StaffDirectoryEntry {
  return {
    id: row.id,
    employeeId: row.employee_id,
    name: row.name,
    role: row.role,
    designation: row.designation,
    department: row.department,
    avatarIcon: row.avatar_icon,
    ...(row.supervisor_id ? { supervisorId: row.supervisor_id } : {}),
    clockedIn: row.clocked_in === 1,
  };
}

export function rowToCustomer(r: Record<string, unknown>): CustomerRecord {
  return {
    id: String(r.id),
    name: String(r.name),
    contactPerson: String(r.contact_person),
    role: String(r.role),
    company: String(r.company),
    initials: String(r.initials),
    openPipeline: String(r.open_pipeline),
    workScope: String(r.work_scope),
    lastContact: String(r.last_contact),
    tier: r.tier as CustomerRecord['tier'],
    score: Number(r.score ?? 80),
    email: String(r.email),
    phone: String(r.phone),
    starred: Number(r.starred ?? 0) === 1,
    joinedMonth: String(r.joined_month),
  };
}

export function rowToLead(r: Record<string, unknown>): ClientHunterLead {
  return {
    id: String(r.id),
    companyName: String(r.company_name),
    signalSource: String(r.signal_source),
    detectedFriction: String(r.detected_friction),
    decisionMaker: String(r.decision_maker),
    ...(r.contact_email ? { contactEmail: String(r.contact_email) } : {}),
    ...(r.contact_phone ? { contactPhone: String(r.contact_phone) } : {}),
    estimatedBudget: String(r.estimated_budget),
    ...(r.seat12_skeptic_verdict
      ? { seat12SkepticVerdict: r.seat12_skeptic_verdict as ClientHunterLead['seat12SkepticVerdict'] }
      : {}),
    ...(r.outbound_circle ? { outboundCircle: String(r.outbound_circle) } : {}),
    outboundStatus: r.outbound_status as ClientHunterLead['outboundStatus'],
    lastActivity: String(r.last_activity),
    ...(r.entered_by ? { enteredBy: String(r.entered_by) } : {}),
    ...(r.crm_stage ? { crmStage: r.crm_stage as ClientHunterLead['crmStage'] } : {}),
    ...(r.deal_readiness_score !== null && r.deal_readiness_score !== undefined
      ? { dealReadinessScore: Number(r.deal_readiness_score) }
      : {}),
    ...(r.qualification_notes ? { qualificationNotes: String(r.qualification_notes) } : {}),
    ...(r.recommended_action ? { recommendedAction: String(r.recommended_action) } : {}),
  };
}

export function rowToInvoice(r: Record<string, unknown>): InvoiceRecord {
  return {
    id: String(r.id),
    num: String(r.num),
    due: String(r.due),
    status: r.status as InvoiceRecord['status'],
    amount: String(r.amount),
    ...(r.paid_amount ? { paidAmount: String(r.paid_amount) } : {}),
    company: String(r.company),
    client: String(r.client),
    role: String(r.role),
    items: safeJsonParse<InvoiceLineItem[]>(r.items_json as string | undefined, []),
  };
}

export function rowToObjective(r: Record<string, unknown>): TeamObjective {
  return {
    id: String(r.id),
    title: String(r.title),
    description: String(r.description),
    assigneeId: String(r.assignee_id),
    assigneeName: String(r.assignee_name),
    supervisorId: String(r.supervisor_id),
    supervisorName: String(r.supervisor_name),
    dueDate: String(r.due_date),
    status: r.status as TeamObjective['status'],
    createdAt: String(r.created_at),
  };
}

export function rowToSubmission(r: Record<string, unknown>): WorkSubmission {
  return {
    id: String(r.id),
    ...(r.objective_id ? { objectiveId: String(r.objective_id) } : {}),
    submitterId: String(r.submitter_id),
    submitterName: String(r.submitter_name),
    submitterRole: r.submitter_role as Role,
    supervisorId: String(r.supervisor_id),
    title: String(r.title),
    ...(r.deliverable_url ? { deliverableUrl: String(r.deliverable_url) } : {}),
    notes: String(r.notes),
    status: r.status as WorkSubmission['status'],
    ...(r.review_note ? { reviewNote: String(r.review_note) } : {}),
    ...(r.reviewed_by ? { reviewedBy: String(r.reviewed_by) } : {}),
    submittedAt: String(r.submitted_at),
    ...(r.reviewed_at ? { reviewedAt: String(r.reviewed_at) } : {}),
  };
}

export function rowToDailyDrop(r: Record<string, unknown>): DailyDropReport {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    userName: String(r.user_name),
    role: r.role as Role,
    department: String(r.department),
    timestamp: String(r.timestamp),
    wins: String(r.wins),
    blockers: String(r.blockers),
    planTomorrow: String(r.plan_tomorrow),
    ...(r.metrics ? { metrics: String(r.metrics) } : {}),
    ...(r.attachments_json
      ? { attachments: safeJsonParse<string[]>(String(r.attachments_json), []) }
      : {}),
    ...(r.media_attachments_json
      ? {
          mediaAttachments: safeJsonParse<
            { name: string; url: string; type: string; size?: string }[]
          >(String(r.media_attachments_json), []),
        }
      : {}),
    tags: safeJsonParse<string[]>(r.tags_json as string | undefined, []),
    ...(r.lead_count !== null && r.lead_count !== undefined
      ? { leadCount: Number(r.lead_count) }
      : {}),
    ...(r.working_hours ? { workingHours: String(r.working_hours) } : {}),
    ...(r.review_status
      ? { reviewStatus: r.review_status as DailyDropReport['reviewStatus'] }
      : {}),
    ...(r.reviewed_by ? { reviewedBy: String(r.reviewed_by) } : {}),
    ...(r.review_note ? { reviewNote: String(r.review_note) } : {}),
    ...(r.reviewed_at ? { reviewedAt: String(r.reviewed_at) } : {}),
  };
}

export function rowToAttendance(r: Record<string, unknown>): AttendanceRecord {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    userName: String(r.user_name),
    role: r.role as Role,
    date: String(r.attendance_date),
    clockIn: String(r.clock_in),
    ...(r.clock_out ? { clockOut: String(r.clock_out) } : {}),
    status: r.status as AttendanceRecord['status'],
    ...(r.work_session_minutes !== null && r.work_session_minutes !== undefined
      ? { workSessionMinutes: Number(r.work_session_minutes) }
      : {}),
    lateEntry: Number(r.late_entry ?? 0) === 1,
    earlyExit: Number(r.early_exit ?? 0) === 1,
  };
}

export function rowToLeave(r: Record<string, unknown>): LeaveRequest {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    userName: String(r.user_name),
    role: r.role as Role,
    leaveType: r.leave_type as LeaveRequest['leaveType'],
    startDate: String(r.start_date),
    endDate: String(r.end_date),
    reason: String(r.reason),
    status: r.status as LeaveRequest['status'],
    requestedAt: String(r.requested_at),
    ...(r.approved_by ? { approvedBy: String(r.approved_by) } : {}),
  };
}

export function rowToExpense(r: Record<string, unknown>): ExpenseRequest {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    userName: String(r.user_name),
    role: r.role as Role,
    category: r.category as ExpenseRequest['category'],
    amount: String(r.amount),
    date: String(r.date),
    description: String(r.description),
    status: r.status as ExpenseRequest['status'],
    requestedAt: String(r.requested_at),
    ...(r.approved_by ? { approvedBy: String(r.approved_by) } : {}),
  };
}

export function rowToEarlyClockOut(r: Record<string, unknown>): EarlyClockOutRequest {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    userName: String(r.user_name),
    userRole: r.user_role as Role,
    requestedAt: String(r.requested_at),
    reason: String(r.reason),
    targetManager: r.target_manager as EarlyClockOutRequest['targetManager'],
    status: r.status as EarlyClockOutRequest['status'],
    ...(r.reviewed_by ? { reviewedBy: String(r.reviewed_by) } : {}),
    ...(r.reviewed_at ? { reviewedAt: String(r.reviewed_at) } : {}),
  };
}

export function rowToChatMessage(r: Record<string, unknown>): ChatMessage {
  return {
    id: String(r.id),
    senderId: String(r.sender_id),
    senderName: String(r.sender_name),
    senderRole: r.sender_role as Role,
    senderIcon: String(r.sender_icon),
    timestamp: String(r.timestamp),
    text: String(r.text),
    ...(Number(r.is_ai ?? 0) === 1 ? { isAi: true } : {}),
    channelId: String(r.channel_id),
    ...(r.attachments_json
      ? { attachments: safeJsonParse<string[]>(String(r.attachments_json), []) }
      : {}),
    ...(r.post_type ? { postType: r.post_type as ChatMessage['postType'] } : {}),
    ...(r.approval_status
      ? { approvalStatus: r.approval_status as ChatMessage['approvalStatus'] }
      : {}),
    ...(r.approved_by ? { approvedBy: String(r.approved_by) } : {}),
    ...(r.deliverable_file_json
      ? {
          deliverableFile: safeJsonParse<ChatMessage['deliverableFile']>(
            String(r.deliverable_file_json),
            undefined
          ),
        }
      : {}),
  };
}

export function rowToMemo(r: Record<string, unknown>): DirectMemo {
  return {
    id: String(r.id),
    submitterId: String(r.submitter_id),
    submitterName: String(r.submitter_name),
    submitterRole: r.submitter_role as Role,
    submitterEmail: String(r.submitter_email),
    category: r.category as DirectMemo['category'],
    priority: r.priority as DirectMemo['priority'],
    subject: String(r.subject),
    details: String(r.details),
    ...(r.attachments_json
      ? { attachments: safeJsonParse<string[]>(String(r.attachments_json), []) }
      : {}),
    status: r.status as DirectMemo['status'],
    ...(r.founder_response ? { founderResponse: String(r.founder_response) } : {}),
    createdAt: String(r.created_at),
    ...(r.resolved_at ? { resolvedAt: String(r.resolved_at) } : {}),
  };
}

export function rowToKanbanTask(r: Record<string, unknown>, includeBudget: boolean): KanbanTask {
  return {
    id: String(r.id),
    client: String(r.client),
    title: String(r.title),
    description: String(r.description),
    department: String(r.department),
    assignee: String(r.assignee),
    priority: r.priority as KanbanTask['priority'],
    deadline: String(r.deadline),
    status: r.status as KanbanTask['status'],
    ...(includeBudget && r.budget ? { budget: String(r.budget) } : {}),
  };
}

export function rowToVaultAsset(r: Record<string, unknown>): VaultAsset {
  return {
    id: String(r.id),
    title: String(r.title),
    category: r.category as VaultAsset['category'],
    type: String(r.type),
    url: String(r.url),
    ...(r.size ? { size: String(r.size) } : {}),
    uploadedBy: String(r.uploaded_by),
    uploadedAt: String(r.uploaded_at),
    tags: safeJsonParse<string[]>(r.tags_json as string | undefined, []),
  };
}

export function rowToCampaign(r: Record<string, unknown>): AdCampaign {
  return {
    id: String(r.id),
    name: String(r.name),
    platform: r.platform as AdCampaign['platform'],
    dailySpend: String(r.daily_spend),
    totalSpend: String(r.total_spend),
    roas: Number(r.roas ?? 0),
    conversions: Number(r.conversions ?? 0),
    ctr: String(r.ctr),
    status: r.status as AdCampaign['status'],
  };
}

export function rowToInvite(r: Record<string, unknown>): TeamInvite {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    employeeId: String(r.employee_id),
    role: r.role as Role,
    designation: String(r.designation),
    inviteCode: String(r.invite_code),
    inviteLink: String(r.invite_link),
    status: r.status as TeamInvite['status'],
    createdAt: String(r.created_at),
  };
}

export function rowToApprovalRequest(r: Record<string, unknown>): ApprovalRequest {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    applicantName: String(r.applicant_name),
    applicantEmail: String(r.applicant_email),
    requestedRole: r.requested_role as Role,
    applicantIcon: String(r.applicant_icon),
    requestedAt: String(r.requested_at),
    status: r.status as ApprovalRequest['status'],
    ...(r.reassigned_role ? { reassignedRole: r.reassigned_role as Role } : {}),
    notifiedFounderEmail: String(r.notified_founder_email),
    founderName: String(r.founder_name),
    emailSentTimestamp: String(r.email_sent_timestamp),
    appSecVerified: Number(r.app_sec_verified ?? 1) === 1,
  };
}

export function rowToAuditLog(r: Record<string, unknown>): AuditLogEntry {
  return {
    id: String(r.id),
    timestamp: String(r.timestamp),
    actorId: String(r.actor_id),
    actorName: String(r.actor_name),
    actorRole: r.actor_role as Role,
    entityType: r.entity_type as AuditEntityType,
    entityId: String(r.entity_id),
    entityLabel: String(r.entity_label),
    action: r.action as AuditActionType,
    summary: String(r.summary),
    ...(r.changes_json
      ? { changes: safeJsonParse<AuditFieldChange[]>(String(r.changes_json), []) }
      : {}),
  };
}

export interface AuditParams {
  actor: Pick<UserRow, 'id' | 'name' | 'employee_id' | 'role'>;
  entityType: AuditEntityType;
  entityId: string;
  entityLabel: string;
  action: AuditActionType;
  summary: string;
  changes?: AuditFieldChange[];
}

export function buildAuditStatement(db: D1Database, params: AuditParams): D1PreparedStatement {
  const now = utcNowIso();
  return db
    .prepare(
      `INSERT INTO audit_logs (
         id, timestamp, actor_id, actor_name, actor_role,
         entity_type, entity_id, entity_label, action, summary, changes_json
       ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`
    )
    .bind(
      newId('audit'),
      now,
      params.actor.id,
      `${params.actor.name} (${params.actor.employee_id})`,
      params.actor.role,
      params.entityType,
      params.entityId,
      params.entityLabel,
      params.action,
      params.summary,
      params.changes && params.changes.length > 0 ? JSON.stringify(params.changes) : null
    );
}

export function buildRavenChatStatement(db: D1Database, text: string): D1PreparedStatement {
  const now = utcNowIso();
  return db
    .prepare(
      `INSERT INTO chat_messages (
         id, sender_id, sender_name, sender_role, sender_icon,
         timestamp, text, is_ai, channel_id, post_type
       ) VALUES (?1, 'system-raven', 'Astrivix ERP Bot [SYS]', 'operations', 'systems', ?2, ?3, 0, 'general-strategy', 'standard')`
    )
    .bind(newId('erp-alert'), now, text);
}

export async function commitAtomicBatch(
  db: D1Database,
  statements: D1PreparedStatement[],
  audit?: AuditParams
): Promise<number> {
  const batchList: D1PreparedStatement[] = [...statements];
  if (audit) {
    batchList.push(buildAuditStatement(db, audit));
  }
  batchList.push(
    db.prepare(`UPDATE erp_meta SET global_version = global_version + 1 WHERE id = 1 RETURNING global_version`)
  );

  const results = await db.batch(batchList);
  const lastResult = results[results.length - 1];
  const row = lastResult?.results?.[0] as { global_version?: number } | undefined;
  if (typeof row?.global_version === 'number') {
    return row.global_version;
  }
  const fallback = await db
    .prepare(`SELECT global_version FROM erp_meta WHERE id = 1`)
    .first<{ global_version: number }>();
  return fallback?.global_version ?? 1;
}

export async function getGlobalVersion(db: D1Database): Promise<number> {
  const row = await db
    .prepare(`SELECT global_version FROM erp_meta WHERE id = 1`)
    .first<{ global_version: number }>();
  return row?.global_version ?? 1;
}

export async function handleIdempotency(
  db: D1Database,
  request: Request,
  userId: string,
  endpoint: string,
  execute: () => Promise<{ status: number; body: Record<string, unknown> }>
): Promise<Response> {
  const key = request.headers.get('Idempotency-Key')?.trim();
  if (!key) {
    const res = await execute();
    return jsonResponse(res.body, res.status);
  }
  if (key.length > 128) {
    return jsonResponse({ ok: false, error: 'Invalid Idempotency-Key header' }, 400);
  }

  const scopedKey = `${userId}:${endpoint}:${key}`;
  const existing = await db
    .prepare(`SELECT response_status, response_body FROM idempotency_keys WHERE key = ?1 LIMIT 1`)
    .bind(scopedKey)
    .first<{ response_status: number; response_body: string }>();

  if (existing) {
    return jsonResponse(safeJsonParse(existing.response_body, { ok: true }), existing.response_status, {
      'X-Idempotency-Replay': 'true',
    });
  }

  const res = await execute();
  if (res.status >= 200 && res.status < 500) {
    await db
      .prepare(
        `INSERT OR IGNORE INTO idempotency_keys (key, user_id, endpoint, response_status, response_body, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
      )
      .bind(scopedKey, userId, endpoint, res.status, JSON.stringify(res.body), utcNowIso())
      .run();
  }
  return jsonResponse(res.body, res.status);
}
