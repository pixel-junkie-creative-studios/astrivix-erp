import {
  sanitizeAndValidateDeliverableFile,
  validateApproveRejectInput,
  validateChatApprovalInput,
  validateChatMessageInput,
  validateCreateTaskInput,
  validateDailyReportInput,
  validateEarlyClockOutInput,
  validateExpenseInput,
  validateLeaveInput,
  validateMemoInput,
  validateMemoRespondInput,
  validateObjectiveInput,
  validateObjectiveStatusInput,
  validateReviewDecisionInput,
  validateSubmissionInput,
  validateTaskUpdateInput,
  validateVaultAssetInput,
} from '../../src/lib/validation';
import type { AuthenticatedContext, D1PreparedStatement, Env, UserRow } from '../types';
import { jsonResponse, SECURITY_HEADERS } from '../security';
import {
  buildRavenChatStatement,
  commitAtomicBatch,
  handleIdempotency,
  newId,
  rowToAttendance,
  rowToChatMessage,
  rowToDailyDrop,
  rowToEarlyClockOut,
  rowToExpense,
  rowToKanbanTask,
  rowToLeave,
  rowToMemo,
  rowToObjective,
  rowToSubmission,
  rowToVaultAsset,
  utcNowIso,
  utcTodayDate,
} from '../db';

const STAFF_ALLOWED_CHANNELS = new Set(['interns-marketing', 'general-strategy']);

function requireFounder(auth: AuthenticatedContext): Response | null {
  if (!auth.isFounder) {
    return jsonResponse({ ok: false, error: 'Forbidden: Founder privileges required.' }, 403);
  }
  return null;
}

