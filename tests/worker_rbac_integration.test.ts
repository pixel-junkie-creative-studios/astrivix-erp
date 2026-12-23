import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import './helpers/ts_loader.mjs';
import type { Env, ExecutionContext } from '../worker/types';
import type {
  AuditLogEntry,
  DailyDropReport,
  LeaveRequest,
  TeamObjective,
  UserProfile,
  WorkSubmission,
} from '../src/types';

const { createTestWorkerEnv } = await import('./helpers/d1_sqlite_mock');
const { default: worker } = await import('../worker/index');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const ISO_UTC_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

function extractSessionCookie(res: Response): string {
  const setCookie = res.headers.get('Set-Cookie');
  assert.ok(setCookie, 'Expected Set-Cookie header on login response');
  const pair = setCookie.split(';')[0];
  assert.match(pair, /^astrivix_session=/);
  return pair;
}

describe('worker RBAC, auth, isolation, and CEO-to-Staff D1 integration', () => {
  const { sqlite, env, ctx } = createTestWorkerEnv();

  async function callWorker(
    pathname: string,
    init: RequestInit = {},
    opts: { baseUrl?: string; cookie?: string; headers?: Record<string, string> } = {}
  ): Promise<Response> {
    const baseUrl = opts.baseUrl ?? 'http://127.0.0.1:8787';
    const headers = new Headers(init.headers);
    if (opts.cookie) {
      headers.set('Cookie', opts.cookie);
    }
    if (opts.headers) {
      for (const [k, v] of Object.entries(opts.headers)) {
        headers.set(k, v);
      }
    }
    if (init.body && typeof init.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const req = new Request(`${baseUrl}${pathname}`, {
      ...init,
      headers,
    });
    return worker.fetch(req, env as Env, ctx as ExecutionContext);
  }

  async function loginAs(
    identifier: string,
    password: string,
    opts: { baseUrl?: string; ip?: string; xff?: string } = {}
  ): Promise<{ res: Response; cookie: string; user: UserProfile }> {
    const headers: Record<string, string> = {};
    if (opts.ip) headers['CF-Connecting-IP'] = opts.ip;
    if (opts.xff) headers['X-Forwarded-For'] = opts.xff;

    const res = await callWorker(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      },
      { baseUrl: opts.baseUrl, headers }
    );
    assert.equal(res.status, 200, `Login failed for ${identifier}`);
    const body = (await res.json()) as { ok: boolean; user: UserProfile };
    assert.equal(body.ok, true);
    const cookie = extractSessionCookie(res);
    return { res, cookie, user: body.user };
  }

  before(async () => {
    // Verify migration SQL files apply cleanly on SQLite before Worker boot
    const m1 = readFileSync(path.join(ROOT_DIR, 'migrations/0001_init.sql'), 'utf8');
    const m2 = readFileSync(path.join(ROOT_DIR, 'migrations/0002_relational_erp.sql'), 'utf8');
    sqlite.exec(m1);
    sqlite.exec(m2);
  });

  after(() => {
    sqlite.close();
  });

  it('GET /api/health returns 200 with D1 status and security headers', async () => {
    const res = await callWorker('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.equal(res.headers.get('X-Frame-Options'), 'DENY');
    assert.equal(res.headers.get('Cache-Control'), 'no-store');

    const body = (await res.json()) as {
      ok: boolean;
      storage: string;
      version: number;
      serverTime: string;
    };
    assert.equal(body.ok, true);
    assert.equal(body.storage, 'd1');
    assert.ok(body.version >= 1);
    assert.match(body.serverTime, ISO_UTC_REGEX);

    const staticRes = await callWorker('/');
    assert.equal(staticRes.status, 200);
    assert.equal(staticRes.headers.get('X-Frame-Options'), 'DENY');
    assert.match(staticRes.headers.get('Content-Security-Policy') ?? '', /frame-ancestors 'none'/);
  });

  it('rejects unauthenticated access to protected and legacy endpoints with 401', async () => {
    const unauthEndpoints: Array<[string, string]> = [
      ['GET', '/api/auth/me'],
      ['GET', '/api/workspace/state'],
      ['GET', '/api/invoices'],
      ['GET', '/api/customers'],
      ['GET', '/api/leads'],
      ['GET', '/api/audit-logs'],
      ['POST', '/api/users'],
      ['POST', '/api/objectives'],
      ['POST', '/api/attendance/clock-in'],
      ['GET', '/api/sync/state'],
      ['POST', '/api/sync/mutate'],
    ];

    for (const [method, endpoint] of unauthEndpoints) {
      const res = await callWorker(endpoint, { method });
      assert.equal(res.status, 401, `Expected 401 for unauthenticated ${method} ${endpoint}`);
    }
  });

  it('authenticates canonical users with HttpOnly cookies, enforces HTTPS-only Secure flag, and locks out after 8 failures', async () => {
    const romy = await loginAs('007', 'astrivix@007');
    assert.equal(romy.user.employeeId, '007');
    assert.equal(romy.user.role, 'founder');
    assert.equal('password' in romy.user, false);
    assert.equal('passwordHash' in romy.user, false);
    const httpSetCookie = romy.res.headers.get('Set-Cookie') ?? '';
    assert.match(httpSetCookie, /HttpOnly/);
    assert.equal(/;\s*Secure\b/i.test(httpSetCookie), false);

    const akshay = await loginAs('003', 'astrivix@003', { baseUrl: 'https://erp.astrivix.in' });
    assert.equal(akshay.user.employeeId, '003');
    assert.match(akshay.res.headers.get('Set-Cookie') ?? '', /;\s*Secure\b/);

    const munavar = await loginAs('AST-001', 'astrivix@ast001');
    assert.equal(munavar.user.employeeId, 'AST-001');
    assert.equal(munavar.user.role, 'intern');

    // Cross-origin login must be rejected with 403
    const crossOrigin = await callWorker(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ identifier: '007', password: 'astrivix@007' }),
      },
      {
        baseUrl: 'https://erp.astrivix.in',
        headers: { Origin: 'https://evil.example.com' },
      }
    );
    assert.equal(crossOrigin.status, 403);

    // Logout revokes session
    const logoutRes = await callWorker('/api/auth/logout', { method: 'POST' }, { cookie: romy.cookie });
    assert.equal(logoutRes.status, 200);
    assert.match(logoutRes.headers.get('Set-Cookie') ?? '', /Max-Age=0/);
    const afterLogoutMe = await callWorker('/api/auth/me', {}, { cookie: romy.cookie });
    assert.equal(afterLogoutMe.status, 401);

    // 8 failed login attempts on AST-002 from 203.0.113.55 -> 429 lockout
    const attackerIp = '203.0.113.55';
    for (let attempt = 1; attempt <= 7; attempt++) {
      const failRes = await callWorker(
        '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ identifier: 'AST-002', password: 'wrong-password' }),
        },
        { headers: { 'CF-Connecting-IP': attackerIp } }
      );
      assert.equal(failRes.status, 401, `Attempt ${attempt} should return 401`);
    }

    const eighthRes = await callWorker(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ identifier: 'AST-002', password: 'wrong-password' }),
      },
      { headers: { 'CF-Connecting-IP': attackerIp } }
    );
    assert.equal(eighthRes.status, 429);
    assert.equal(eighthRes.headers.get('Retry-After'), '900');

    // Locked IP remains blocked even with correct password
    const lockedGoodRes = await callWorker(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ identifier: 'AST-002', password: 'astrivix@ast002' }),
      },
      { headers: { 'CF-Connecting-IP': attackerIp } }
    );
    assert.equal(lockedGoodRes.status, 429);

    // Different CF-Connecting-IP is not locked (even if X-Forwarded-For spoofs locked IP)
    const otherIpLogin = await loginAs('AST-002', 'astrivix@ast002', {
      ip: '198.51.100.77',
      xff: attackerIp,
    });
    assert.equal(otherIpLogin.user.employeeId, 'AST-002');
  });

  it('enforces strict RBAC (403) for Staff and deterministic /api/sync/* responses', async () => {
    const founder = await loginAs('003', 'astrivix@003');
    const staff = await loginAs('AST-001', 'astrivix@ast001');

    // Staff /api/workspace/state is strictly scoped
    const staffStateRes = await callWorker('/api/workspace/state', {}, { cookie: staff.cookie });
    assert.equal(staffStateRes.status, 200);
    const staffState = (await staffStateRes.json()) as {
      ok: boolean;
      scope: string;
      data: Record<string, unknown>;
    };
    assert.equal(staffState.scope, 'staff');
    for (const forbiddenKey of [
      'customers',
      'leads',
      'invoices',
      'campaigns',
      'auditLogs',
      'devices',
      'users',
      'invites',
      'approvalRequests',
    ]) {
      assert.equal(forbiddenKey in staffState.data, false, `Staff state must omit ${forbiddenKey}`);
    }
    const dir = staffState.data.teamDirectory as Array<Record<string, unknown>>;
    assert.ok(Array.isArray(dir) && dir.length >= 5);
    for (const member of dir) {
      assert.equal('email' in member, false);
      assert.equal('customEmail' in member, false);
      assert.equal('phone' in member, false);
      assert.equal('passwordHash' in member, false);
    }
    const staffTasks = staffState.data.kanbanTasks as Array<Record<string, unknown>>;
    for (const t of staffTasks) {
      assert.equal('budget' in t, false, 'Staff tasks must strip budget');
    }

    // Staff hitting Founder-only endpoints -> 403
    const forbiddenForStaff: Array<[string, string, unknown?]> = [
      ['GET', '/api/invoices'],
      ['POST', '/api/invoices', { num: '# X', status: 'Draft', amount: '₹1000', company: 'X' }],
      ['GET', '/api/customers'],
      ['POST', '/api/customers', { name: 'X', contactPerson: 'Y', tier: 'SMB' }],
      ['GET', '/api/leads'],
      ['POST', '/api/leads', { companyName: 'X' }],
      ['GET', '/api/audit-logs'],
      ['GET', '/api/users'],
      [
        'POST',
        '/api/users',
        {
          name: 'Rogue',
          email: 'rogue@astrivix.in',
          role: 'founder',
          designation: 'Fake',
          department: 'Ops',
        },
      ],
      ['GET', '/api/invites'],
      ['POST', '/api/invites', { name: 'X', email: 'x@astrivix.in', role: 'intern', designation: 'Intern' }],
      ['GET', '/api/approvals'],
      ['GET', '/api/campaigns'],
      ['GET', '/api/sync/devices'],
      ['POST', '/api/objectives', { title: 'T', description: 'Desc', assigneeId: 'user-ast-001', dueDate: '2026-12-30' }],
      ['POST', '/api/hunter/scan', {}],
      ['POST', '/api/hunter/generate-pitch', { prospect: { companyName: 'Acme' } }],
      ['GET', '/api/sync/state'],
      ['POST', '/api/sync/mutate', {}],
    ];

    for (const [method, endpoint, body] of forbiddenForStaff) {
      const res = await callWorker(
        endpoint,
        {
          method,
          ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        },
        { cookie: staff.cookie }
      );
      assert.equal(res.status, 403, `Expected 403 for Staff ${method} ${endpoint}`);
    }

    // Legacy /api/sync/* returns 410 Gone for Founder
    const founderSyncState = await callWorker('/api/sync/state', {}, { cookie: founder.cookie });
    const founderSyncMutate = await callWorker(
      '/api/sync/mutate',
      { method: 'POST', body: '{}' },
      { cookie: founder.cookie }
    );
    assert.equal(founderSyncState.status, 410);
    assert.equal(founderSyncMutate.status, 410);
  });

  it('enforces Staff-to-Staff isolation on objectives, deliverables, and submissions', async () => {
    const founder = await loginAs('003', 'astrivix@003');
    const ast1 = await loginAs('AST-001', 'astrivix@ast001');
    const ast2 = await loginAs('AST-002', 'astrivix@ast002');

    // AST-001 cannot update AST-002's objective (obj-2)
    const crossObjRes = await callWorker(
      '/api/objectives/obj-2/status',
      { method: 'PATCH', body: JSON.stringify({ status: 'in_progress' }) },
      { cookie: ast1.cookie }
    );
    assert.equal(crossObjRes.status, 403);

    // AST-001 cannot approve their own objective (obj-1)
    const selfApproveRes = await callWorker(
      '/api/objectives/obj-1/status',
      { method: 'PATCH', body: JSON.stringify({ status: 'approved' }) },
      { cookie: ast1.cookie }
    );
    assert.equal(selfApproveRes.status, 403);

    // AST-001 cannot submit a deliverable against AST-002's objective
    const crossSubRes = await callWorker(
      '/api/submissions',
      {
        method: 'POST',
        body: JSON.stringify({
          objectiveId: 'obj-2',
          submitterId: 'user-ast-002',
          title: 'Spoofed submission',
          notes: 'Should be rejected',
        }),
      },
      { cookie: ast1.cookie }
    );
    assert.equal(crossSubRes.status, 403);

    // AST-002 uploads a valid PDF deliverable
    const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a]);
    const form = new FormData();
    form.append('file', new File([pdfBytes], 'ast2-hooks.pdf', { type: 'application/pdf' }));
    const uploadRes = await callWorker(
      '/api/deliverables/upload',
      { method: 'POST', body: form },
      { cookie: ast2.cookie }
    );
    assert.equal(uploadRes.status, 201);
    const uploadBody = (await uploadRes.json()) as { ok: boolean; id: string; url: string };
    assert.equal(uploadBody.ok, true);

    // AST-001 attempting to download AST-002's deliverable -> 403
    const ast1Download = await callWorker(`/api/deliverables/${uploadBody.id}`, {}, { cookie: ast1.cookie });
    assert.equal(ast1Download.status, 403);

    // Founder downloading AST-002's deliverable -> 200 with attachment & nosniff
    const founderDownload = await callWorker(`/api/deliverables/${uploadBody.id}`, {}, { cookie: founder.cookie });
    assert.equal(founderDownload.status, 200);
    assert.match(founderDownload.headers.get('Content-Disposition') ?? '', /^attachment; filename=/);
    assert.equal(founderDownload.headers.get('X-Content-Type-Options'), 'nosniff');
    const downloadedBytes = new Uint8Array(await founderDownload.arrayBuffer());
    assert.deepEqual(downloadedBytes, pdfBytes);
  });

  it('blocks pending_approval users from /api/workspace/state with 403 while /api/auth/me returns 200', async () => {
    const founder = await loginAs('007', 'astrivix@007');
    const createRes = await callWorker(
      '/api/users',
      {
        method: 'POST',
        body: JSON.stringify({
          employeeId: 'AST-099',
          name: 'Pending Applicant',
          email: 'pending99@astrivix.in',
          role: 'intern',
          designation: 'Intern',
          department: 'Marketing',
          password: 'pendingUser!99',
        }),
      },
      { cookie: founder.cookie }
    );
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as { user: UserProfile };

    const patchRes = await callWorker(
      `/api/users/${created.user.id}`,
      { method: 'PATCH', body: JSON.stringify({ status: 'pending_approval' }) },
      { cookie: founder.cookie }
    );
    assert.equal(patchRes.status, 200);

    const pendingLogin = await loginAs('AST-099', 'pendingUser!99');
    const meRes = await callWorker('/api/auth/me', {}, { cookie: pendingLogin.cookie });
    assert.equal(meRes.status, 200);
    const meBody = (await meRes.json()) as { user: UserProfile };
    assert.equal(meBody.user.status, 'pending_approval');

    const stateRes = await callWorker('/api/workspace/state', {}, { cookie: pendingLogin.cookie });
    assert.equal(stateRes.status, 403);
  });

  it('completes full CEO-to-Staff round-trip with AST-004 onboarding, report-gated clock-out, approvals, and UTC audit logs', async () => {
    const founder = await loginAs('003', 'astrivix@003');

    // 1. Founder creates AST-004 with Idempotency-Key (verify replay)
    const idemKey = `create-ast-004-${Date.now()}`;
    const createAst4Init: RequestInit = {
      method: 'POST',
      body: JSON.stringify({
        employeeId: 'AST-004',
        name: 'Diya Nair',
        email: 'diya.nair@astrivix.in',
        role: 'marketing_exec',
        designation: 'Performance Marketing Exec',
        department: 'Marketing',
        password: 'astrivix@ast004',
        supervisorId: 'user-akshay',
      }),
    };
    const createAst4Res = await callWorker('/api/users', createAst4Init, {
      cookie: founder.cookie,
      headers: { 'Idempotency-Key': idemKey },
    });
    assert.equal(createAst4Res.status, 201);
    const replayRes = await callWorker('/api/users', createAst4Init, {
      cookie: founder.cookie,
      headers: { 'Idempotency-Key': idemKey },
    });
    assert.equal(replayRes.status, 201);
    assert.equal(replayRes.headers.get('X-Idempotency-Replay'), 'true');

    // 2. Founder assigns a new Objective to AST-001
    const objRes = await callWorker(
      '/api/objectives',
      {
        method: 'POST',
        body: JSON.stringify({
          title: 'DDCC Clinic December Meta Hooks',
          description: 'Produce 5 reel scripts and upload creative brief.',
          assigneeId: 'user-ast-001',
          dueDate: '2026-12-28',
        }),
      },
      { cookie: founder.cookie }
    );
    assert.equal(objRes.status, 201);
    const objBody = (await objRes.json()) as { objective: TeamObjective };

    // 3. AST-001 logs in, sees the Objective, clocks in, gets 409 needs_report on clock-out
    const ast1 = await loginAs('AST-001', 'astrivix@ast001');
    const ast1StateRes = await callWorker('/api/workspace/state', {}, { cookie: ast1.cookie });
    assert.equal(ast1StateRes.status, 200);
    const ast1State = (await ast1StateRes.json()) as {
      data: { objectives: TeamObjective[] };
    };
    assert.ok(ast1State.data.objectives.some((o) => o.id === objBody.objective.id));

    const clockInRes = await callWorker('/api/attendance/clock-in', { method: 'POST' }, { cookie: ast1.cookie });
    assert.equal(clockInRes.status, 200);

    const blockedOutRes = await callWorker('/api/attendance/clock-out', { method: 'POST' }, { cookie: ast1.cookie });
    assert.equal(blockedOutRes.status, 409);
    const blockedOutBody = (await blockedOutRes.json()) as { ok: boolean; reason: string };
    assert.equal(blockedOutBody.ok, false);
    assert.equal(blockedOutBody.reason, 'needs_report');

    // 4. AST-001 uploads deliverable PDF, submits deliverable, submits daily report, submits leave
    const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
    const uploadForm = new FormData();
    uploadForm.append('file', new File([pdfBytes], 'ddcc-hooks.pdf', { type: 'application/pdf' }));
    const upRes = await callWorker(
      '/api/deliverables/upload',
      { method: 'POST', body: uploadForm },
      { cookie: ast1.cookie }
    );
    assert.equal(upRes.status, 201);
    const upBody = (await upRes.json()) as { url: string };

    const subRes = await callWorker(
      '/api/submissions',
      {
        method: 'POST',
        body: JSON.stringify({
          objectiveId: objBody.objective.id,
          title: 'DDCC Hooks Script Pack v1',
          deliverableUrl: upBody.url,
          notes: 'All 5 hooks formatted for Meta Reels.',
        }),
      },
      { cookie: ast1.cookie }
    );
    assert.equal(subRes.status, 201);
    const subBody = (await subRes.json()) as { submission: WorkSubmission };
    assert.equal(subBody.submission.submitterId, 'user-ast-001');

    const reportRes = await callWorker(
      '/api/daily-reports',
      {
        method: 'POST',
        body: JSON.stringify({
          wins: 'Completed DDCC Clinic December Meta Hooks script pack.',
          blockers: 'None.',
          planTomorrow: 'Prepare Peekaboo Q1 creative angles.',
          tags: ['DDCC Clinic', 'Meta'],
        }),
      },
      { cookie: ast1.cookie }
    );
    assert.equal(reportRes.status, 201);
    const reportBody = (await reportRes.json()) as { report: DailyDropReport };
    assert.match(reportBody.report.timestamp, ISO_UTC_REGEX);

    const leaveRes = await callWorker(
      '/api/leaves',
      {
        method: 'POST',
        body: JSON.stringify({
          leaveType: 'pto',
          startDate: '2026-12-29',
          endDate: '2026-12-30',
          reason: 'Family function',
        }),
      },
      { cookie: ast1.cookie }
    );
    assert.equal(leaveRes.status, 201);
    const leaveBody = (await leaveRes.json()) as { leaveRequest: LeaveRequest };

    // 5. Clock-out now succeeds cleanly
    const clockOutRes = await callWorker('/api/attendance/clock-out', { method: 'POST' }, { cookie: ast1.cookie });
    assert.equal(clockOutRes.status, 200);
    const clockOutBody = (await clockOutRes.json()) as {
      ok: boolean;
      clockedIn: boolean;
      clockOutTime: string;
    };
    assert.equal(clockOutBody.ok, true);
    assert.equal(clockOutBody.clockedIn, false);
    assert.match(clockOutBody.clockOutTime, ISO_UTC_REGEX);

    // 6. Founder approves submission & leave, verifies audit_logs UTC ISO-8601 entries
    const approveSub = await callWorker(
      `/api/submissions/${subBody.submission.id}/review`,
      { method: 'POST', body: JSON.stringify({ status: 'approved', reviewNote: 'Strong hooks!' }) },
      { cookie: founder.cookie }
    );
    assert.equal(approveSub.status, 200);

    const approveLeave = await callWorker(
      `/api/leaves/${leaveBody.leaveRequest.id}/review`,
      { method: 'POST', body: JSON.stringify({ status: 'approved' }) },
      { cookie: founder.cookie }
    );
    assert.equal(approveLeave.status, 200);

    const auditRes = await callWorker('/api/audit-logs', {}, { cookie: founder.cookie });
    assert.equal(auditRes.status, 200);
    const auditBody = (await auditRes.json()) as { ok: boolean; auditLogs: AuditLogEntry[] };
    assert.ok(auditBody.auditLogs.length >= 6);
    for (const entry of auditBody.auditLogs) {
      assert.match(entry.timestamp, ISO_UTC_REGEX);
    }
    assert.ok(auditBody.auditLogs.some((a) => a.entityId === subBody.submission.id && a.action === 'approved'));
    assert.ok(auditBody.auditLogs.some((a) => a.entityId === 'user-ast-001' && a.action === 'clock_out'));

    // 7. New member AST-004 logs in cleanly and sees staff-scoped workspace
    const ast4 = await loginAs('AST-004', 'astrivix@ast004');
    assert.equal(ast4.user.employeeId, 'AST-004');
    const ast4State = await callWorker('/api/workspace/state', {}, { cookie: ast4.cookie });
    assert.equal(ast4State.status, 200);
    const ast4StateJson = (await ast4State.json()) as { scope: string };
    assert.equal(ast4StateJson.scope, 'staff');
  });
});
