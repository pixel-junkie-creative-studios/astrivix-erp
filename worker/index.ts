import type { Env, ExecutionContext } from './types';
import {
  applySecurityHeaders,
  authenticateRequest,
  checkCsrfOrigin,
  jsonResponse,
} from './security';
import { ensureSchemaAndSeed } from './seed';
import {
  handleHealth,
  handleLogin,
  handleLogout,
  handleMe,
  handleWorkspaceState,
} from './routes/auth';
import {
  handleApprovalsRoute,
  handleAuditLogsRoute,
  handleCampaignsRoute,
  handleCustomersRoute,
  handleHunterGeneratePitch,
  handleHunterScan,
  handleInvitesRoute,
  handleInvoicesRoute,
  handleLeadsRoute,
  handleLegacySyncGone,
  handleSyncDevicesRoute,
  handleUsersRoute,
} from './routes/admin';
import {
  handleAttendanceRoute,
  handleChatRoute,
  handleDailyReportsRoute,
  handleDeliverableDownload,
  handleDeliverablesUpload,
  handleEarlyClockOutsRoute,
  handleExpensesRoute,
  handleLeavesRoute,
  handleMemosRoute,
  handleObjectivesRoute,
  handleSubmissionsRoute,
  handleTasksRoute,
  handleVaultRoute,
} from './routes/workspace';

function matchPath(pathname: string, prefix: string): { matched: boolean; id?: string; subAction?: string } {
  if (pathname === prefix) {
    return { matched: true };
  }
  if (!pathname.startsWith(`${prefix}/`)) {
    return { matched: false };
  }
  const rest = pathname.slice(prefix.length + 1);
  const parts = rest.split('/').filter(Boolean);
  if (parts.length === 1) {
    return { matched: true, id: decodeURIComponent(parts[0]) };
  }
  if (parts.length === 2) {
    return { matched: true, id: decodeURIComponent(parts[0]), subAction: decodeURIComponent(parts[1]) };
  }
  return { matched: false };
}