async function parseJson(request: Request): Promise<{ ok: true; data: unknown } | { ok: false; res: Response }> {
  try {
    return { ok: true, data: await request.json() };
  } catch {
    return { ok: false, res: jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400) };
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function formatByteSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function generateAstrixxReply(prompt: string, senderName: string, isFounder: boolean): string {
  const p = prompt.replace(/@astrixx/gi, '').trim().toLowerCase();
  if (p.includes('team') || p.includes('roster') || p.includes('id')) {
    return `Astrivix Canonical Roster: Romy Roy (007, Operations), Akshay Kamal (003, Growth), Munavar Ali PM (AST-001, Marketing Intern), Anandhu A (AST-002, Marketing & Lead Gen Exec), Chithra Thampan (AST-003, Marketing Intern).`;
  }
  if (p.includes('report') || p.includes('clock') || p.includes('sla')) {
    return `Shift SLA Reminder for ${senderName}: Log your Daily Report (wins, blockers, tomorrow's plan) before clocking out, or request Early Clock-Out approval from Romy (007) or Akshay (003).`;
  }
  if (isFounder && (p.includes('client') || p.includes('retainer') || p.includes('pipeline'))) {
    return `Active Client Retainers: DDCC Clinic (₹25,000), D4 Princess Tower (₹20,000), Peekaboo (₹18,000). Review deliverables and pending invoices directly in the Executive Workspace.`;
  }
  return `Astrixx Intelligence synced for ${senderName}. Focus on today's assigned objectives and attach deliverables cleanly for Founder review.`;
}

export async function handleObjectivesRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  objectiveId?: string,
  subAction?: string
): Promise<Response> {
  const method = request.method.toUpperCase();

  if (!objectiveId && method === 'GET') {
    const res = auth.isFounder
      ? await env.DB.prepare(`SELECT * FROM objectives ORDER BY created_at DESC`).all()
      : await env.DB
          .prepare(`SELECT * FROM objectives WHERE assignee_id = ?1 ORDER BY created_at DESC`)
          .bind(auth.user.id)
          .all();
    return jsonResponse({ ok: true, objectives: (res.results ?? []).map(rowToObjective) });
  }

  if (!objectiveId && method === 'POST') {
    const denied = requireFounder(auth);
    if (denied) return denied;

    return handleIdempotency(env.DB, request, auth.user.id, 'POST:/api/objectives', async () => {
      const parsedJson = await parseJson(request);
      if (!parsedJson.ok) return { status: 400, body: { ok: false, error: 'Invalid JSON body.' } };
      const v = validateObjectiveInput(parsedJson.data);
      if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };

      const assignee = await env.DB
        .prepare(`SELECT id, name FROM users WHERE id = ?1 LIMIT 1`)
        .bind(v.data.assigneeId)
        .first<{ id: string; name: string }>();
      if (!assignee) {
        return { status: 404, body: { ok: false, error: 'Assignee user not found.' } };
      }

      const id = newId('obj');
      const now = utcNowIso();
      const version = await commitAtomicBatch(
        env.DB,
        [
          env.DB
            .prepare(
              `INSERT INTO objectives (
                 id, title, description, assignee_id, assignee_name, supervisor_id, supervisor_name,
                 due_date, status, created_at, updated_at
               ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'assigned', ?9, ?10)`
            )
            .bind(
              id,
              v.data.title,
              v.data.description,
              assignee.id,
              assignee.name,
              auth.user.id,
              auth.user.name,
              v.data.dueDate,
              now,
              now
            ),
        ],
        {
          actor: auth.user,
          entityType: 'submission',
          entityId: id,
          entityLabel: v.data.title,
          action: 'created',
          summary: `Assigned objective "${v.data.title}" to ${assignee.name}`,
        }
      );

      const created = await env.DB.prepare(`SELECT * FROM objectives WHERE id = ?1`).bind(id).first();
      return {
        status: 201,
        body: { ok: true, version, objective: created ? rowToObjective(created) : null },
      };
    });
  }

  if (objectiveId && subAction === 'status' && method === 'PATCH') {
    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateObjectiveStatusInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existing = await env.DB
      .prepare(`SELECT * FROM objectives WHERE id = ?1 LIMIT 1`)
      .bind(objectiveId)
      .first();
    if (!existing) return jsonResponse({ ok: false, error: 'Objective not found.' }, 404);

    if (!auth.isFounder) {
      if (String(existing.assignee_id) !== auth.user.id) {
        return jsonResponse({ ok: false, error: 'Forbidden: You can only update your own objectives.' }, 403);
      }
      if (v.data.status !== 'in_progress' && v.data.status !== 'submitted') {
        return jsonResponse(
          { ok: false, error: 'Forbidden: Staff can only transition own objectives to in_progress or submitted.' },
          403
        );
      }
    }

    const now = utcNowIso();
    const version = await commitAtomicBatch(
      env.DB,
      [
        env.DB
          .prepare(`UPDATE objectives SET status = ?1, updated_at = ?2 WHERE id = ?3`)
          .bind(v.data.status, now, objectiveId),
      ],
      {
        actor: auth.user,
        entityType: 'submission',
        entityId: objectiveId,
        entityLabel: String(existing.title),
        action: 'updated',
        summary: `Updated objective "${existing.title}" status to ${v.data.status}`,
        changes: [{ field: 'status', from: String(existing.status), to: v.data.status }],
      }
    );

    const updated = await env.DB.prepare(`SELECT * FROM objectives WHERE id = ?1`).bind(objectiveId).first();
    return jsonResponse({ ok: true, version, objective: updated ? rowToObjective(updated) : null });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleSubmissionsRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  submissionId?: string,
  subAction?: string
): Promise<Response> {
  const method = request.method.toUpperCase();

  if (!submissionId && method === 'GET') {
    const res = auth.isFounder
      ? await env.DB.prepare(`SELECT * FROM submissions ORDER BY submitted_at DESC`).all()
      : await env.DB
          .prepare(`SELECT * FROM submissions WHERE submitter_id = ?1 ORDER BY submitted_at DESC`)
          .bind(auth.user.id)
          .all();
    return jsonResponse({ ok: true, submissions: (res.results ?? []).map(rowToSubmission) });
  }

  if (!submissionId && method === 'POST') {
    return handleIdempotency(env.DB, request, auth.user.id, 'POST:/api/submissions', async () => {
      const parsedJson = await parseJson(request);
      if (!parsedJson.ok) return { status: 400, body: { ok: false, error: 'Invalid JSON body.' } };
      const v = validateSubmissionInput(parsedJson.data);
      if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };

      const stmts: D1PreparedStatement[] = [];
      const now = utcNowIso();

      if (v.data.objectiveId) {
        const obj = await env.DB
          .prepare(`SELECT id, assignee_id FROM objectives WHERE id = ?1 LIMIT 1`)
          .bind(v.data.objectiveId)
          .first<{ id: string; assignee_id: string }>();
        if (!obj) {
          return { status: 404, body: { ok: false, error: 'Referenced objective not found.' } };
        }
        if (!auth.isFounder && obj.assignee_id !== auth.user.id) {
          return {
            status: 403,
            body: { ok: false, error: 'Forbidden: Cannot submit deliverable against another member objective.' },
          };
        }
        stmts.push(
          env.DB
            .prepare(`UPDATE objectives SET status = 'submitted', updated_at = ?1 WHERE id = ?2`)
            .bind(now, obj.id)
        );
      }

      const id = newId('sub');
      const supervisorId = auth.user.supervisor_id || 'user-akshay';
      stmts.push(
        env.DB
          .prepare(
            `INSERT INTO submissions (
               id, objective_id, submitter_id, submitter_name, submitter_role, supervisor_id,
               title, deliverable_url, notes, status, submitted_at
             ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 'pending', ?10)`
          )
          .bind(
            id,
            v.data.objectiveId ?? null,
            auth.user.id,
            auth.user.name,
            auth.user.role,
            supervisorId,
            v.data.title,
            v.data.deliverableUrl ?? null,
            v.data.notes,
            now
          )
      );

      const version = await commitAtomicBatch(env.DB, stmts, {
        actor: auth.user,
        entityType: 'submission',
        entityId: id,
        entityLabel: v.data.title,
        action: 'submitted',
        summary: `${auth.user.name} submitted deliverable "${v.data.title}"`,
      });

      const created = await env.DB.prepare(`SELECT * FROM submissions WHERE id = ?1`).bind(id).first();
      return {
        status: 201,
        body: { ok: true, version, submission: created ? rowToSubmission(created) : null },
      };
    });
  }

  if (submissionId && subAction === 'review' && method === 'POST') {
    const denied = requireFounder(auth);
    if (denied) return denied;

    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateReviewDecisionInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existing = await env.DB
      .prepare(`SELECT * FROM submissions WHERE id = ?1 LIMIT 1`)
      .bind(submissionId)
      .first();
    if (!existing) return jsonResponse({ ok: false, error: 'Submission not found.' }, 404);

    const now = utcNowIso();
    const stmts: D1PreparedStatement[] = [
      env.DB
        .prepare(
          `UPDATE submissions SET status = ?1, review_note = ?2, reviewed_by = ?3, reviewed_at = ?4 WHERE id = ?5`
        )
        .bind(v.data.status, v.data.reviewNote ?? null, auth.user.name, now, submissionId),
    ];

    if (existing.objective_id) {
      stmts.push(
        env.DB
          .prepare(`UPDATE objectives SET status = ?1, updated_at = ?2 WHERE id = ?3`)
          .bind(v.data.status === 'approved' ? 'approved' : 'revision_needed', now, String(existing.objective_id))
      );
    }

    if (v.data.status === 'approved') {
      stmts.push(
        buildRavenChatStatement(
          env.DB,
          `[ERP · Supervision] Deliverable Approved: "${existing.title}" by ${existing.submitter_name}. Signed off by ${auth.user.name}.`
        )
      );
    }

    const version = await commitAtomicBatch(env.DB, stmts, {
      actor: auth.user,
      entityType: 'submission',
      entityId: submissionId,
      entityLabel: String(existing.title),
      action: v.data.status === 'approved' ? 'approved' : 'rejected',
      summary: `${v.data.status === 'approved' ? 'Approved' : 'Requested revision on'} "${existing.title}" (${existing.submitter_name})`,
      changes: [{ field: 'status', from: String(existing.status), to: v.data.status }],
    });

    const updated = await env.DB.prepare(`SELECT * FROM submissions WHERE id = ?1`).bind(submissionId).first();
    return jsonResponse({ ok: true, version, submission: updated ? rowToSubmission(updated) : null });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleDailyReportsRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  reportId?: string,
  subAction?: string
): Promise<Response> {
  const method = request.method.toUpperCase();

  if (!reportId && method === 'GET') {
    const res = auth.isFounder
      ? await env.DB.prepare(`SELECT * FROM daily_reports ORDER BY timestamp DESC`).all()
      : await env.DB
          .prepare(`SELECT * FROM daily_reports WHERE user_id = ?1 ORDER BY timestamp DESC`)
          .bind(auth.user.id)
          .all();
    return jsonResponse({ ok: true, dailyDrops: (res.results ?? []).map(rowToDailyDrop) });
  }

  if (!reportId && method === 'POST') {
    return handleIdempotency(env.DB, request, auth.user.id, 'POST:/api/daily-reports', async () => {
      const parsedJson = await parseJson(request);
      if (!parsedJson.ok) return { status: 400, body: { ok: false, error: 'Invalid JSON body.' } };
      const v = validateDailyReportInput(parsedJson.data);
      if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };

      const id = newId('drop');
      const now = utcNowIso();
      const reportDate = utcTodayDate();
      const userNameLabel = `${auth.user.name} (${auth.user.employee_id})`;

      const version = await commitAtomicBatch(
        env.DB,
        [
          env.DB
            .prepare(
              `INSERT INTO daily_reports (
                 id, user_id, user_name, role, department, report_date, timestamp, wins, blockers,
                 plan_tomorrow, metrics, attachments_json, media_attachments_json, tags_json,
                 lead_count, working_hours, review_status
               ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, 'submitted')`
            )
            .bind(
              id,
              auth.user.id,
              userNameLabel,
              auth.user.role,
              v.data.department || auth.user.department,
              reportDate,
              now,
              v.data.wins,
              v.data.blockers,
              v.data.planTomorrow,
              v.data.metrics ?? null,
              v.data.attachments ? JSON.stringify(v.data.attachments) : null,
              v.data.mediaAttachments ? JSON.stringify(v.data.mediaAttachments) : null,
              JSON.stringify(v.data.tags || [auth.user.department]),
              v.data.leadCount ?? 0,
              v.data.workingHours ?? null
            ),
        ],
        {
          actor: auth.user,
          entityType: 'submission',
          entityId: id,
          entityLabel: `Daily Report · ${reportDate}`,
          action: 'submitted',
          summary: `${auth.user.name} submitted Daily Report for ${reportDate}`,
        }
      );

      const created = await env.DB.prepare(`SELECT * FROM daily_reports WHERE id = ?1`).bind(id).first();
      return {
        status: 201,
        body: { ok: true, version, report: created ? rowToDailyDrop(created) : null },
      };
    });
  }

  if (reportId && subAction === 'review' && method === 'POST') {
    const denied = requireFounder(auth);
    if (denied) return denied;

    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateReviewDecisionInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existing = await env.DB.prepare(`SELECT * FROM daily_reports WHERE id = ?1 LIMIT 1`).bind(reportId).first();
    if (!existing) return jsonResponse({ ok: false, error: 'Daily report not found.' }, 404);

    const now = utcNowIso();
    const version = await commitAtomicBatch(
      env.DB,
      [
        env.DB
          .prepare(
            `UPDATE daily_reports SET review_status = ?1, reviewed_by = ?2, review_note = ?3, reviewed_at = ?4 WHERE id = ?5`
          )
          .bind(
            v.data.status,
            auth.user.name,
            v.data.reviewNote ?? (v.data.status === 'approved' ? 'Approved' : 'Revisions requested'),
            now,
            reportId
          ),
      ],
      {
        actor: auth.user,
        entityType: 'submission',
        entityId: reportId,
        entityLabel: String(existing.user_name),
        action: v.data.status === 'approved' ? 'approved' : 'rejected',
        summary: `${v.data.status === 'approved' ? 'Approved' : 'Requested revision on'} Daily Report by ${existing.user_name}`,
      }
    );

    const updated = await env.DB.prepare(`SELECT * FROM daily_reports WHERE id = ?1`).bind(reportId).first();
    return jsonResponse({ ok: true, version, report: updated ? rowToDailyDrop(updated) : null });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleAttendanceRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  action: 'clock-in' | 'clock-out'
): Promise<Response> {
  if (request.method.toUpperCase() !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
  }

  let bodyObj: { userId?: unknown; force?: unknown } = {};
  try {
    const raw = await request.text();
    if (raw.trim()) {
      bodyObj = JSON.parse(raw) as { userId?: unknown; force?: unknown };
    }
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400);
  }

  let targetUser = auth.user;
  if (typeof bodyObj.userId === 'string' && bodyObj.userId.trim() && bodyObj.userId !== auth.user.id) {
    if (!auth.isFounder) {
      return jsonResponse({ ok: false, error: 'Forbidden: Cannot clock in/out another team member.' }, 403);
    }
    const found = await env.DB.prepare(`SELECT * FROM users WHERE id = ?1 LIMIT 1`)
      .bind(bodyObj.userId.trim())
      .first<UserRow>();
    if (!found) return jsonResponse({ ok: false, error: 'Target user not found.' }, 404);
    targetUser = found;
  }

  const now = utcNowIso();
  const today = utcTodayDate();

  if (action === 'clock-in') {
    const existingRecord = await env.DB
      .prepare(`SELECT id FROM attendance_records WHERE user_id = ?1 AND attendance_date = ?2 AND status = 'on_duty' LIMIT 1`)
      .bind(targetUser.id, today)
      .first<{ id: string }>();

    const attId = existingRecord?.id || newId('att');
    const stmts: D1PreparedStatement[] = [
      env.DB
        .prepare(`UPDATE users SET clocked_in = 1, clock_in_time = ?1, updated_at = ?2 WHERE id = ?3`)
        .bind(now, now, targetUser.id),
    ];

    if (!existingRecord) {
      stmts.push(
        env.DB
          .prepare(
            `INSERT INTO attendance_records (
               id, user_id, user_name, role, attendance_date, clock_in, status, work_session_minutes,
               late_entry, early_exit, created_at, updated_at
             ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'on_duty', 0, 0, 0, ?7, ?8)`
          )
          .bind(attId, targetUser.id, targetUser.name, targetUser.role, today, now, now, now)
      );
    }

    const version = await commitAtomicBatch(env.DB, stmts, {
      actor: auth.user,
      entityType: 'clock',
      entityId: targetUser.id,
      entityLabel: targetUser.name,
      action: 'clock_in',
      summary: `${targetUser.name} clocked in at ${now}`,
      changes: [{ field: 'clockedIn', from: 'false', to: 'true' }],
    });

    const attRow = await env.DB.prepare(`SELECT * FROM attendance_records WHERE id = ?1`).bind(attId).first();
    return jsonResponse({
      ok: true,
      version,
      clockedIn: true,
      clockInTime: now,
      record: attRow ? rowToAttendance(attRow) : null,
    });
  }

  // clock-out
  const force = auth.isFounder && bodyObj.force === true;
  const targetIsFounder = targetUser.role === 'founder' || targetUser.is_co_founder === 1;

  if (!targetIsFounder && !force) {
    const [todayReport, approvedEarly] = await env.DB.batch([
      env.DB
        .prepare(`SELECT id FROM daily_reports WHERE user_id = ?1 AND report_date = ?2 LIMIT 1`)
        .bind(targetUser.id, today),
      env.DB
        .prepare(
          `SELECT id FROM early_clockout_requests WHERE user_id = ?1 AND request_date = ?2 AND status = 'approved' LIMIT 1`
        )
        .bind(targetUser.id, today),
    ]);

    const hasReport = (todayReport.results?.length ?? 0) > 0;
    const hasEarlyApproval = (approvedEarly.results?.length ?? 0) > 0;

    if (!hasReport && !hasEarlyApproval) {
      return jsonResponse(
        {
          ok: false,
          reason: 'needs_report',
          error: 'Submit today’s Daily Report or obtain Founder Early Clock-Out approval before clocking out.',
        },
        409
      );
    }
  }

  const activeAtt = await env.DB
    .prepare(
      `SELECT * FROM attendance_records WHERE user_id = ?1 AND status = 'on_duty' ORDER BY clock_in DESC LIMIT 1`
    )
    .bind(targetUser.id)
    .first<{ id: string; clock_in: string }>();

  let sessionMinutes = 0;
  const startIso = activeAtt?.clock_in || targetUser.clock_in_time;
  if (startIso) {
    const diffMs = Date.now() - Date.parse(startIso);
    if (Number.isFinite(diffMs) && diffMs > 0) {
      sessionMinutes = Math.round(diffMs / 60000);
    }
  }

  const stmts: D1PreparedStatement[] = [
    env.DB
      .prepare(`UPDATE users SET clocked_in = 0, updated_at = ?1 WHERE id = ?2`)
      .bind(now, targetUser.id),
  ];

  let attId = activeAtt?.id;
  if (attId) {
    stmts.push(
      env.DB
        .prepare(
          `UPDATE attendance_records
           SET clock_out = ?1, status = 'clocked_out', work_session_minutes = ?2, updated_at = ?3
           WHERE id = ?4`
        )
        .bind(now, sessionMinutes, now, attId)
    );
  } else {
    attId = newId('att');
    stmts.push(
      env.DB
        .prepare(
          `INSERT INTO attendance_records (
             id, user_id, user_name, role, attendance_date, clock_in, clock_out, status,
             work_session_minutes, late_entry, early_exit, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'clocked_out', ?8, 0, 0, ?9, ?10)`
        )
        .bind(attId, targetUser.id, targetUser.name, targetUser.role, today, startIso || now, now, sessionMinutes, now, now)
    );
  }

  const version = await commitAtomicBatch(env.DB, stmts, {
    actor: auth.user,
    entityType: 'clock',
    entityId: targetUser.id,
    entityLabel: targetUser.name,
    action: 'clock_out',
    summary: `${targetUser.name} clocked out at ${now} (${sessionMinutes}m)`,
    changes: [{ field: 'clockedIn', from: 'true', to: 'false' }],
  });

  const attRow = await env.DB.prepare(`SELECT * FROM attendance_records WHERE id = ?1`).bind(attId).first();
  return jsonResponse({
    ok: true,
    version,
    clockedIn: false,
    clockOutTime: now,
    record: attRow ? rowToAttendance(attRow) : null,
  });
}

