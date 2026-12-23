import { validateLoginInput } from '../../src/lib/validation';
import type { AuthenticatedContext, Env, UserRow } from '../types';
import {
  buildClearSessionCookie,
  buildSessionCookie,
  extractClientIp,
  generateRandomTokenHex,
  isFounderUser,
  isSecureRequest,
  jsonResponse,
  parseCookies,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  sha256Hex,
  verifyPassword,
} from '../security';
import {
  getGlobalVersion,
  newId,
  rowToApprovalRequest,
  rowToAttendance,
  rowToAuditLog,
  rowToCampaign,
  rowToChatMessage,
  rowToCustomer,
  rowToDailyDrop,
  rowToEarlyClockOut,
  rowToExpense,
  rowToInvite,
  rowToInvoice,
  rowToKanbanTask,
  rowToLead,
  rowToLeave,
  rowToMemo,
  rowToObjective,
  rowToStaffDirectoryEntry,
  rowToSubmission,
  rowToUserProfile,
  rowToVaultAsset,
  utcNowIso,
} from '../db';

const MAX_LOGIN_FAILURES = 8;
const LOCKOUT_MS = 15 * 60 * 1000;

export async function handleHealth(env: Env): Promise<Response> {
  const version = await getGlobalVersion(env.DB);
  return jsonResponse({
    ok: true,
    storage: 'd1',
    version,
    serverTime: utcNowIso(),
  });
}

export async function handleLogin(request: Request, env: Env): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400);
  }

  const parsed = validateLoginInput(rawBody);
  if (!parsed.ok) {
    return jsonResponse({ ok: false, error: parsed.error }, 400);
  }

  const { identifier, password, deviceId: bodyDeviceId } = parsed.data;
  const normalizedId = identifier.trim().toLowerCase();
  const ipAddress = extractClientIp(request);
  const rateKey = `${ipAddress}::${normalizedId}`;
  const now = utcNowIso();

  // Check existing lockout before doing PBKDF2 work
  const limitRow = await env.DB
    .prepare(`SELECT failures, locked_until FROM auth_rate_limits WHERE rate_key = ?1 LIMIT 1`)
    .bind(rateKey)
    .first<{ failures: number; locked_until: string | null }>();

  if (limitRow?.locked_until && limitRow.locked_until > now) {
    return jsonResponse(
      { ok: false, error: 'Too many failed login attempts. Account login locked for 15 minutes.' },
      429,
      { 'Retry-After': '900' }
    );
  }

  const user = await env.DB
    .prepare(
      `SELECT * FROM users
       WHERE LOWER(employee_id) = ?1
          OR LOWER(email) = ?1
          OR LOWER(COALESCE(custom_email, '')) = ?1
       LIMIT 1`
    )
    .bind(normalizedId)
    .first<UserRow>();

  const valid = user ? await verifyPassword(password, user.password_hash) : false;

  if (!user || !valid) {
    const lockUntilIso = new Date(Date.now() + LOCKOUT_MS).toISOString();
    const updatedLimit = await env.DB
      .prepare(
        `INSERT INTO auth_rate_limits (rate_key, failures, locked_until, updated_at)
         VALUES (?1, 1, NULL, ?2)
         ON CONFLICT(rate_key) DO UPDATE SET
           failures = CASE
             WHEN auth_rate_limits.locked_until IS NOT NULL AND auth_rate_limits.locked_until <= ?2 THEN 1
             ELSE auth_rate_limits.failures + 1
           END,
           locked_until = CASE
             WHEN auth_rate_limits.locked_until IS NOT NULL AND auth_rate_limits.locked_until <= ?2 THEN NULL
             WHEN auth_rate_limits.failures + 1 >= ?4 THEN ?3
             ELSE auth_rate_limits.locked_until
           END,
           updated_at = ?2
         RETURNING failures, locked_until`
      )
      .bind(rateKey, now, lockUntilIso, MAX_LOGIN_FAILURES)
      .first<{ failures: number; locked_until: string | null }>();

    if (updatedLimit?.locked_until && updatedLimit.locked_until > now) {
      return jsonResponse(
        { ok: false, error: 'Too many failed login attempts. Account login locked for 15 minutes.' },
        429,
        { 'Retry-After': '900' }
      );
    }

    return jsonResponse({ ok: false, error: 'Invalid credentials.' }, 401);
  }

  const rawToken = generateRandomTokenHex(32);
  const tokenHash = await sha256Hex(rawToken);
  const sessionId = newId('sess');
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
  const deviceId = bodyDeviceId || request.headers.get('X-Device-Id')?.trim() || null;
  const userAgent = request.headers.get('User-Agent')?.trim() || null;

  const stmts = [
    env.DB.prepare(`DELETE FROM auth_rate_limits WHERE rate_key = ?1`).bind(rateKey),
    env.DB
      .prepare(
        `INSERT INTO sessions (id, token_hash, user_id, device_id, ip_address, user_agent, created_at, expires_at, revoked_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, NULL)`
      )
      .bind(sessionId, tokenHash, user.id, deviceId, ipAddress, userAgent, now, expiresAt),
  ];

  if (deviceId) {
    stmts.push(
      env.DB
        .prepare(
          `INSERT INTO device_sessions (device_id, employee_id, ip_address, user_agent, last_seen)
           VALUES (?1, ?2, ?3, ?4, ?5)
           ON CONFLICT(device_id) DO UPDATE SET
             employee_id = excluded.employee_id,
             ip_address = excluded.ip_address,
             user_agent = excluded.user_agent,
             last_seen = excluded.last_seen`
        )
        .bind(deviceId, user.employee_id, ipAddress, userAgent, now)
    );
  }

  await env.DB.batch(stmts);

  const cookie = buildSessionCookie(rawToken, isSecureRequest(request));
  return jsonResponse(
    {
      ok: true,
      user: rowToUserProfile(user),
    },
    200,
    { 'Set-Cookie': cookie }
  );
}