const worker = {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    void ctx;
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (!pathname.startsWith('/api/')) {
      const assetRes = await env.ASSETS.fetch(request);
      return applySecurityHeaders(assetRes, false);
    }

    if (request.method === 'OPTIONS') {
      return applySecurityHeaders(new Response(null, { status: 204 }), true);
    }

    const csrfErr = checkCsrfOrigin(request);
    if (csrfErr) {
      return csrfErr;
    }

    try {
      await ensureSchemaAndSeed(env.DB);

      // Public endpoints
      if (pathname === '/api/health' && request.method === 'GET') {
        return await handleHealth(env);
      }
      if (pathname === '/api/auth/login' && request.method === 'POST') {
        return await handleLogin(request, env);
      }
      if (pathname === '/api/auth/logout' && request.method === 'POST') {
        return await handleLogout(request, env);
      }

      // Authenticated session check (401 if missing/expired/revoked)
      const auth = await authenticateRequest(request, env.DB);
      if (!auth) {
        return jsonResponse({ ok: false, error: 'Unauthorized: Valid session required.' }, 401);
      }

      if (pathname === '/api/auth/me' && request.method === 'GET') {
        return await handleMe(auth);
      }

      // All operational routes require approved status (403 otherwise)
      if (auth.user.status !== 'approved') {
        return jsonResponse(
          { ok: false, error: 'Forbidden: Account is pending approval or rejected.' },
          403
        );
      }

      if (pathname === '/api/workspace/state' && request.method === 'GET') {
        return await handleWorkspaceState(request, env, auth);
      }

      // Legacy /api/sync/* deterministic contract
      if (pathname === '/api/sync/state' || pathname === '/api/sync/mutate') {
        return await handleLegacySyncGone(auth);
      }
      if (pathname === '/api/sync/devices') {
        return await handleSyncDevicesRoute(request, env, auth);
      }

      // Admin / Founder routes
      const usersMatch = matchPath(pathname, '/api/users');
      if (usersMatch.matched && !usersMatch.subAction) {
        return await handleUsersRoute(request, env, auth, usersMatch.id);
      }

      if (pathname === '/api/invites') {
        return await handleInvitesRoute(request, env, auth);
      }

      const approvalsMatch = matchPath(pathname, '/api/approvals');
      if (approvalsMatch.matched) {
        return await handleApprovalsRoute(request, env, auth, approvalsMatch.id, approvalsMatch.subAction);
      }

      const customersMatch = matchPath(pathname, '/api/customers');
      if (customersMatch.matched && !customersMatch.subAction) {
        return await handleCustomersRoute(request, env, auth, customersMatch.id);
      }

      const leadsMatch = matchPath(pathname, '/api/leads');
      if (leadsMatch.matched && !leadsMatch.subAction) {
        return await handleLeadsRoute(request, env, auth, leadsMatch.id);
      }

      const invoicesMatch = matchPath(pathname, '/api/invoices');
      if (invoicesMatch.matched && !invoicesMatch.subAction) {
        return await handleInvoicesRoute(request, env, auth, invoicesMatch.id);
      }

      if (pathname === '/api/campaigns') {
        return await handleCampaignsRoute(request, env, auth);
      }

      if (pathname === '/api/audit-logs') {
        return await handleAuditLogsRoute(request, env, auth);
      }

      if (pathname === '/api/hunter/scan' && request.method === 'POST') {
        return await handleHunterScan(request, auth);
      }

      if (pathname === '/api/hunter/generate-pitch' && request.method === 'POST') {
        return await handleHunterGeneratePitch(request, auth);
      }

      // Workspace & Staff-scoped routes
      const objectivesMatch = matchPath(pathname, '/api/objectives');
      if (objectivesMatch.matched) {
        return await handleObjectivesRoute(request, env, auth, objectivesMatch.id, objectivesMatch.subAction);
      }

      const submissionsMatch = matchPath(pathname, '/api/submissions');
      if (submissionsMatch.matched) {
        return await handleSubmissionsRoute(request, env, auth, submissionsMatch.id, submissionsMatch.subAction);
      }

      const dailyReportsMatch = matchPath(pathname, '/api/daily-reports');
      if (dailyReportsMatch.matched) {
        return await handleDailyReportsRoute(request, env, auth, dailyReportsMatch.id, dailyReportsMatch.subAction);
      }

      if (pathname === '/api/attendance/clock-in') {
        return await handleAttendanceRoute(request, env, auth, 'clock-in');
      }
      if (pathname === '/api/attendance/clock-out') {
        return await handleAttendanceRoute(request, env, auth, 'clock-out');
      }

      const leavesMatch = matchPath(pathname, '/api/leaves');
      if (leavesMatch.matched) {
        return await handleLeavesRoute(request, env, auth, leavesMatch.id, leavesMatch.subAction);
      }

      const expensesMatch = matchPath(pathname, '/api/expenses');
      if (expensesMatch.matched) {
        return await handleExpensesRoute(request, env, auth, expensesMatch.id, expensesMatch.subAction);
      }

      const earlyMatch = matchPath(pathname, '/api/early-clockouts');
      if (earlyMatch.matched) {
        return await handleEarlyClockOutsRoute(request, env, auth, earlyMatch.id, earlyMatch.subAction);
      }

      const chatMatch = matchPath(pathname, '/api/chat/messages');
      if (chatMatch.matched) {
        return await handleChatRoute(request, env, auth, chatMatch.id, chatMatch.subAction);
      }

      const memosMatch = matchPath(pathname, '/api/memos');
      if (memosMatch.matched) {
        return await handleMemosRoute(request, env, auth, memosMatch.id, memosMatch.subAction);
      }

      const tasksMatch = matchPath(pathname, '/api/tasks');
      if (tasksMatch.matched && !tasksMatch.subAction) {
        return await handleTasksRoute(request, env, auth, tasksMatch.id);
      }

      if (pathname === '/api/vault') {
        return await handleVaultRoute(request, env, auth);
      }

      if (pathname === '/api/deliverables/upload') {
        return await handleDeliverablesUpload(request, env, auth);
      }

      const deliverableMatch = matchPath(pathname, '/api/deliverables');
      if (deliverableMatch.matched && deliverableMatch.id && !deliverableMatch.subAction && request.method === 'GET') {
        return await handleDeliverableDownload(env, auth, deliverableMatch.id);
      }

      return jsonResponse({ ok: false, error: 'Not found' }, 404);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Internal server error';
      return jsonResponse({ ok: false, error: message }, 500);
    }
  },
};

export default worker;
