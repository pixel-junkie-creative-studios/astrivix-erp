import {
  validateApprovalReviewInput,
  validateCampaignInput,
  validateCreateInviteInput,
  validateCreateUserInput,
  validateCustomerInput,
  validateInvoiceInput,
  validateLeadInput,
  validateUpdateUserInput,
} from '../../src/lib/validation';
import type { AuditFieldChange, ClientHunterLead, CustomerRecord, InvoiceRecord } from '../../src/types';
import type { AuthenticatedContext, D1PreparedStatement, Env, UserRow } from '../types';
import { hashPassword, jsonResponse } from '../security';
import {
  buildRavenChatStatement,
  commitAtomicBatch,
  handleIdempotency,
  newId,
  normalizeClientKey,
  resolveInvoiceAmounts,
  rowToApprovalRequest,
  rowToAuditLog,
  rowToCampaign,
  rowToCustomer,
  rowToInvite,
  rowToInvoice,
  rowToLead,
  rowToUserProfile,
  utcNowIso,
  utcTodayDate,
} from '../db';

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

export async function handleUsersRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  userIdParam?: string
): Promise<Response> {
  const denied = requireFounder(auth);
  if (denied) return denied;

  const method = request.method.toUpperCase();

  if (!userIdParam && method === 'GET') {
    const res = await env.DB.prepare(`SELECT * FROM users ORDER BY joined_at ASC, name ASC`).all();
    const rows = (res.results ?? []) as unknown as UserRow[];
    return jsonResponse({ ok: true, users: rows.map(rowToUserProfile) });
  }

  if (!userIdParam && method === 'POST') {
    return handleIdempotency(env.DB, request, auth.user.id, 'POST:/api/users', async () => {
      const parsedJson = await parseJson(request);
      if (!parsedJson.ok) return { status: 400, body: { ok: false, error: 'Invalid JSON body.' } };

      const v = validateCreateUserInput(parsedJson.data);
      if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };

      const allUsers = await env.DB.prepare(`SELECT employee_id, email FROM users`).all<{
        employee_id: string;
        email: string;
      }>();

      let empId = v.data.employeeId;
      if (!empId) {
        let maxAst = 3;
        for (const r of allUsers.results ?? []) {
          const match = /^AST-(\d+)$/i.exec(r.employee_id);
          if (match) {
            const num = Number(match[1]);
            if (num > maxAst) maxAst = num;
          }
        }
        empId = `AST-${String(maxAst + 1).padStart(3, '0')}`;
      }

      const duplicate = (allUsers.results ?? []).find(
        (u) => u.employee_id.toLowerCase() === empId!.toLowerCase() || u.email.toLowerCase() === v.data.email
      );
      if (duplicate) {
        return { status: 409, body: { ok: false, error: 'Employee ID or email already exists.' } };
      }

      const rawPassword =
        v.data.password || `astrivix@${empId.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
      const passwordHash = await hashPassword(rawPassword);
      const id = newId('user');
      const now = utcNowIso();
      const today = utcTodayDate();
      const avatarIcon =
        v.data.avatarIcon ||
        (v.data.role === 'founder' ? 'advisory' : v.data.role === 'developer' ? 'systems' : 'marketing');

      const stmt = env.DB
        .prepare(
          `INSERT INTO users (
             id, employee_id, name, email, custom_email, phone, role, designation, department,
             avatar_icon, status, joined_at, is_verified, is_co_founder, supervisor_id,
             password_hash, clocked_in, clock_in_time, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 'approved', ?11, 1, ?12, ?13, ?14, 0, NULL, ?15, ?16)`
        )
        .bind(
          id,
          empId,
          v.data.name,
          v.data.email,
          v.data.customEmail ?? v.data.email,
          v.data.phone ?? null,
          v.data.role,
          v.data.designation,
          v.data.department,
          avatarIcon,
          today,
          v.data.role === 'founder' ? 1 : 0,
          v.data.supervisorId ?? null,
          passwordHash,
          now,
          now
        );

      const version = await commitAtomicBatch(env.DB, [stmt], {
        actor: auth.user,
        entityType: 'member',
        entityId: id,
        entityLabel: `${v.data.name} (${empId})`,
        action: 'created',
        summary: `Added team member ${v.data.name} (${empId}) as ${v.data.designation}`,
      });

      const created = await env.DB.prepare(`SELECT * FROM users WHERE id = ?1`).bind(id).first<UserRow>();
      return {
        status: 201,
        body: { ok: true, version, user: created ? rowToUserProfile(created) : null },
      };
    });
  }

  if (userIdParam && method === 'PATCH') {
    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateUpdateUserInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existing = await env.DB.prepare(`SELECT * FROM users WHERE id = ?1 LIMIT 1`)
      .bind(userIdParam)
      .first<UserRow>();
    if (!existing) return jsonResponse({ ok: false, error: 'User not found.' }, 404);

    const sets: string[] = [];
    const binds: unknown[] = [];
    const changes: AuditFieldChange[] = [];

    const addUpdate = (col: string, val: unknown, auditField?: string, prevVal?: unknown) => {
      binds.push(val);
      sets.push(`${col} = ?${binds.length}`);
      if (auditField && String(prevVal ?? '') !== String(val ?? '')) {
        changes.push({ field: auditField, from: String(prevVal ?? ''), to: String(val ?? '') });
      }
    };

    if (v.data.name !== undefined) addUpdate('name', v.data.name, 'name', existing.name);
    if (v.data.email !== undefined) {
      const dupEmail = await env.DB
        .prepare(`SELECT id FROM users WHERE LOWER(email) = LOWER(?1) AND id != ?2 LIMIT 1`)
        .bind(v.data.email, userIdParam)
        .first<{ id: string }>();
      if (dupEmail) {
        return jsonResponse({ ok: false, error: 'Email already exists.' }, 409);
      }
      addUpdate('email', v.data.email, 'email', existing.email);
    }
    if (v.data.customEmail !== undefined) addUpdate('custom_email', v.data.customEmail);
    if (v.data.phone !== undefined) addUpdate('phone', v.data.phone);
    if (v.data.role !== undefined) {
      if (existing.role === 'founder' && v.data.role !== 'founder') {
        const otherFounder = await env.DB
          .prepare(`SELECT id FROM users WHERE role = 'founder' AND id != ?1 LIMIT 1`)
          .bind(userIdParam)
          .first<{ id: string }>();
        if (!otherFounder) {
          return jsonResponse({ ok: false, error: 'Cannot demote the last Founder account.' }, 409);
        }
      }
      addUpdate('role', v.data.role, 'role', existing.role);
      addUpdate('is_co_founder', v.data.role === 'founder' ? 1 : 0);
    }
    if (v.data.designation !== undefined) addUpdate('designation', v.data.designation, 'designation', existing.designation);
    if (v.data.department !== undefined) addUpdate('department', v.data.department, 'department', existing.department);
    if (v.data.avatarIcon !== undefined) addUpdate('avatar_icon', v.data.avatarIcon);
    if (v.data.status !== undefined) addUpdate('status', v.data.status, 'status', existing.status);
    if (v.data.supervisorId !== undefined) addUpdate('supervisor_id', v.data.supervisorId, 'supervisorId', existing.supervisor_id);
    if (v.data.password !== undefined) {
      const pwdHash = await hashPassword(v.data.password);
      addUpdate('password_hash', pwdHash);
      changes.push({ field: 'password', from: '[redacted]', to: '[rotated]' });
    }

    if (sets.length === 0) {
      return jsonResponse({ ok: false, error: 'No valid fields to update.' }, 400);
    }

    const now = utcNowIso();
    binds.push(now);
    sets.push(`updated_at = ?${binds.length}`);
    binds.push(userIdParam);
    const idPlaceholder = `?${binds.length}`;

    const stmt = env.DB
      .prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ${idPlaceholder}`)
      .bind(...binds);

    const stmts: D1PreparedStatement[] = [stmt];
    const shouldRevokeSessions =
      v.data.status === 'rejected' ||
      v.data.password !== undefined ||
      (v.data.role !== undefined && v.data.role !== existing.role);
    if (shouldRevokeSessions) {
      stmts.push(
        env.DB
          .prepare(`UPDATE sessions SET revoked_at = ?1 WHERE user_id = ?2 AND revoked_at IS NULL`)
          .bind(now, userIdParam)
      );
    }

    const version = await commitAtomicBatch(env.DB, stmts, {
      actor: auth.user,
      entityType: 'member',
      entityId: userIdParam,
      entityLabel: `${v.data.name || existing.name} (${existing.employee_id})`,
      action: 'updated',
      summary: `Updated team member ${v.data.name || existing.name}`,
      changes,
    });

    const updated = await env.DB.prepare(`SELECT * FROM users WHERE id = ?1`).bind(userIdParam).first<UserRow>();
    return jsonResponse({
      ok: true,
      version,
      user: updated ? rowToUserProfile(updated) : null,
    });
  }

  if (userIdParam && method === 'DELETE') {
    if (userIdParam === auth.user.id) {
      return jsonResponse({ ok: false, error: 'Cannot delete your own active Founder account.' }, 400);
    }
    const existing = await env.DB.prepare(`SELECT * FROM users WHERE id = ?1 LIMIT 1`)
      .bind(userIdParam)
      .first<UserRow>();
    if (!existing) return jsonResponse({ ok: false, error: 'User not found.' }, 404);

    if (existing.role === 'founder' || existing.is_co_founder === 1) {
      const founderCnt = await env.DB
        .prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'founder' OR is_co_founder = 1`)
        .first<{ cnt: number }>();
      if (Number(founderCnt?.cnt ?? 0) <= 1) {
        return jsonResponse({ ok: false, error: 'Cannot delete the last Founder account.' }, 400);
      }
    }

    const now = utcNowIso();
    const version = await commitAtomicBatch(
      env.DB,
      [
        env.DB
          .prepare(`UPDATE sessions SET revoked_at = ?1 WHERE user_id = ?2 AND revoked_at IS NULL`)
          .bind(now, userIdParam),
        env.DB.prepare(`DELETE FROM users WHERE id = ?1`).bind(userIdParam),
      ],
      {
        actor: auth.user,
        entityType: 'member',
        entityId: userIdParam,
        entityLabel: `${existing.name} (${existing.employee_id})`,
        action: 'deleted',
        summary: `Removed team member ${existing.name} (${existing.employee_id}) and revoked active sessions`,
      }
    );

    return jsonResponse({ ok: true, version });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleInvitesRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext
): Promise<Response> {
  const denied = requireFounder(auth);
  if (denied) return denied;

  const method = request.method.toUpperCase();
  if (method === 'GET') {
    const res = await env.DB.prepare(`SELECT * FROM team_invites ORDER BY created_at DESC`).all();
    return jsonResponse({ ok: true, invites: (res.results ?? []).map(rowToInvite) });
  }

  if (method === 'POST') {
    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateCreateInviteInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const empId = v.data.employeeId || `AST-${Math.floor(100 + Math.random() * 900)}`;
    const firstWord = v.data.name.split(/\s+/)[0].toUpperCase().replace(/[^A-Z0-9]/g, '') || 'TEAM';
    const inviteCode = `AX-${empId}-${firstWord}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
    const inviteLink = `https://astrivix.in/verify?code=${encodeURIComponent(inviteCode)}`;
    const id = newId('inv');
    const createdAt = utcTodayDate();

    const version = await commitAtomicBatch(
      env.DB,
      [
        env.DB
          .prepare(
            `INSERT INTO team_invites (
               id, name, email, employee_id, role, designation, invite_code, invite_link, status, created_at
             ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'sent', ?9)`
          )
          .bind(id, v.data.name, v.data.email, empId, v.data.role, v.data.designation, inviteCode, inviteLink, createdAt),
      ],
      {
        actor: auth.user,
        entityType: 'member',
        entityId: id,
        entityLabel: `${v.data.name} (${empId})`,
        action: 'created',
        summary: `Issued team invite ${inviteCode} for ${v.data.name}`,
      }
    );

    const row = await env.DB.prepare(`SELECT * FROM team_invites WHERE id = ?1`).bind(id).first();
    return jsonResponse({ ok: true, version, invite: row ? rowToInvite(row) : null }, 201);
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleApprovalsRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  approvalId?: string,
  action?: string
): Promise<Response> {
  const denied = requireFounder(auth);
  if (denied) return denied;

  const method = request.method.toUpperCase();

  if (!approvalId && method === 'GET') {
    const res = await env.DB.prepare(`SELECT * FROM approval_requests ORDER BY requested_at DESC`).all();
    return jsonResponse({ ok: true, approvals: (res.results ?? []).map(rowToApprovalRequest) });
  }

  if (approvalId && action === 'review' && method === 'POST') {
    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateApprovalReviewInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existing = await env.DB
      .prepare(`SELECT * FROM approval_requests WHERE id = ?1 LIMIT 1`)
      .bind(approvalId)
      .first();
    if (!existing) return jsonResponse({ ok: false, error: 'Approval request not found.' }, 404);

    const finalRole = v.data.reassignRole || String(existing.requested_role);
    const now = utcNowIso();
    const stmts: D1PreparedStatement[] = [
      env.DB
        .prepare(`UPDATE approval_requests SET status = ?1, reassigned_role = ?2 WHERE id = ?3`)
        .bind(v.data.status, v.data.reassignRole ?? null, approvalId),
    ];

    if (v.data.status === 'approved') {
      stmts.push(
        env.DB
          .prepare(
            `UPDATE users SET status = 'approved', role = ?1, is_verified = 1, updated_at = ?2 WHERE id = ?3`
          )
          .bind(finalRole, now, String(existing.user_id))
      );
    } else {
      stmts.push(
        env.DB
          .prepare(`UPDATE users SET status = 'rejected', updated_at = ?1 WHERE id = ?2`)
          .bind(now, String(existing.user_id))
      );
      stmts.push(
        env.DB
          .prepare(`UPDATE sessions SET revoked_at = ?1 WHERE user_id = ?2 AND revoked_at IS NULL`)
          .bind(now, String(existing.user_id))
      );
    }

    const version = await commitAtomicBatch(env.DB, stmts, {
      actor: auth.user,
      entityType: 'member',
      entityId: String(existing.user_id),
      entityLabel: String(existing.applicant_name),
      action: v.data.status === 'approved' ? 'approved' : 'rejected',
      summary: `${v.data.status === 'approved' ? 'Approved' : 'Rejected'} onboarding request for ${existing.applicant_name} (${finalRole})`,
    });

    const updated = await env.DB.prepare(`SELECT * FROM approval_requests WHERE id = ?1`).bind(approvalId).first();
    return jsonResponse({
      ok: true,
      version,
      approval: updated ? rowToApprovalRequest(updated) : null,
    });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleCustomersRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  customerId?: string
): Promise<Response> {
  const denied = requireFounder(auth);
  if (denied) return denied;

  const method = request.method.toUpperCase();

  if (!customerId && method === 'GET') {
    const res = await env.DB.prepare(`SELECT * FROM customers ORDER BY created_at DESC`).all();
    return jsonResponse({ ok: true, customers: (res.results ?? []).map(rowToCustomer) });
  }

  if (!customerId && method === 'POST') {
    return handleIdempotency(env.DB, request, auth.user.id, 'POST:/api/customers', async () => {
      const parsedJson = await parseJson(request);
      if (!parsedJson.ok) return { status: 400, body: { ok: false, error: 'Invalid JSON body.' } };
      const v = validateCustomerInput(parsedJson.data, false);
      if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };

      const id = newId('cust');
      const now = utcNowIso();
      const company = v.data.company || v.data.name!;
      const initials =
        v.data.initials ||
        company
          .split(/\s+/)
          .map((w) => w[0] || '')
          .join('')
          .toUpperCase()
          .slice(0, 2) ||
        'AX';
      const openPipeline = v.data.openPipeline || '₹0';
      const workScope = v.data.workScope || 'Retainer & Growth Services';
      const joinedMonth = v.data.joinedMonth || 'Current';

      const stmts: D1PreparedStatement[] = [
        env.DB
          .prepare(
            `INSERT INTO customers (
               id, name, contact_person, role, company, initials, open_pipeline, work_scope,
               last_contact, tier, score, email, phone, starred, joined_month, created_at, updated_at
             ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17)`
          )
          .bind(
            id,
            v.data.name!,
            v.data.contactPerson!,
            v.data.role || 'Client Partner',
            company,
            initials,
            openPipeline,
            workScope,
            v.data.lastContact || utcTodayDate(),
            v.data.tier || 'SMB',
            v.data.score ?? 85,
            v.data.email || '',
            v.data.phone || '',
            v.data.starred ? 1 : 0,
            joinedMonth,
            now,
            now
          ),
      ];

      // Sync linked Deal & Invoice if none exist for this company
      const clientKey = normalizeClientKey(company);
      if (clientKey) {
        const existingLead = await env.DB
          .prepare(`SELECT id FROM leads WHERE LOWER(TRIM(company_name)) = ?1 LIMIT 1`)
          .bind(clientKey)
          .first();
        if (!existingLead) {
          stmts.push(
            env.DB
              .prepare(
                `INSERT INTO leads (
                   id, company_name, signal_source, detected_friction, decision_maker,
                   estimated_budget, outbound_status, last_activity, entered_by, crm_stage, created_at, updated_at
                 ) VALUES (?1, ?2, 'Customer Directory', ?3, ?4, ?5, 'Deal Active', 'Synced from Customer Directory', ?6, 'won', ?7, ?8)`
              )
              .bind(newId('lead'), company, workScope, v.data.contactPerson!, openPipeline, auth.user.name, now, now)
          );
        }

        const existingInv = await env.DB
          .prepare(`SELECT id FROM invoices WHERE LOWER(TRIM(company)) = ?1 LIMIT 1`)
          .bind(clientKey)
          .first();
        if (!existingInv) {
          const cntRow = await env.DB.prepare(`SELECT COUNT(*) AS cnt FROM invoices`).first<{ cnt: number }>();
          const nextNum = `# AST-INV-${String(Number(cntRow?.cnt ?? 0) + 1).padStart(3, '0')}`;
          stmts.push(
            env.DB
              .prepare(
                `INSERT INTO invoices (
                   id, num, due, status, amount, paid_amount, company, client, role, items_json, created_at, updated_at
                 ) VALUES (?1, ?2, ?3, 'Active Review', ?4, '₹0', ?5, ?6, ?7, ?8, ?9, ?10)`
              )
              .bind(
                newId('inv'),
                nextNum,
                `${joinedMonth} Billing`,
                openPipeline,
                company,
                v.data.contactPerson!,
                v.data.role || 'Retainer',
                JSON.stringify([{ desc: workScope, amount: openPipeline }]),
                now,
                now
              )
          );
        }
      }

      const version = await commitAtomicBatch(env.DB, stmts, {
        actor: auth.user,
        entityType: 'customer',
        entityId: id,
        entityLabel: company,
        action: 'created',
        summary: `Created customer ${company} (${v.data.tier || 'SMB'})`,
      });

      const created = await env.DB.prepare(`SELECT * FROM customers WHERE id = ?1`).bind(id).first();
      return {
        status: 201,
        body: { ok: true, version, customer: created ? rowToCustomer(created) : null },
      };
    });
  }

  if (customerId && method === 'PATCH') {
    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateCustomerInput(parsedJson.data, true);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existingRow = await env.DB.prepare(`SELECT * FROM customers WHERE id = ?1 LIMIT 1`)
      .bind(customerId)
      .first();
    if (!existingRow) return jsonResponse({ ok: false, error: 'Customer not found.' }, 404);
    const prev = rowToCustomer(existingRow);

    const next: CustomerRecord = { ...prev, ...v.data };
    const now = utcNowIso();
    const stmts: D1PreparedStatement[] = [
      env.DB
        .prepare(
          `UPDATE customers SET
             name = ?1, contact_person = ?2, role = ?3, company = ?4, initials = ?5,
             open_pipeline = ?6, work_scope = ?7, last_contact = ?8, tier = ?9, score = ?10,
             email = ?11, phone = ?12, starred = ?13, joined_month = ?14, updated_at = ?15
           WHERE id = ?16`
        )
        .bind(
          next.name,
          next.contactPerson,
          next.role,
          next.company,
          next.initials,
          next.openPipeline,
          next.workScope,
          next.lastContact,
          next.tier,
          next.score,
          next.email,
          next.phone,
          next.starred ? 1 : 0,
          next.joinedMonth,
          now,
          customerId
        ),
    ];

    // Sync linked leads & invoices
    const prevKeys = Array.from(
      new Set([normalizeClientKey(prev.company), normalizeClientKey(prev.name)].filter(Boolean))
    );
    if (prevKeys.length > 0) {
      const targetCompany = next.company || next.name;
      for (const pk of prevKeys) {
        stmts.push(
          env.DB
            .prepare(
              `UPDATE leads SET
                 company_name = ?1, decision_maker = ?2, estimated_budget = ?3,
                 detected_friction = ?4, last_activity = 'Synced from Customer Directory', updated_at = ?5
               WHERE LOWER(TRIM(company_name)) = ?6`
            )
            .bind(targetCompany, next.contactPerson, next.openPipeline, next.workScope, now, pk)
        );
      }

      const linkedInvoices = await env.DB
        .prepare(
          `SELECT * FROM invoices WHERE LOWER(TRIM(company)) IN (${prevKeys.map((_, i) => `?${i + 1}`).join(', ')})`
        )
        .bind(...prevKeys)
        .all();

      for (const invRaw of linkedInvoices.results ?? []) {
        const inv = rowToInvoice(invRaw);
        const nextAmount = v.data.openPipeline !== undefined ? next.openPipeline : inv.amount;
        const resolved = resolveInvoiceAmounts(nextAmount, inv.paidAmount, inv.status);
        const nextItems =
          inv.items.length === 1
            ? [{ desc: v.data.workScope ? next.workScope : inv.items[0].desc, amount: resolved.amount }]
            : inv.items;

        stmts.push(
          env.DB
            .prepare(
              `UPDATE invoices SET
                 company = ?1, client = ?2, role = ?3, amount = ?4, paid_amount = ?5,
                 status = ?6, items_json = ?7, updated_at = ?8
               WHERE id = ?9`
            )
            .bind(
              targetCompany,
              next.contactPerson || inv.client,
              next.role || inv.role,
              resolved.amount,
              resolved.paidAmount,
              resolved.status,
              JSON.stringify(nextItems),
              now,
              inv.id
            )
        );
      }
    }

    const changes: AuditFieldChange[] = (Object.keys(v.data) as (keyof CustomerRecord)[])
      .filter((k) => prev[k] !== next[k])
      .map((k) => ({ field: String(k), from: String(prev[k] ?? ''), to: String(next[k] ?? '') }));

    const version = await commitAtomicBatch(env.DB, stmts, {
      actor: auth.user,
      entityType: 'customer',
      entityId: customerId,
      entityLabel: next.company || next.name,
      action: 'updated',
      summary: `Updated customer ${next.company || next.name}`,
      changes,
    });

    return jsonResponse({ ok: true, version, customer: next });
  }

  if (customerId && method === 'DELETE') {
    const existingRow = await env.DB.prepare(`SELECT * FROM customers WHERE id = ?1 LIMIT 1`)
      .bind(customerId)
      .first();
    if (!existingRow) return jsonResponse({ ok: false, error: 'Customer not found.' }, 404);
    const prev = rowToCustomer(existingRow);

    const stmts: D1PreparedStatement[] = [
      env.DB.prepare(`DELETE FROM customers WHERE id = ?1`).bind(customerId),
    ];

    const prevKeys = Array.from(
      new Set([normalizeClientKey(prev.company), normalizeClientKey(prev.name)].filter(Boolean))
    );
    for (const pk of prevKeys) {
      stmts.push(env.DB.prepare(`DELETE FROM leads WHERE LOWER(TRIM(company_name)) = ?1`).bind(pk));
      stmts.push(env.DB.prepare(`DELETE FROM invoices WHERE LOWER(TRIM(company)) = ?1`).bind(pk));
    }

    const version = await commitAtomicBatch(env.DB, stmts, {
      actor: auth.user,
      entityType: 'customer',
      entityId: customerId,
      entityLabel: prev.company || prev.name,
      action: 'deleted',
      summary: `Deleted customer ${prev.company || prev.name} and linked records`,
    });

    return jsonResponse({ ok: true, version });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleLeadsRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  leadId?: string
): Promise<Response> {
  const denied = requireFounder(auth);
  if (denied) return denied;

  const method = request.method.toUpperCase();

  if (!leadId && method === 'GET') {
    const res = await env.DB.prepare(`SELECT * FROM leads ORDER BY created_at DESC`).all();
    return jsonResponse({ ok: true, leads: (res.results ?? []).map(rowToLead) });
  }

  if (!leadId && method === 'POST') {
    return handleIdempotency(env.DB, request, auth.user.id, 'POST:/api/leads', async () => {
      const parsedJson = await parseJson(request);
      if (!parsedJson.ok) return { status: 400, body: { ok: false, error: 'Invalid JSON body.' } };
      const v = validateLeadInput(parsedJson.data, false);
      if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };

      const id = newId('lead');
      const now = utcNowIso();
      const budget = v.data.estimatedBudget || '₹0';
      const isZeroBudget =
        !budget ||
        budget.includes('₹0') ||
        budget.toLowerCase().includes('zero') ||
        budget.toLowerCase().includes('free');
      const verdict =
        v.data.seat12SkepticVerdict || (isZeroBudget ? 'Flagged: Tire-Kicker' : 'Passed Veto');

      const stmt = env.DB
        .prepare(
          `INSERT INTO leads (
             id, company_name, signal_source, detected_friction, decision_maker, contact_email, contact_phone,
             estimated_budget, seat12_skeptic_verdict, outbound_circle, outbound_status, last_activity,
             entered_by, crm_stage, deal_readiness_score, qualification_notes, recommended_action, created_at, updated_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19)`
        )
        .bind(
          id,
          v.data.companyName!,
          v.data.signalSource || 'Direct Pipeline',
          v.data.detectedFriction || 'Digital growth & conversion audit',
          v.data.decisionMaker || 'Executive Contact',
          v.data.contactEmail ?? null,
          v.data.contactPhone ?? null,
          budget,
          verdict,
          v.data.outboundCircle ?? null,
          v.data.outboundStatus || 'Drafted',
          now,
          auth.user.name,
          v.data.crmStage || 'prospect',
          v.data.dealReadinessScore ?? null,
          v.data.qualificationNotes ?? null,
          v.data.recommendedAction ?? null,
          now,
          now
        );

      const version = await commitAtomicBatch(env.DB, [stmt], {
        actor: auth.user,
        entityType: 'deal',
        entityId: id,
        entityLabel: v.data.companyName!,
        action: 'created',
        summary: `Added deal for ${v.data.companyName} (${budget})`,
      });

      const created = await env.DB.prepare(`SELECT * FROM leads WHERE id = ?1`).bind(id).first();
      return {
        status: 201,
        body: { ok: true, version, lead: created ? rowToLead(created) : null },
      };
    });
  }

  if (leadId && method === 'PATCH') {
    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateLeadInput(parsedJson.data, true);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existingRow = await env.DB.prepare(`SELECT * FROM leads WHERE id = ?1 LIMIT 1`).bind(leadId).first();
    if (!existingRow) return jsonResponse({ ok: false, error: 'Lead not found.' }, 404);
    const prev = rowToLead(existingRow);

    const now = utcNowIso();
    const next: ClientHunterLead = { ...prev, ...v.data, lastActivity: now };
    const stmts: D1PreparedStatement[] = [
      env.DB
        .prepare(
          `UPDATE leads SET
             company_name = ?1, signal_source = ?2, detected_friction = ?3, decision_maker = ?4,
             contact_email = ?5, contact_phone = ?6, estimated_budget = ?7, seat12_skeptic_verdict = ?8,
             outbound_circle = ?9, outbound_status = ?10, last_activity = ?11, crm_stage = ?12,
             deal_readiness_score = ?13, qualification_notes = ?14, recommended_action = ?15, updated_at = ?16
           WHERE id = ?17`
        )
        .bind(
          next.companyName,
          next.signalSource,
          next.detectedFriction,
          next.decisionMaker,
          next.contactEmail ?? null,
          next.contactPhone ?? null,
          next.estimatedBudget,
          next.seat12SkepticVerdict ?? null,
          next.outboundCircle ?? null,
          next.outboundStatus,
          next.lastActivity,
          next.crmStage ?? null,
          next.dealReadinessScore ?? null,
          next.qualificationNotes ?? null,
          next.recommendedAction ?? null,
          now,
          leadId
        ),
    ];

    const prevKey = normalizeClientKey(prev.companyName);
    if (
      prevKey &&
      (v.data.companyName !== undefined ||
        v.data.decisionMaker !== undefined ||
        v.data.estimatedBudget !== undefined ||
        v.data.detectedFriction !== undefined)
    ) {
      stmts.push(
        env.DB
          .prepare(
            `UPDATE customers SET
               company = ?1, name = ?1, contact_person = ?2, open_pipeline = ?3, work_scope = ?4, updated_at = ?5
             WHERE LOWER(TRIM(company)) = ?6 OR LOWER(TRIM(name)) = ?6`
          )
          .bind(next.companyName, next.decisionMaker, next.estimatedBudget, next.detectedFriction, now, prevKey)
      );

      const invRows = await env.DB
        .prepare(`SELECT * FROM invoices WHERE LOWER(TRIM(company)) = ?1`)
        .bind(prevKey)
        .all();
      for (const invRaw of invRows.results ?? []) {
        const inv = rowToInvoice(invRaw);
        const nextAmount = v.data.estimatedBudget ?? inv.amount;
        const resolved = resolveInvoiceAmounts(nextAmount, inv.paidAmount, inv.status);
        const nextItems =
          inv.items.length === 1 ? [{ ...inv.items[0], amount: resolved.amount }] : inv.items;
        stmts.push(
          env.DB
            .prepare(
              `UPDATE invoices SET
                 company = ?1, client = ?2, amount = ?3, paid_amount = ?4, status = ?5, items_json = ?6, updated_at = ?7
               WHERE id = ?8`
            )
            .bind(
              next.companyName,
              next.decisionMaker,
              resolved.amount,
              resolved.paidAmount,
              resolved.status,
              JSON.stringify(nextItems),
              now,
              inv.id
            )
        );
      }
    }

    const changes: AuditFieldChange[] = (Object.keys(v.data) as (keyof ClientHunterLead)[])
      .filter((k) => prev[k] !== next[k])
      .map((k) => ({ field: String(k), from: String(prev[k] ?? ''), to: String(next[k] ?? '') }));

    const version = await commitAtomicBatch(env.DB, stmts, {
      actor: auth.user,
      entityType: 'deal',
      entityId: leadId,
      entityLabel: next.companyName,
      action: 'updated',
      summary: `Updated deal ${next.companyName}`,
      changes,
    });

    return jsonResponse({ ok: true, version, lead: next });
  }

  if (leadId && method === 'DELETE') {
    const existingRow = await env.DB.prepare(`SELECT * FROM leads WHERE id = ?1 LIMIT 1`).bind(leadId).first();
    if (!existingRow) return jsonResponse({ ok: false, error: 'Lead not found.' }, 404);
    const prev = rowToLead(existingRow);

    const version = await commitAtomicBatch(
      env.DB,
      [env.DB.prepare(`DELETE FROM leads WHERE id = ?1`).bind(leadId)],
      {
        actor: auth.user,
        entityType: 'deal',
        entityId: leadId,
        entityLabel: prev.companyName,
        action: 'deleted',
        summary: `Deleted deal ${prev.companyName}`,
      }
    );
    return jsonResponse({ ok: true, version });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleInvoicesRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext,
  invoiceId?: string
): Promise<Response> {
  const denied = requireFounder(auth);
  if (denied) return denied;

  const method = request.method.toUpperCase();

  if (!invoiceId && method === 'GET') {
    const res = await env.DB.prepare(`SELECT * FROM invoices ORDER BY created_at DESC`).all();
    return jsonResponse({ ok: true, invoices: (res.results ?? []).map(rowToInvoice) });
  }

  if (!invoiceId && method === 'POST') {
    return handleIdempotency(env.DB, request, auth.user.id, 'POST:/api/invoices', async () => {
      const parsedJson = await parseJson(request);
      if (!parsedJson.ok) return { status: 400, body: { ok: false, error: 'Invalid JSON body.' } };
      const v = validateInvoiceInput(parsedJson.data, false);
      if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };

      const resolved = resolveInvoiceAmounts(v.data.amount!, v.data.paidAmount, v.data.status || 'Draft');
      const id = newId('inv');
      const now = utcNowIso();
      const items = v.data.items && v.data.items.length > 0 ? v.data.items : [{ desc: v.data.role || 'Retainer', amount: resolved.amount }];

      const stmts: D1PreparedStatement[] = [
        env.DB
          .prepare(
            `INSERT INTO invoices (
               id, num, due, status, amount, paid_amount, company, client, role, items_json, created_at, updated_at
             ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)`
          )
          .bind(
            id,
            v.data.num!,
            v.data.due || 'Current Billing',
            resolved.status,
            resolved.amount,
            resolved.paidAmount,
            v.data.company!,
            v.data.client || v.data.company!,
            v.data.role || 'Retainer',
            JSON.stringify(items),
            now,
            now
          ),
      ];

      if (resolved.status === 'Paid') {
        stmts.push(
          buildRavenChatStatement(
            env.DB,
            `[ERP · Finance] Invoice ${v.data.num} (${v.data.company}) settled in full — ${resolved.amount}. Logged by ${auth.user.name}.`
          )
        );
      }

      const version = await commitAtomicBatch(env.DB, stmts, {
        actor: auth.user,
        entityType: 'invoice',
        entityId: id,
        entityLabel: `${v.data.num} · ${v.data.company}`,
        action: resolved.status === 'Paid' ? 'paid' : 'created',
        summary: `Created invoice ${v.data.num} for ${v.data.company} (${resolved.amount}, ${resolved.status})`,
      });

      const created = await env.DB.prepare(`SELECT * FROM invoices WHERE id = ?1`).bind(id).first();
      return {
        status: 201,
        body: { ok: true, version, invoice: created ? rowToInvoice(created) : null },
      };
    });
  }

  if (invoiceId && method === 'PATCH') {
    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateInvoiceInput(parsedJson.data, true);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const existingRow = await env.DB.prepare(`SELECT * FROM invoices WHERE id = ?1 LIMIT 1`).bind(invoiceId).first();
    if (!existingRow) return jsonResponse({ ok: false, error: 'Invoice not found.' }, 404);
    const prev = rowToInvoice(existingRow);

    const mergedAmount = v.data.amount ?? prev.amount;
    const mergedPaid = v.data.paidAmount ?? prev.paidAmount;
    const mergedStatus = v.data.status ?? prev.status;
    const resolved = resolveInvoiceAmounts(mergedAmount, mergedPaid, mergedStatus);

    const next: InvoiceRecord = {
      ...prev,
      ...v.data,
      amount: resolved.amount,
      paidAmount: resolved.paidAmount,
      status: resolved.status,
    };

    const now = utcNowIso();
    const stmts: D1PreparedStatement[] = [
      env.DB
        .prepare(
          `UPDATE invoices SET
             num = ?1, due = ?2, status = ?3, amount = ?4, paid_amount = ?5,
             company = ?6, client = ?7, role = ?8, items_json = ?9, updated_at = ?10
           WHERE id = ?11`
        )
        .bind(
          next.num,
          next.due,
          next.status,
          next.amount,
          next.paidAmount ?? '₹0',
          next.company,
          next.client,
          next.role,
          JSON.stringify(next.items),
          now,
          invoiceId
        ),
    ];

    const prevKey = normalizeClientKey(prev.company);
    if (
      prevKey &&
      (v.data.company !== undefined || v.data.client !== undefined || v.data.amount !== undefined)
    ) {
      stmts.push(
        env.DB
          .prepare(
            `UPDATE customers SET
               company = ?1, name = ?1, contact_person = ?2, open_pipeline = ?3, updated_at = ?4
             WHERE LOWER(TRIM(company)) = ?5 OR LOWER(TRIM(name)) = ?5`
          )
          .bind(next.company, next.client, next.amount, now, prevKey)
      );
      stmts.push(
        env.DB
          .prepare(
            `UPDATE leads SET
               company_name = ?1, decision_maker = ?2, estimated_budget = ?3, updated_at = ?4
             WHERE LOWER(TRIM(company_name)) = ?5`
          )
          .bind(next.company, next.client, next.amount, now, prevKey)
      );
    }

    const becamePaid = prev.status !== 'Paid' && next.status === 'Paid';
    if (becamePaid) {
      stmts.push(
        buildRavenChatStatement(
          env.DB,
          `[ERP · Finance] Invoice ${next.num} (${next.company}) marked Paid — ${next.amount} settled. Authorized by ${auth.user.name}.`
        )
      );
    }

    const changes: AuditFieldChange[] = (['status', 'amount', 'paidAmount', 'due', 'company'] as const)
      .filter((k) => prev[k] !== next[k])
      .map((k) => ({ field: k, from: String(prev[k] ?? ''), to: String(next[k] ?? '') }));

    const version = await commitAtomicBatch(env.DB, stmts, {
      actor: auth.user,
      entityType: 'invoice',
      entityId: invoiceId,
      entityLabel: `${next.num} · ${next.company}`,
      action: becamePaid ? 'paid' : 'updated',
      summary: becamePaid
        ? `Marked invoice ${next.num} (${next.company}) as Paid (${next.amount})`
        : `Updated invoice ${next.num} (${next.company})`,
      changes,
    });

    return jsonResponse({ ok: true, version, invoice: next });
  }

  if (invoiceId && method === 'DELETE') {
    const existingRow = await env.DB.prepare(`SELECT * FROM invoices WHERE id = ?1 LIMIT 1`).bind(invoiceId).first();
    if (!existingRow) return jsonResponse({ ok: false, error: 'Invoice not found.' }, 404);
    const prev = rowToInvoice(existingRow);

    const version = await commitAtomicBatch(
      env.DB,
      [env.DB.prepare(`DELETE FROM invoices WHERE id = ?1`).bind(invoiceId)],
      {
        actor: auth.user,
        entityType: 'invoice',
        entityId: invoiceId,
        entityLabel: `${prev.num} · ${prev.company}`,
        action: 'deleted',
        summary: `Deleted invoice ${prev.num} (${prev.company})`,
      }
    );
    return jsonResponse({ ok: true, version });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleCampaignsRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext
): Promise<Response> {
  const denied = requireFounder(auth);
  if (denied) return denied;

  const method = request.method.toUpperCase();
  if (method === 'GET') {
    const res = await env.DB.prepare(`SELECT * FROM campaigns ORDER BY id ASC`).all();
    return jsonResponse({ ok: true, campaigns: (res.results ?? []).map(rowToCampaign) });
  }

  if (method === 'POST') {
    const parsedJson = await parseJson(request);
    if (!parsedJson.ok) return parsedJson.res;
    const v = validateCampaignInput(parsedJson.data);
    if (!v.ok) return jsonResponse({ ok: false, error: v.error }, 400);

    const id = newId('camp');
    const version = await commitAtomicBatch(
      env.DB,
      [
        env.DB
          .prepare(
            `INSERT INTO campaigns (id, name, platform, daily_spend, total_spend, roas, conversions, ctr, status)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`
          )
          .bind(
            id,
            v.data.name,
            v.data.platform,
            v.data.dailySpend,
            v.data.totalSpend,
            v.data.roas,
            v.data.conversions,
            v.data.ctr,
            v.data.status
          ),
      ]
    );
    const created = await env.DB.prepare(`SELECT * FROM campaigns WHERE id = ?1`).bind(id).first();
    return jsonResponse({ ok: true, version, campaign: created ? rowToCampaign(created) : null }, 201);
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}

export async function handleAuditLogsRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext
): Promise<Response> {
  const denied = requireFounder(auth);
  if (denied) return denied;
  if (request.method.toUpperCase() !== 'GET') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
  }
  const res = await env.DB.prepare(`SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 250`).all();
  return jsonResponse({ ok: true, auditLogs: (res.results ?? []).map(rowToAuditLog) });
}

export async function handleSyncDevicesRoute(
  request: Request,
  env: Env,
  auth: AuthenticatedContext
): Promise<Response> {
  const denied = requireFounder(auth);
  if (denied) return denied;
  if (request.method.toUpperCase() !== 'GET') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
  }
  const result = await env.DB
    .prepare(`SELECT device_id, employee_id, ip_address, user_agent, last_seen FROM device_sessions ORDER BY last_seen DESC`)
    .all();
  const devices = result.results ?? [];
  return jsonResponse({ ok: true, devices, count: devices.length });
}

export async function handleLegacySyncGone(auth: AuthenticatedContext): Promise<Response> {
  if (!auth.isFounder) {
    return jsonResponse({ ok: false, error: 'Forbidden: Legacy sync endpoint disabled.' }, 403);
  }
  return jsonResponse(
    {
      ok: false,
      error: 'Legacy /api/sync/* endpoint retired (410 Gone). Use /api/workspace/state and domain endpoints.',
    },
    410
  );
}

export async function handleHunterScan(
  request: Request,
  auth: AuthenticatedContext
): Promise<Response> {
  const denied = requireFounder(auth);
  if (denied) return denied;

  const parsedJson = await parseJson(request);
  const body = parsedJson.ok && parsedJson.data && typeof parsedJson.data === 'object'
    ? (parsedJson.data as { niche?: string; city?: string; auditTechnical?: boolean })
    : {};

  const niche = typeof body.niche === 'string' && body.niche.trim() ? body.niche.trim() : 'Healthcare & Growth';
  const city = typeof body.city === 'string' && body.city.trim() ? body.city.trim() : 'Kochi / Bangalore';
  const auditTechnical = body.auditTechnical !== false;

  const leads = [
    {
      id: 'lead-gmap-101',
      companyName: 'Apex HealthTech Global',
      category: `${niche} (Digital Health & Clinical SaaS)`,
      city,
      website: 'https://apexhealth.ae',
      phone: '+971 4 312 8890',
      rating: 4.1,
      reviewsCount: 164,
      detectedFriction: 'Customer reviews cite frequent mobile booking crashes and slow intake pages.',
      technicalAudit: {
        loadTimeSec: 4.8,
        sslValid: true,
        missingHeaders: ['Content-Security-Policy', 'Strict-Transport-Security'],
        bounceRiskPercent: 42,
        score: 58,
      },
      hiringSignal: 'Active posting for Growth Marketing Lead open for 60 days.',
      estimatedBudget: '₹1,45,000',
      decisionMaker: 'Tariq Al-Mansoor (Managing Partner)',
      dealScore: 92,
      recommendedRetainerTier: 'Tier 3: Executive Partner (₹1,50,000/mo)',
      status: 'Ready for Pitch' as const,
    },
    {
      id: 'lead-gmap-102',
      companyName: 'Zephyr Retail & Hospitality',
      category: `${niche} (Consumer Brand)`,
      city,
      website: 'https://zephyrhospitality.in',
      phone: '+91 80 4455 6677',
      rating: 3.9,
      reviewsCount: 88,
      detectedFriction: 'Laggy mobile booking flow and missing Meta pixel conversion API tracking.',
      technicalAudit: {
        loadTimeSec: 5.4,
        sslValid: true,
        missingHeaders: ['X-Frame-Options', 'Content-Security-Policy'],
        bounceRiskPercent: 54,
        score: 46,
      },
      hiringSignal: 'Recruiting Performance Marketer & Social Media Strategist.',
      estimatedBudget: '₹85,000',
      decisionMaker: 'Kavita Menon (Head of Operations)',
      dealScore: 86,
      recommendedRetainerTier: 'Tier 2: Scale Retainer (₹85,000/mo)',
      status: 'Ready for Pitch' as const,
    },
  ];

  return jsonResponse({
    ok: true,
    success: true,
    query: { niche, city, auditTechnical },
    count: leads.length,
    leads,
    stats: {
      totalScraped: leads.length,
      avgLoadTime: '5.1s',
      verifiedBudgets: '₹2,30,000',
      highIntentDeals: leads.filter((r) => r.dealScore >= 85).length,
    },
    engine: 'Astrivix Worker Signal Scanner',
    timestamp: utcNowIso(),
  });
}

export async function handleHunterGeneratePitch(
  request: Request,
  auth: AuthenticatedContext
): Promise<Response> {
  const denied = requireFounder(auth);
  if (denied) return denied;

  const parsedJson = await parseJson(request);
  if (!parsedJson.ok) return parsedJson.res;
  const body = parsedJson.data as {
    prospect?: {
      companyName?: string;
      decisionMaker?: string;
      detectedFriction?: string;
      estimatedBudget?: string;
    };
  };

  if (!body?.prospect?.companyName) {
    return jsonResponse({ ok: false, error: 'Missing required prospect companyName.' }, 400);
  }

  const company = body.prospect.companyName.trim();
  const contact = body.prospect.decisionMaker?.trim() || 'Team';
  const friction = body.prospect.detectedFriction?.trim() || 'mobile lead-capture latency and ad conversion drop-off';
  const budget = body.prospect.estimatedBudget?.trim() || '₹45,000/mo';

  const senderSig =
    auth.user.employee_id === '007'
      ? 'Romy Roy — Co-Founder & Head of Operations, Astrivix (romy.ops@astrivix.in)'
      : 'Akshay Kamal — Co-Founder & Head of Growth, Astrivix (akshay.bde@astrivix.in)';

  return jsonResponse({
    ok: true,
    success: true,
    pitch: {
      emailSubject: `${company}: fixing ${friction.slice(0, 48)}`,
      emailBody: `Hi ${contact},\n\nWe audited ${company}'s acquisition flow and spotted ${friction}.\n\nAstrivix deploys high-converting Meta/Google creative loops paired with sub-second mobile landing pages. Based on your scope (${budget}), we can ship a measurable pilot in 14 days.\n\nOpen to a 10-minute walkthrough this week?\n\n${senderSig}`,
      whatsappMessage: `Hi ${contact}, noticed ${company} has strong demand but ${friction}. We put together a 2-slide conversion teardown for your team — worth sending over?`,
      recommendedRetainerTier: budget,
      dealScore: 88,
      pitchPoints: [
        `Directly resolves: ${friction}`,
        'Creative + funnel deployment within 14 days',
        `Aligned with ${budget} monthly retainer scope`,
      ],
    },
    engine: 'Astrivix Growth Pitch Engine',
    timestamp: utcNowIso(),
  });
}