export async function handleLogout(request: Request, env: Env): Promise<Response> {
  const cookies = parseCookies(request);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (rawToken) {
    const tokenHash = await sha256Hex(rawToken);
    await env.DB
      .prepare(`UPDATE sessions SET revoked_at = ?1 WHERE token_hash = ?2 AND revoked_at IS NULL`)
      .bind(utcNowIso(), tokenHash)
      .run();
  }

  const clearCookie = buildClearSessionCookie(isSecureRequest(request));
  return jsonResponse({ ok: true }, 200, { 'Set-Cookie': clearCookie });
}

export async function handleMe(auth: AuthenticatedContext): Promise<Response> {
  return jsonResponse({
    ok: true,
    user: rowToUserProfile(auth.user),
  });
}

export async function handleWorkspaceState(
  request: Request,
  env: Env,
  auth: AuthenticatedContext
): Promise<Response> {
  const url = new URL(request.url);
  const sinceParam = url.searchParams.get('sinceVersion');
  const sinceVersion = sinceParam !== null ? Number(sinceParam) : NaN;
  const now = utcNowIso();

  const currentVersion = await getGlobalVersion(env.DB);
  if (Number.isFinite(sinceVersion) && sinceVersion >= currentVersion) {
    return jsonResponse({
      ok: true,
      version: currentVersion,
      unchanged: true,
      serverTime: now,
      scope: auth.isFounder ? 'founder' : 'staff',
    });
  }

  // Record active device telemetry if provided
  const deviceId = request.headers.get('X-Device-Id')?.trim();
  if (deviceId) {
    await env.DB
      .prepare(
        `INSERT INTO device_sessions (device_id, employee_id, ip_address, user_agent, last_seen)
         VALUES (?1, ?2, ?3, ?4, ?5)
         ON CONFLICT(device_id) DO UPDATE SET
           employee_id = excluded.employee_id,
           ip_address = excluded.ip_address,
           user_agent = excluded.user_agent,
           last_seen = excluded.last_seen`
      )
      .bind(
        deviceId,
        auth.user.employee_id,
        extractClientIp(request),
        request.headers.get('User-Agent')?.trim() || null,
        now
      )
      .run();
  }

  if (isFounderUser(auth.user)) {
    const [
      usersRes,
      customersRes,
      leadsRes,
      invoicesRes,
      objectivesRes,
      submissionsRes,
      dailyReportsRes,
      attendanceRes,
      leavesRes,
      expensesRes,
      earlyRes,
      chatRes,
      memosRes,
      tasksRes,
      vaultRes,
      campaignsRes,
      invitesRes,
      approvalsRes,
      auditRes,
      devicesRes,
    ] = await env.DB.batch([
      env.DB.prepare(`SELECT * FROM users ORDER BY joined_at ASC, name ASC`),
      env.DB.prepare(`SELECT * FROM customers ORDER BY created_at DESC`),
      env.DB.prepare(`SELECT * FROM leads ORDER BY created_at DESC`),
      env.DB.prepare(`SELECT * FROM invoices ORDER BY created_at DESC`),
      env.DB.prepare(`SELECT * FROM objectives ORDER BY created_at DESC`),
      env.DB.prepare(`SELECT * FROM submissions ORDER BY submitted_at DESC`),
      env.DB.prepare(`SELECT * FROM daily_reports ORDER BY timestamp DESC`),
      env.DB.prepare(`SELECT * FROM attendance_records ORDER BY attendance_date DESC, clock_in DESC LIMIT 200`),
      env.DB.prepare(`SELECT * FROM leave_requests ORDER BY requested_at DESC`),
      env.DB.prepare(`SELECT * FROM expense_requests ORDER BY requested_at DESC`),
      env.DB.prepare(`SELECT * FROM early_clockout_requests ORDER BY requested_at DESC`),
      env.DB.prepare(`SELECT * FROM chat_messages ORDER BY timestamp ASC`),
      env.DB.prepare(`SELECT * FROM memos ORDER BY created_at DESC`),
      env.DB.prepare(`SELECT * FROM kanban_tasks ORDER BY created_at DESC`),
      env.DB.prepare(`SELECT * FROM vault_assets ORDER BY uploaded_at DESC`),
      env.DB.prepare(`SELECT * FROM campaigns ORDER BY id ASC`),
      env.DB.prepare(`SELECT * FROM team_invites ORDER BY created_at DESC`),
      env.DB.prepare(`SELECT * FROM approval_requests ORDER BY requested_at DESC`),
      env.DB.prepare(`SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 250`),
      env.DB.prepare(`SELECT device_id, employee_id, ip_address, user_agent, last_seen FROM device_sessions ORDER BY last_seen DESC`),
    ]);

    const userRows = (usersRes.results ?? []) as unknown as UserRow[];
    return jsonResponse({
      ok: true,
      version: currentVersion,
      serverTime: now,
      scope: 'founder',
      data: {
        currentUser: rowToUserProfile(auth.user),
        users: userRows.map(rowToUserProfile),
        teamDirectory: userRows.map(rowToStaffDirectoryEntry),
        customers: (customersRes.results ?? []).map(rowToCustomer),
        leads: (leadsRes.results ?? []).map(rowToLead),
        invoices: (invoicesRes.results ?? []).map(rowToInvoice),
        objectives: (objectivesRes.results ?? []).map(rowToObjective),
        submissions: (submissionsRes.results ?? []).map(rowToSubmission),
        dailyDrops: (dailyReportsRes.results ?? []).map(rowToDailyDrop),
        attendanceRecords: (attendanceRes.results ?? []).map(rowToAttendance),
        leaveRequests: (leavesRes.results ?? []).map(rowToLeave),
        expenseRequests: (expensesRes.results ?? []).map(rowToExpense),
        earlyClockOutRequests: (earlyRes.results ?? []).map(rowToEarlyClockOut),
        chatMessages: (chatRes.results ?? []).map(rowToChatMessage),
        memos: (memosRes.results ?? []).map(rowToMemo),
        kanbanTasks: (tasksRes.results ?? []).map((r) => rowToKanbanTask(r, true)),
        vaultAssets: (vaultRes.results ?? []).map(rowToVaultAsset),
        campaigns: (campaignsRes.results ?? []).map(rowToCampaign),
        invites: (invitesRes.results ?? []).map(rowToInvite),
        approvalRequests: (approvalsRes.results ?? []).map(rowToApprovalRequest),
        auditLogs: (auditRes.results ?? []).map(rowToAuditLog),
        devices: devicesRes.results ?? [],
      },
    });
  }

  // Staff-scoped response: ZERO customers, leads, invoices, campaigns, auditLogs, devices, peer PII, or task budget
  const uid = auth.user.id;
  const uname = auth.user.name;

  const [
    dirRes,
    objectivesRes,
    submissionsRes,
    dailyReportsRes,
    attendanceRes,
    leavesRes,
    expensesRes,
    earlyRes,
    chatRes,
    memosRes,
    tasksRes,
    vaultRes,
  ] = await env.DB.batch([
    env.DB.prepare(
      `SELECT id, employee_id, name, role, designation, department, avatar_icon, supervisor_id, clocked_in
       FROM users
       WHERE status = 'approved'
       ORDER BY name ASC`
    ),
    env.DB.prepare(`SELECT * FROM objectives WHERE assignee_id = ?1 ORDER BY created_at DESC`).bind(uid),
    env.DB.prepare(`SELECT * FROM submissions WHERE submitter_id = ?1 ORDER BY submitted_at DESC`).bind(uid),
    env.DB.prepare(`SELECT * FROM daily_reports WHERE user_id = ?1 ORDER BY timestamp DESC`).bind(uid),
    env.DB
      .prepare(`SELECT * FROM attendance_records WHERE user_id = ?1 ORDER BY attendance_date DESC, clock_in DESC LIMIT 60`)
      .bind(uid),
    env.DB.prepare(`SELECT * FROM leave_requests WHERE user_id = ?1 ORDER BY requested_at DESC`).bind(uid),
    env.DB.prepare(`SELECT * FROM expense_requests WHERE user_id = ?1 ORDER BY requested_at DESC`).bind(uid),
    env.DB.prepare(`SELECT * FROM early_clockout_requests WHERE user_id = ?1 ORDER BY requested_at DESC`).bind(uid),
    env.DB.prepare(
      `SELECT * FROM chat_messages
       WHERE channel_id IN ('interns-marketing', 'general-strategy')
       ORDER BY timestamp ASC`
    ),
    env.DB.prepare(`SELECT * FROM memos WHERE submitter_id = ?1 ORDER BY created_at DESC`).bind(uid),
    env.DB
      .prepare(
        `SELECT * FROM kanban_tasks
         WHERE assignee_id = ?1 OR LOWER(assignee) = LOWER(?2)
         ORDER BY created_at DESC`
      )
      .bind(uid, uname),
    env.DB.prepare(`SELECT * FROM vault_assets ORDER BY uploaded_at DESC`),
  ]);

  const dirRows = (dirRes.results ?? []) as unknown as UserRow[];

  return jsonResponse({
    ok: true,
    version: currentVersion,
    serverTime: now,
    scope: 'staff',
    data: {
      currentUser: rowToUserProfile(auth.user),
      teamDirectory: dirRows.map(rowToStaffDirectoryEntry),
      objectives: (objectivesRes.results ?? []).map(rowToObjective),
      submissions: (submissionsRes.results ?? []).map(rowToSubmission),
      dailyDrops: (dailyReportsRes.results ?? []).map(rowToDailyDrop),
      attendanceRecords: (attendanceRes.results ?? []).map(rowToAttendance),
      leaveRequests: (leavesRes.results ?? []).map(rowToLeave),
      expenseRequests: (expensesRes.results ?? []).map(rowToExpense),
      earlyClockOutRequests: (earlyRes.results ?? []).map(rowToEarlyClockOut),
      chatMessages: (chatRes.results ?? []).map(rowToChatMessage),
      memos: (memosRes.results ?? []).map(rowToMemo),
      kanbanTasks: (tasksRes.results ?? []).map((r) => rowToKanbanTask(r, false)),
      vaultAssets: (vaultRes.results ?? []).map(rowToVaultAsset),
    },
  });
}