export async function handleLeavesRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  leaveId?: string,
  subAction?: string
): Promise<Response> {
  const method = request.method.toUpperCase();

  if (!leaveId && method === 'GET') {
    const res = auth.isFounder
      ? await env.DB.prepare(`SELECT * FROM leave_requests ORDER BY requested_at DESC`).all()
      : await env.DB
          .prepare(`SELECT * FROM leave_requests WHERE user_id = ?1 ORDER BY requested_at DESC`)
          .bind(auth.user.id)
          .all();
    return jsonResponse({ ok: true, leaveRequests: (res.results ?? []).map(rowToLeave) });
  }

  if (!leaveId && method === 'POST') {
    return handleIdempotency(env.DB, request, auth.user.id, 'POST:/api/leaves', async () => {
      const parsedJson = await parseJson(request);
      if (!parsedJson.ok) return { status: 400, body: { ok: false, error: 'Invalid JSON body.' } };
      const v = validateLeaveInput(parsedJson.data);
      if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };

      const id = newId('leave');
      const now = utcNowIso();
      const userNameLabel = `${auth.user.name} (${auth.user.employee_id})`;

      const version = await commitAtomicBatch(
        env.DB,
        [
          env.DB
            .prepare(
              `INSERT INTO leave_requests (
                 id, user_id, user_name, role, leave_type, start_date, end_date, reason, status, requested_at
               ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'pending', ?9)`
            )
            .bind(id, auth.user.id, userNameLabel, auth.user.role, v.data.leaveType, v.data.startDate, v.data.endDate, v.data.reason, now),
        ],
        {
          actor: auth.user,
          entityType: 'leave_expense',
          entityId: id,
          entityLabel: `${auth.user.name} · ${v.data.leaveType.toUpperCase()} Leave`,
          action: 'submitted',
          summary: `Leave requested (${v.data.startDate} to ${v.data.endDate}): ${v.data.reason}`,
        }
      );

      const created = await env.DB.prepare(`SELECT * FROM leave_requests WHERE id = ?1`).bind(id).first();
      return {
        status: 201,
        body: { ok: true, version, leaveRequest: created ? rowToLeave(created) : null },
      };
    });
  }

  if (leaveId && subAction === 'review' && method === 'POST') {
    const denied = requireFounder(auth);
    if (denied) return denied;

    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateApproveRejectInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existing = await env.DB.prepare(`SELECT * FROM leave_requests WHERE id = ?1 LIMIT 1`).bind(leaveId).first();
    if (!existing) return jsonResponse({ ok: false, error: 'Leave request not found.' }, 404);

    const approverLabel = `${auth.user.name} (${auth.user.employee_id})`;
    const version = await commitAtomicBatch(
      env.DB,
      [
        env.DB
          .prepare(`UPDATE leave_requests SET status = ?1, approved_by = ?2 WHERE id = ?3`)
          .bind(v.data.status, approverLabel, leaveId),
        buildRavenChatStatement(
          env.DB,
          `[ERP · HR] Leave ${v.data.status === 'approved' ? 'Approved' : 'Declined'}: ${existing.user_name} • ${String(existing.leave_type).toUpperCase()} (${existing.start_date} to ${existing.end_date}). Decided by ${auth.user.name}.`
        ),
      ],
      {
        actor: auth.user,
        entityType: 'leave_expense',
        entityId: leaveId,
        entityLabel: `${existing.user_name} · ${String(existing.leave_type).toUpperCase()} Leave`,
        action: v.data.status,
        summary: `${v.data.status === 'approved' ? 'Approved' : 'Declined'} leave (${existing.start_date} to ${existing.end_date})`,
        changes: [{ field: 'status', from: String(existing.status), to: v.data.status }],
      }
    );

    const updated = await env.DB.prepare(`SELECT * FROM leave_requests WHERE id = ?1`).bind(leaveId).first();
    return jsonResponse({ ok: true, version, leaveRequest: updated ? rowToLeave(updated) : null });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleExpensesRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  expenseId?: string,
  subAction?: string
): Promise<Response> {
  const method = request.method.toUpperCase();

  if (!expenseId && method === 'GET') {
    const res = auth.isFounder
      ? await env.DB.prepare(`SELECT * FROM expense_requests ORDER BY requested_at DESC`).all()
      : await env.DB
          .prepare(`SELECT * FROM expense_requests WHERE user_id = ?1 ORDER BY requested_at DESC`)
          .bind(auth.user.id)
          .all();
    return jsonResponse({ ok: true, expenseRequests: (res.results ?? []).map(rowToExpense) });
  }

  if (!expenseId && method === 'POST') {
    return handleIdempotency(env.DB, request, auth.user.id, 'POST:/api/expenses', async () => {
      const parsedJson = await parseJson(request);
      if (!parsedJson.ok) return { status: 400, body: { ok: false, error: 'Invalid JSON body.' } };
      const v = validateExpenseInput(parsedJson.data);
      if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };

      const id = newId('exp');
      const now = utcNowIso();
      const userNameLabel = `${auth.user.name} (${auth.user.employee_id})`;

      const version = await commitAtomicBatch(
        env.DB,
        [
          env.DB
            .prepare(
              `INSERT INTO expense_requests (
                 id, user_id, user_name, role, category, amount, date, description, status, requested_at
               ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'pending', ?9)`
            )
            .bind(id, auth.user.id, userNameLabel, auth.user.role, v.data.category, v.data.amount, v.data.date, v.data.description, now),
        ],
        {
          actor: auth.user,
          entityType: 'leave_expense',
          entityId: id,
          entityLabel: `${auth.user.name} · ${v.data.amount} Expense`,
          action: 'submitted',
          summary: `Expense claim (${v.data.category}) for ${v.data.amount}: ${v.data.description}`,
        }
      );

      const created = await env.DB.prepare(`SELECT * FROM expense_requests WHERE id = ?1`).bind(id).first();
      return {
        status: 201,
        body: { ok: true, version, expenseRequest: created ? rowToExpense(created) : null },
      };
    });
  }

  if (expenseId && subAction === 'review' && method === 'POST') {
    const denied = requireFounder(auth);
    if (denied) return denied;

    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateApproveRejectInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existing = await env.DB.prepare(`SELECT * FROM expense_requests WHERE id = ?1 LIMIT 1`).bind(expenseId).first();
    if (!existing) return jsonResponse({ ok: false, error: 'Expense request not found.' }, 404);

    const approverLabel = `${auth.user.name} (${auth.user.employee_id})`;
    const stmts: D1PreparedStatement[] = [
      env.DB
        .prepare(`UPDATE expense_requests SET status = ?1, approved_by = ?2 WHERE id = ?3`)
        .bind(v.data.status, approverLabel, expenseId),
    ];

    if (v.data.status === 'approved') {
      stmts.push(
        buildRavenChatStatement(
          env.DB,
          `[ERP · Finance] Expense Approved: ${existing.user_name} • ${existing.amount} (${existing.category}). Authorized by ${auth.user.name}.`
        )
      );
    }

    const version = await commitAtomicBatch(env.DB, stmts, {
      actor: auth.user,
      entityType: 'leave_expense',
      entityId: expenseId,
      entityLabel: `${existing.user_name} · ${existing.amount} Expense`,
      action: v.data.status,
      summary: `${v.data.status === 'approved' ? 'Approved' : 'Declined'} expense claim (${existing.category}) for ${existing.amount}`,
      changes: [{ field: 'status', from: String(existing.status), to: v.data.status }],
    });

    const updated = await env.DB.prepare(`SELECT * FROM expense_requests WHERE id = ?1`).bind(expenseId).first();
    return jsonResponse({ ok: true, version, expenseRequest: updated ? rowToExpense(updated) : null });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleEarlyClockOutsRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  reqId?: string,
  subAction?: string
): Promise<Response> {
  const method = request.method.toUpperCase();

  if (!reqId && method === 'GET') {
    const res = auth.isFounder
      ? await env.DB.prepare(`SELECT * FROM early_clockout_requests ORDER BY requested_at DESC`).all()
      : await env.DB
          .prepare(`SELECT * FROM early_clockout_requests WHERE user_id = ?1 ORDER BY requested_at DESC`)
          .bind(auth.user.id)
          .all();
    return jsonResponse({ ok: true, earlyClockOutRequests: (res.results ?? []).map(rowToEarlyClockOut) });
  }

  if (!reqId && method === 'POST') {
    return handleIdempotency(env.DB, request, auth.user.id, 'POST:/api/early-clockouts', async () => {
      const parsedJson = await parseJson(request);
      if (!parsedJson.ok) return { status: 400, body: { ok: false, error: 'Invalid JSON body.' } };
      const v = validateEarlyClockOutInput(parsedJson.data);
      if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };

      const id = newId('early');
      const now = utcNowIso();
      const today = utcTodayDate();
      const managerLabel =
        v.data.targetManager === 'akshay'
          ? 'Akshay Kamal (Head of Growth)'
          : v.data.targetManager === 'romy'
          ? 'Romy Roy (Head of Operations)'
          : 'Founder (Romy / Akshay)';

      const version = await commitAtomicBatch(
        env.DB,
        [
          env.DB
            .prepare(
              `INSERT INTO early_clockout_requests (
                 id, user_id, user_name, user_role, request_date, requested_at, reason, target_manager, status
               ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'pending')`
            )
            .bind(id, auth.user.id, auth.user.name, auth.user.role, today, now, v.data.reason, v.data.targetManager),
          env.DB
            .prepare(
              `INSERT INTO chat_messages (
                 id, sender_id, sender_name, sender_role, sender_icon, timestamp, text, is_ai,
                 channel_id, post_type, approval_status
               ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 0, 'general-strategy', 'pending_approval', 'pending')`
            )
            .bind(
              newId('msg'),
              auth.user.id,
              auth.user.name,
              auth.user.role,
              auth.user.avatar_icon,
              now,
              `Early Clock-Out Request — ${auth.user.name} (${auth.user.employee_id}) | Reason: ${v.data.reason} | Approver: ${managerLabel}`
            ),
        ],
        {
          actor: auth.user,
          entityType: 'clock',
          entityId: id,
          entityLabel: `${auth.user.name} · Early Clock-Out`,
          action: 'submitted',
          summary: `${auth.user.name} requested early clock-out: ${v.data.reason}`,
        }
      );

      const created = await env.DB.prepare(`SELECT * FROM early_clockout_requests WHERE id = ?1`).bind(id).first();
      return {
        status: 201,
        body: { ok: true, version, earlyClockOutRequest: created ? rowToEarlyClockOut(created) : null },
      };
    });
  }

  if (reqId && subAction === 'review' && method === 'POST') {
    const denied = requireFounder(auth);
    if (denied) return denied;

    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateApproveRejectInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existing = await env.DB
      .prepare(`SELECT * FROM early_clockout_requests WHERE id = ?1 LIMIT 1`)
      .bind(reqId)
      .first();
    if (!existing) return jsonResponse({ ok: false, error: 'Early clock-out request not found.' }, 404);

    const now = utcNowIso();
    const version = await commitAtomicBatch(
      env.DB,
      [
        env.DB
          .prepare(
            `UPDATE early_clockout_requests SET status = ?1, reviewed_by = ?2, reviewed_at = ?3 WHERE id = ?4`
          )
          .bind(v.data.status, auth.user.name, now, reqId),
      ],
      {
        actor: auth.user,
        entityType: 'clock',
        entityId: reqId,
        entityLabel: `${existing.user_name} · Early Clock-Out`,
        action: v.data.status,
        summary: `${v.data.status === 'approved' ? 'Approved' : 'Rejected'} early clock-out for ${existing.user_name}`,
        changes: [{ field: 'status', from: String(existing.status), to: v.data.status }],
      }
    );

    const updated = await env.DB.prepare(`SELECT * FROM early_clockout_requests WHERE id = ?1`).bind(reqId).first();
    return jsonResponse({ ok: true, version, earlyClockOutRequest: updated ? rowToEarlyClockOut(updated) : null });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleChatRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  msgId?: string,
  subAction?: string
): Promise<Response> {
  const method = request.method.toUpperCase();

  if (!msgId && method === 'GET') {
    const res = auth.isFounder
      ? await env.DB.prepare(`SELECT * FROM chat_messages ORDER BY timestamp ASC`).all()
      : await env.DB
          .prepare(
            `SELECT * FROM chat_messages WHERE channel_id IN ('interns-marketing', 'general-strategy') ORDER BY timestamp ASC`
          )
          .all();
    return jsonResponse({ ok: true, chatMessages: (res.results ?? []).map(rowToChatMessage) });
  }

  if (!msgId && method === 'POST') {
    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateChatMessageInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    if (!auth.isFounder && !STAFF_ALLOWED_CHANNELS.has(v.data.channelId)) {
      return jsonResponse(
        { ok: false, error: 'Forbidden: Staff can only post in interns-marketing or general-strategy.' },
        403
      );
    }

    const id = newId('msg');
    const now = utcNowIso();
    const senderLabel = `${auth.user.name} [${auth.user.employee_id}]`;
    const approvalStatus = v.data.postType === 'pending_approval' ? 'pending' : null;

    const stmts: D1PreparedStatement[] = [
      env.DB
        .prepare(
          `INSERT INTO chat_messages (
             id, sender_id, sender_name, sender_role, sender_icon, timestamp, text, is_ai,
             channel_id, attachments_json, post_type, approval_status, deliverable_file_json
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 0, ?8, ?9, ?10, ?11, ?12)`
        )
        .bind(
          id,
          auth.user.id,
          senderLabel,
          auth.user.role,
          auth.user.avatar_icon,
          now,
          v.data.text,
          v.data.channelId,
          v.data.attachments ? JSON.stringify(v.data.attachments) : null,
          v.data.postType,
          approvalStatus,
          v.data.deliverableFile ? JSON.stringify(v.data.deliverableFile) : null
        ),
    ];

    let aiMsgId: string | null = null;
    if (v.data.text.toLowerCase().includes('@astrixx')) {
      aiMsgId = newId('ai');
      const aiReply = generateAstrixxReply(v.data.text, auth.user.name, auth.isFounder);
      const aiNow = new Date(Date.now() + 1).toISOString();
      stmts.push(
        env.DB
          .prepare(
            `INSERT INTO chat_messages (
               id, sender_id, sender_name, sender_role, sender_icon, timestamp, text, is_ai,
               channel_id, post_type
             ) VALUES (?1, 'astrixx-ai', 'astrixx [AI]', 'founder', 'systems', ?2, ?3, 1, ?4, 'standard')`
          )
          .bind(aiMsgId, aiNow, aiReply, v.data.channelId)
      );
    }

    const version = await commitAtomicBatch(env.DB, stmts);
    const created = await env.DB.prepare(`SELECT * FROM chat_messages WHERE id = ?1`).bind(id).first();
    const aiCreated = aiMsgId
      ? await env.DB.prepare(`SELECT * FROM chat_messages WHERE id = ?1`).bind(aiMsgId).first()
      : null;

    return jsonResponse(
      {
        ok: true,
        version,
        message: created ? rowToChatMessage(created) : null,
        aiMessage: aiCreated ? rowToChatMessage(aiCreated) : null,
      },
      201
    );
  }

  if (msgId && subAction === 'approval' && method === 'POST') {
    const denied = requireFounder(auth);
    if (denied) return denied;

    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateChatApprovalInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existing = await env.DB.prepare(`SELECT * FROM chat_messages WHERE id = ?1 LIMIT 1`).bind(msgId).first();
    if (!existing) return jsonResponse({ ok: false, error: 'Chat message not found.' }, 404);

    const version = await commitAtomicBatch(env.DB, [
      env.DB
        .prepare(`UPDATE chat_messages SET approval_status = ?1, approved_by = ?2 WHERE id = ?3`)
        .bind(v.data.status, auth.user.name, msgId),
    ]);

    const updated = await env.DB.prepare(`SELECT * FROM chat_messages WHERE id = ?1`).bind(msgId).first();
    return jsonResponse({ ok: true, version, message: updated ? rowToChatMessage(updated) : null });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleMemosRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  memoId?: string,
  subAction?: string
): Promise<Response> {
  const method = request.method.toUpperCase();

  if (!memoId && method === 'GET') {
    const res = auth.isFounder
      ? await env.DB.prepare(`SELECT * FROM memos ORDER BY created_at DESC`).all()
      : await env.DB
          .prepare(`SELECT * FROM memos WHERE submitter_id = ?1 ORDER BY created_at DESC`)
          .bind(auth.user.id)
          .all();
    return jsonResponse({ ok: true, memos: (res.results ?? []).map(rowToMemo) });
  }

  if (!memoId && method === 'POST') {
    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateMemoInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const id = newId('memo');
    const now = utcNowIso();
    const version = await commitAtomicBatch(
      env.DB,
      [
        env.DB
          .prepare(
            `INSERT INTO memos (
               id, submitter_id, submitter_name, submitter_role, submitter_email,
               category, priority, subject, details, attachments_json, status, created_at
             ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 'pending', ?11)`
          )
          .bind(
            id,
            auth.user.id,
            `${auth.user.name} (Employee ID: ${auth.user.employee_id})`,
            auth.user.role,
            auth.user.email,
            v.data.category,
            v.data.priority,
            v.data.subject,
            v.data.details,
            v.data.attachments ? JSON.stringify(v.data.attachments) : null,
            now
          ),
      ],
      {
        actor: auth.user,
        entityType: 'submission',
        entityId: id,
        entityLabel: v.data.subject,
        action: 'submitted',
        summary: `Submitted Direct Memo "${v.data.subject}" (${v.data.priority})`,
      }
    );

    const created = await env.DB.prepare(`SELECT * FROM memos WHERE id = ?1`).bind(id).first();
    return jsonResponse({ ok: true, version, memo: created ? rowToMemo(created) : null }, 201);
  }

  if (memoId && subAction === 'respond' && method === 'POST') {
    const denied = requireFounder(auth);
    if (denied) return denied;

    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateMemoRespondInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existing = await env.DB.prepare(`SELECT * FROM memos WHERE id = ?1 LIMIT 1`).bind(memoId).first();
    if (!existing) return jsonResponse({ ok: false, error: 'Memo not found.' }, 404);

    const now = utcNowIso();
    const defaultResp =
      v.data.status === 'approved'
        ? `Approved by ${auth.user.name} (${auth.user.employee_id}).`
        : 'Declined by Founder.';

    const version = await commitAtomicBatch(
      env.DB,
      [
        env.DB
          .prepare(`UPDATE memos SET status = ?1, founder_response = ?2, resolved_at = ?3 WHERE id = ?4`)
          .bind(v.data.status, v.data.founderResponse || defaultResp, now, memoId),
      ],
      {
        actor: auth.user,
        entityType: 'submission',
        entityId: memoId,
        entityLabel: String(existing.subject),
        action: v.data.status === 'approved' ? 'approved' : 'updated',
        summary: `Responded to memo "${existing.subject}" -> ${v.data.status}`,
      }
    );

    const updated = await env.DB.prepare(`SELECT * FROM memos WHERE id = ?1`).bind(memoId).first();
    return jsonResponse({ ok: true, version, memo: updated ? rowToMemo(updated) : null });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleTasksRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  taskId?: string
): Promise<Response> {
  const method = request.method.toUpperCase();

  if (!taskId && method === 'GET') {
    const res = auth.isFounder
      ? await env.DB.prepare(`SELECT * FROM kanban_tasks ORDER BY created_at DESC`).all()
      : await env.DB
          .prepare(
            `SELECT * FROM kanban_tasks WHERE assignee_id = ?1 OR LOWER(assignee) = LOWER(?2) ORDER BY created_at DESC`
          )
          .bind(auth.user.id, auth.user.name)
          .all();
    return jsonResponse({
      ok: true,
      kanbanTasks: (res.results ?? []).map((r) => rowToKanbanTask(r, auth.isFounder)),
    });
  }

  if (!taskId && method === 'POST') {
    const denied = requireFounder(auth);
    if (denied) return denied;

    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateCreateTaskInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    let assigneeId = v.data.assigneeId ?? null;
    if (!assigneeId) {
      const matched = await env.DB
        .prepare(`SELECT id FROM users WHERE LOWER(name) = LOWER(?1) LIMIT 1`)
        .bind(v.data.assignee)
        .first<{ id: string }>();
      assigneeId = matched?.id ?? null;
    }

    const id = newId('task');
    const now = utcNowIso();
    const version = await commitAtomicBatch(env.DB, [
      env.DB
        .prepare(
          `INSERT INTO kanban_tasks (
             id, client, title, description, department, assignee, assignee_id,
             priority, deadline, status, budget, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)`
        )
        .bind(
          id,
          v.data.client,
          v.data.title,
          v.data.description,
          v.data.department,
          v.data.assignee,
          assigneeId,
          v.data.priority,
          v.data.deadline,
          v.data.status,
          v.data.budget ?? null,
          now,
          now
        ),
    ]);

    const created = await env.DB.prepare(`SELECT * FROM kanban_tasks WHERE id = ?1`).bind(id).first();
    return jsonResponse(
      { ok: true, version, task: created ? rowToKanbanTask(created, true) : null },
      201
    );
  }

  if (taskId && method === 'PATCH') {
    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateTaskUpdateInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existing = await env.DB.prepare(`SELECT * FROM kanban_tasks WHERE id = ?1 LIMIT 1`).bind(taskId).first();
    if (!existing) return jsonResponse({ ok: false, error: 'Task not found.' }, 404);

    if (!auth.isFounder) {
      const assignedToUser =
        existing.assignee_id === auth.user.id ||
        String(existing.assignee || '').toLowerCase() === auth.user.name.toLowerCase();
      if (!assignedToUser) {
        return jsonResponse({ ok: false, error: 'Forbidden: Cannot update another member task.' }, 403);
      }
    }

    const version = await commitAtomicBatch(env.DB, [
      env.DB
        .prepare(`UPDATE kanban_tasks SET status = ?1, updated_at = ?2 WHERE id = ?3`)
        .bind(v.data.status, utcNowIso(), taskId),
    ]);

    const updated = await env.DB.prepare(`SELECT * FROM kanban_tasks WHERE id = ?1`).bind(taskId).first();
    return jsonResponse({
      ok: true,
      version,
      task: updated ? rowToKanbanTask(updated, auth.isFounder) : null,
    });
  }

  if (taskId && method === 'DELETE') {
    const denied = requireFounder(auth);
    if (denied) return denied;
    const existing = await env.DB.prepare(`SELECT id FROM kanban_tasks WHERE id = ?1 LIMIT 1`).bind(taskId).first();
    if (!existing) return jsonResponse({ ok: false, error: 'Task not found.' }, 404);

    const version = await commitAtomicBatch(env.DB, [
      env.DB.prepare(`DELETE FROM kanban_tasks WHERE id = ?1`).bind(taskId),
    ]);
    return jsonResponse({ ok: true, version });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleVaultRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext
): Promise<Response> {
  const method = request.method.toUpperCase();
  if (method === 'GET') {
    const res = await env.DB.prepare(`SELECT * FROM vault_assets ORDER BY uploaded_at DESC`).all();
    return jsonResponse({ ok: true, vaultAssets: (res.results ?? []).map(rowToVaultAsset) });
  }

  if (method === 'POST') {
    const denied = requireFounder(auth);
    if (denied) return denied;

    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateVaultAssetInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const id = newId('asset');
    const uploadedAt = utcTodayDate();
    const version = await commitAtomicBatch(env.DB, [
      env.DB
        .prepare(
          `INSERT INTO vault_assets (id, title, category, type, url, size, uploaded_by, uploaded_at, tags_json)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`
        )
        .bind(
          id,
          v.data.title,
          v.data.category,
          v.data.type,
          v.data.url,
          v.data.size ?? null,
          auth.user.name,
          uploadedAt,
          JSON.stringify(v.data.tags)
        ),
    ]);

    const created = await env.DB.prepare(`SELECT * FROM vault_assets WHERE id = ?1`).bind(id).first();
    return jsonResponse({ ok: true, version, asset: created ? rowToVaultAsset(created) : null }, 201);
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleDeliverablesUpload(
  request: Request,
  env: Env,
  auth: AuthenticatedContext
): Promise<Response> {
  if (request.method.toUpperCase() !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse({ ok: false, error: 'Expected multipart/form-data payload.' }, 400);
  }

  const fileEntry = formData.get('file');
  if (!fileEntry || typeof fileEntry === 'string') {
    return jsonResponse({ ok: false, error: 'No file provided.' }, 400);
  }
  const file = fileEntry as File;
  const submissionIdRaw = formData.get('submissionId');
  const submissionId = typeof submissionIdRaw === 'string' && submissionIdRaw.trim() ? submissionIdRaw.trim() : null;

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const check = sanitizeAndValidateDeliverableFile(file.name, file.type || 'application/octet-stream', bytes);
  if (!check.ok) {
    return jsonResponse({ ok: false, error: check.error }, 400);
  }

  const id = newId('file');
  const now = utcNowIso();
  const b64 = bytesToBase64(bytes);

  await env.DB
    .prepare(
      `INSERT INTO deliverable_files (
         id, submission_id, uploader_id, filename, mime_type, size_bytes, content_base64, created_at
       ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
    )
    .bind(id, submissionId, auth.user.id, check.data.filename, check.data.mimeType, check.data.sizeBytes, b64, now)
    .run();

  return jsonResponse(
    {
      ok: true,
      success: true,
      id,
      url: `/api/deliverables/${id}`,
      name: check.data.filename,
      size: formatByteSize(check.data.sizeBytes),
      sizeBytes: check.data.sizeBytes,
      type: check.data.mimeType,
    },
    201
  );
}

export async function handleDeliverableDownload(
  env: Env,
  auth: AuthenticatedContext,
  fileId: string
): Promise<Response> {
  const row = await env.DB
    .prepare(`SELECT id, uploader_id, filename, mime_type, size_bytes, content_base64 FROM deliverable_files WHERE id = ?1 LIMIT 1`)
    .bind(fileId)
    .first<{
      id: string;
      uploader_id: string;
      filename: string;
      mime_type: string;
      size_bytes: number;
      content_base64: string;
    }>();

  if (!row) {
    return jsonResponse({ ok: false, error: 'Deliverable file not found.' }, 404);
  }

  if (!auth.isFounder && row.uploader_id !== auth.user.id) {
    return jsonResponse({ ok: false, error: 'Forbidden: You do not have access to this deliverable.' }, 403);
  }

  const bytes = base64ToBytes(row.content_base64);
  const safeFilename = row.filename.replace(/[^a-zA-Z0-9._-]/g, '_');

  return new Response(bytes.buffer as ArrayBuffer, {
    status: 200,
    headers: {
      'Content-Type': row.mime_type,
      'Content-Disposition': `attachment; filename="${safeFilename}"`,
      'Content-Length': String(bytes.byteLength),
      'Cache-Control': 'no-store',
      ...SECURITY_HEADERS,
    },
  });
}
