import type {
  AdCampaign,
  ApprovalRequest,
  AttendanceRecord,
  AuditLogEntry,
  ChatMessage,
  ClientHunterLead,
  CustomerRecord,
  DailyDropReport,
  DirectMemo,
  EarlyClockOutRequest,
  ExpenseRequest,
  InvoiceRecord,
  KanbanTask,
  LeaveRequest,
  MemoCategory,
  MemoPriority,
  MemoStatus,
  ObjectiveStatus,
  Role,
  StaffDirectoryEntry,
  TaskStatus,
  TeamInvite,
  TeamObjective,
  UserProfile,
  UserStatus,
  VaultAsset,
  WorkSubmission,
} from '@/types';

const DEVICE_ID_STORAGE_KEY = 'astrivix_device_id';
let fallbackDeviceId: string | null = null;

export function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'ssr-device';
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    if (!fallbackDeviceId) {
      fallbackDeviceId = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }
    return fallbackDeviceId;
  }
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface ApiResult<T = unknown> {
  ok: boolean;
  status: number;
  error?: string;
  reason?: string;
  data?: T;
}

export interface WorkspaceStateData {
  currentUser: UserProfile;
  users?: UserProfile[];
  teamDirectory: StaffDirectoryEntry[];
  customers?: CustomerRecord[];
  leads?: ClientHunterLead[];
  invoices?: InvoiceRecord[];
  objectives: TeamObjective[];
  submissions: WorkSubmission[];
  dailyDrops: DailyDropReport[];
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  expenseRequests: ExpenseRequest[];
  earlyClockOutRequests: EarlyClockOutRequest[];
  chatMessages: ChatMessage[];
  memos: DirectMemo[];
  kanbanTasks: KanbanTask[];
  vaultAssets: VaultAsset[];
  campaigns?: AdCampaign[];
  invites?: TeamInvite[];
  approvalRequests?: ApprovalRequest[];
  auditLogs?: AuditLogEntry[];
  devices?: Array<{
    device_id: string;
    employee_id: string;
    ip_address: string | null;
    user_agent: string | null;
    last_seen: string;
  }>;
}

export interface WorkspaceStateResponse {
  ok: boolean;
  version: number;
  unchanged?: boolean;
  serverTime: string;
  scope: 'founder' | 'staff';
  data?: WorkspaceStateData;
}

export interface UploadedDeliverableInfo {
  id: string;
  url: string;
  name: string;
  size: string;
  sizeBytes: number;
  type: string;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  idempotencyKey?: string;
}

async function apiRequest<T>(path: string, opts: RequestOptions = {}): Promise<ApiResult<T>> {
  const method = opts.method ?? 'GET';
  const isMutation = method === 'POST' || method === 'PATCH' || method === 'DELETE';

  const headers: Record<string, string> = {
    'X-Device-Id': getOrCreateDeviceId(),
  };

  if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (isMutation) {
    headers['Idempotency-Key'] = opts.idempotencyKey || generateIdempotencyKey();
  }

  try {
    const res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      cache: 'no-store',
      signal: opts.signal,
    });

    let json: Record<string, unknown> | null = null;
    try {
      json = (await res.json()) as Record<string, unknown>;
    } catch {
      json = null;
    }

    if (!res.ok || json?.ok === false) {
      return {
        ok: false,
        status: res.status,
        error:
          (typeof json?.error === 'string' && json.error) ||
          `Request failed with status ${res.status}`,
        reason: typeof json?.reason === 'string' ? json.reason : undefined,
        data: (json as T) ?? undefined,
      };
    }

    return {
      ok: true,
      status: res.status,
      data: json as T,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { ok: false, status: 0, error: 'Request aborted', reason: 'aborted' };
    }
    return {
      ok: false,
      status: 0,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export const erpApi = {
  // Auth & Workspace State
  getMe(signal?: AbortSignal) {
    return apiRequest<{ ok: boolean; user: UserProfile }>('/api/auth/me', { signal });
  },

  login(identifier: string, password: string) {
    return apiRequest<{ ok: boolean; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: { identifier, password, deviceId: getOrCreateDeviceId() },
    });
  },

  logout() {
    return apiRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
  },

  getWorkspaceState(sinceVersion?: number, signal?: AbortSignal) {
    const query =
      typeof sinceVersion === 'number' && Number.isFinite(sinceVersion) && sinceVersion > 0
        ? `?sinceVersion=${sinceVersion}`
        : '';
    return apiRequest<WorkspaceStateResponse>(`/api/workspace/state${query}`, { signal });
  },

  // Team Roster & Approvals (Founder)
  createTeamMember(payload: {
    employeeId?: string;
    name: string;
    email: string;
    customEmail?: string;
    phone?: string;
    role: Role;
    designation: string;
    department: string;
    avatarIcon?: string;
    supervisorId?: string;
    password?: string;
  }) {
    return apiRequest<{ ok: boolean; version: number; user: UserProfile | null }>('/api/users', {
      method: 'POST',
      body: payload,
    });
  },

  updateTeamMember(
    userId: string,
    patch: {
      name?: string;
      email?: string;
      customEmail?: string;
      phone?: string;
      role?: Role;
      designation?: string;
      department?: string;
      avatarIcon?: string;
      status?: UserStatus;
      supervisorId?: string | null;
      password?: string;
    }
  ) {
    return apiRequest<{ ok: boolean; version: number; user: UserProfile | null }>(
      `/api/users/${encodeURIComponent(userId)}`,
      { method: 'PATCH', body: patch }
    );
  },

  deleteTeamMember(userId: string) {
    return apiRequest<{ ok: boolean; version: number }>(
      `/api/users/${encodeURIComponent(userId)}`,
      { method: 'DELETE' }
    );
  },

  createInvite(payload: {
    name: string;
    email: string;
    employeeId?: string;
    role: Role;
    designation: string;
  }) {
    return apiRequest<{ ok: boolean; version: number; invite: TeamInvite | null }>('/api/invites', {
      method: 'POST',
      body: payload,
    });
  },

  reviewApproval(approvalId: string, status: 'approved' | 'rejected', reassignRole?: Role) {
    return apiRequest<{ ok: boolean; version: number; approval: ApprovalRequest | null }>(
      `/api/approvals/${encodeURIComponent(approvalId)}/review`,
      { method: 'POST', body: { status, ...(reassignRole ? { reassignRole } : {}) } }
    );
  },

  // Customers (Founder)
  createCustomer(payload: Omit<CustomerRecord, 'id'>) {
    return apiRequest<{ ok: boolean; version: number; customer: CustomerRecord | null }>('/api/customers', {
      method: 'POST',
      body: payload,
    });
  },

  updateCustomer(id: string, patch: Partial<CustomerRecord>) {
    return apiRequest<{ ok: boolean; version: number; customer: CustomerRecord | null }>(
      `/api/customers/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: patch }
    );
  },

  deleteCustomer(id: string) {
    return apiRequest<{ ok: boolean; version: number }>(
      `/api/customers/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
  },

  // Leads / Pipeline (Founder)
  createLead(payload: Omit<ClientHunterLead, 'id'>) {
    return apiRequest<{ ok: boolean; version: number; lead: ClientHunterLead | null }>('/api/leads', {
      method: 'POST',
      body: payload,
    });
  },

  updateLead(id: string, patch: Partial<ClientHunterLead>) {
    return apiRequest<{ ok: boolean; version: number; lead: ClientHunterLead | null }>(
      `/api/leads/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: patch }
    );
  },

  deleteLead(id: string) {
    return apiRequest<{ ok: boolean; version: number }>(
      `/api/leads/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
  },

  // Invoices (Founder)
  createInvoice(payload: Omit<InvoiceRecord, 'id'>) {
    return apiRequest<{ ok: boolean; version: number; invoice: InvoiceRecord | null }>('/api/invoices', {
      method: 'POST',
      body: payload,
    });
  },

  updateInvoice(id: string, patch: Partial<InvoiceRecord>) {
    return apiRequest<{ ok: boolean; version: number; invoice: InvoiceRecord | null }>(
      `/api/invoices/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: patch }
    );
  },

  deleteInvoice(id: string) {
    return apiRequest<{ ok: boolean; version: number }>(
      `/api/invoices/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
  },

  // Campaigns & Hunter (Founder)
  createCampaign(payload: Omit<AdCampaign, 'id'>) {
    return apiRequest<{ ok: boolean; version: number; campaign: AdCampaign | null }>('/api/campaigns', {
      method: 'POST',
      body: payload,
    });
  },

  hunterScan(payload: { niche?: string; city?: string; auditTechnical?: boolean }) {
    return apiRequest<{ ok: boolean; leads: unknown[]; stats?: unknown }>('/api/hunter/scan', {
      method: 'POST',
      body: payload,
    });
  },

  hunterGeneratePitch(prospect: {
    companyName: string;
    decisionMaker?: string;
    detectedFriction?: string;
    estimatedBudget?: string;
  }) {
    return apiRequest<{ ok: boolean; pitch: unknown }>('/api/hunter/generate-pitch', {
      method: 'POST',
      body: { prospect },
    });
  },

  // Objectives & Work Deliverables
  createObjective(payload: { title: string; description: string; assigneeId: string; dueDate: string }) {
    return apiRequest<{ ok: boolean; version: number; objective: TeamObjective | null }>('/api/objectives', {
      method: 'POST',
      body: payload,
    });
  },

  updateObjectiveStatus(objId: string, status: ObjectiveStatus) {
    return apiRequest<{ ok: boolean; version: number; objective: TeamObjective | null }>(
      `/api/objectives/${encodeURIComponent(objId)}/status`,
      { method: 'PATCH', body: { status } }
    );
  },

  createSubmission(payload: {
    objectiveId?: string;
    title: string;
    deliverableUrl?: string;
    notes: string;
  }) {
    return apiRequest<{ ok: boolean; version: number; submission: WorkSubmission | null }>('/api/submissions', {
      method: 'POST',
      body: payload,
    });
  },

  reviewSubmission(subId: string, status: 'approved' | 'revision_needed', reviewNote?: string) {
    return apiRequest<{ ok: boolean; version: number; submission: WorkSubmission | null }>(
      `/api/submissions/${encodeURIComponent(subId)}/review`,
      { method: 'POST', body: { status, ...(reviewNote ? { reviewNote } : {}) } }
    );
  },

  async uploadDeliverableFile(
    file: File,
    submissionId?: string,
    signal?: AbortSignal
  ): Promise<ApiResult<UploadedDeliverableInfo>> {
    const formData = new FormData();
    formData.append('file', file);
    if (submissionId) {
      formData.append('submissionId', submissionId);
    }
    try {
      const res = await fetch('/api/deliverables/upload', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'X-Device-Id': getOrCreateDeviceId(),
          'Idempotency-Key': generateIdempotencyKey(),
        },
        body: formData,
        cache: 'no-store',
        signal,
      });
      let json: Record<string, unknown> | null = null;
      try {
        json = (await res.json()) as Record<string, unknown>;
      } catch {
        json = null;
      }
      if (!res.ok || json?.ok === false) {
        return {
          ok: false,
          status: res.status,
          error:
            (typeof json?.error === 'string' && json.error) ||
            `Upload failed with status ${res.status}`,
        };
      }
      return {
        ok: true,
        status: res.status,
        data: json as unknown as UploadedDeliverableInfo,
      };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return { ok: false, status: 0, error: 'Upload aborted', reason: 'aborted' };
      }
      return {
        ok: false,
        status: 0,
        error: err instanceof Error ? err.message : 'Upload failed',
      };
    }
  },

  // Daily Reports
  createDailyReport(payload: {
    department?: string;
    wins: string;
    blockers: string;
    planTomorrow: string;
    metrics?: string;
    tags?: string[];
    attachments?: string[];
    mediaAttachments?: { name: string; url: string; type: string; size?: string }[];
    workingHours?: string;
    leadCount?: number;
  }) {
    return apiRequest<{ ok: boolean; version: number; report: DailyDropReport | null }>(
      '/api/daily-reports',
      { method: 'POST', body: payload }
    );
  },

  reviewDailyReport(reportId: string, status: 'approved' | 'revision_needed', reviewNote?: string) {
    return apiRequest<{ ok: boolean; version: number; report: DailyDropReport | null }>(
      `/api/daily-reports/${encodeURIComponent(reportId)}/review`,
      { method: 'POST', body: { status, ...(reviewNote ? { reviewNote } : {}) } }
    );
  },

  // Attendance & Early Clock-Out
  clockIn(userId?: string) {
    return apiRequest<{
      ok: boolean;
      version: number;
      clockedIn: boolean;
      clockInTime: string;
      record: AttendanceRecord | null;
    }>('/api/attendance/clock-in', {
      method: 'POST',
      body: userId ? { userId } : {},
    });
  },

  clockOut(userId?: string, force?: boolean) {
    return apiRequest<{
      ok: boolean;
      version: number;
      clockedIn: boolean;
      clockOutTime: string;
      record: AttendanceRecord | null;
    }>('/api/attendance/clock-out', {
      method: 'POST',
      body: { ...(userId ? { userId } : {}), ...(force !== undefined ? { force } : {}) },
    });
  },

  requestEarlyClockOut(reason: string, targetManager: 'romy' | 'akshay' | 'any') {
    return apiRequest<{
      ok: boolean;
      version: number;
      earlyClockOutRequest: EarlyClockOutRequest | null;
    }>('/api/early-clockouts', {
      method: 'POST',
      body: { reason, targetManager },
    });
  },

  reviewEarlyClockOut(reqId: string, status: 'approved' | 'rejected') {
    return apiRequest<{
      ok: boolean;
      version: number;
      earlyClockOutRequest: EarlyClockOutRequest | null;
    }>(`/api/early-clockouts/${encodeURIComponent(reqId)}/review`, {
      method: 'POST',
      body: { status },
    });
  },

  // Leave & Expense Requests
  submitLeaveRequest(payload: {
    leaveType: 'sick' | 'pto' | 'emergency';
    startDate: string;
    endDate: string;
    reason: string;
  }) {
    return apiRequest<{ ok: boolean; version: number; leaveRequest: LeaveRequest | null }>('/api/leaves', {
      method: 'POST',
      body: payload,
    });
  },

  reviewLeaveRequest(leaveId: string, status: 'approved' | 'rejected') {
    return apiRequest<{ ok: boolean; version: number; leaveRequest: LeaveRequest | null }>(
      `/api/leaves/${encodeURIComponent(leaveId)}/review`,
      { method: 'POST', body: { status } }
    );
  },

  submitExpenseRequest(payload: {
    category: ExpenseRequest['category'];
    amount: string;
    date: string;
    description: string;
  }) {
    return apiRequest<{ ok: boolean; version: number; expenseRequest: ExpenseRequest | null }>(
      '/api/expenses',
      { method: 'POST', body: payload }
    );
  },

  reviewExpenseRequest(expenseId: string, status: 'approved' | 'rejected') {
    return apiRequest<{ ok: boolean; version: number; expenseRequest: ExpenseRequest | null }>(
      `/api/expenses/${encodeURIComponent(expenseId)}/review`,
      { method: 'POST', body: { status } }
    );
  },

  // Chat, Memos, Tasks, Vault
  sendChatMessage(payload: {
    text: string;
    channelId: string;
    postType?: 'standard' | 'pending_approval' | 'for_discussion';
    attachments?: string[];
    deliverableFile?: { name: string; size: string; type: string; url?: string };
  }) {
    return apiRequest<{
      ok: boolean;
      version: number;
      message: ChatMessage | null;
      aiMessage: ChatMessage | null;
    }>('/api/chat/messages', { method: 'POST', body: payload });
  },

  updateChatMessageApproval(msgId: string, status: 'approved' | 'revision_requested') {
    return apiRequest<{ ok: boolean; version: number; message: ChatMessage | null }>(
      `/api/chat/messages/${encodeURIComponent(msgId)}/approval`,
      { method: 'POST', body: { status } }
    );
  },

  submitDirectMemo(payload: {
    category: MemoCategory;
    priority: MemoPriority;
    subject: string;
    details: string;
    attachments?: string[];
  }) {
    return apiRequest<{ ok: boolean; version: number; memo: DirectMemo | null }>('/api/memos', {
      method: 'POST',
      body: payload,
    });
  },

  respondToMemo(memoId: string, status: MemoStatus, founderResponse?: string) {
    return apiRequest<{ ok: boolean; version: number; memo: DirectMemo | null }>(
      `/api/memos/${encodeURIComponent(memoId)}/respond`,
      { method: 'POST', body: { status, ...(founderResponse ? { founderResponse } : {}) } }
    );
  },

  createTask(payload: Omit<KanbanTask, 'id'> & { assigneeId?: string }) {
    return apiRequest<{ ok: boolean; version: number; task: KanbanTask | null }>('/api/tasks', {
      method: 'POST',
      body: payload,
    });
  },

  updateTaskStatus(taskId: string, status: TaskStatus) {
    return apiRequest<{ ok: boolean; version: number; task: KanbanTask | null }>(
      `/api/tasks/${encodeURIComponent(taskId)}`,
      { method: 'PATCH', body: { status } }
    );
  },

  deleteTask(taskId: string) {
    return apiRequest<{ ok: boolean; version: number }>(
      `/api/tasks/${encodeURIComponent(taskId)}`,
      { method: 'DELETE' }
    );
  },

  addVaultAsset(payload: {
    title: string;
    category: VaultAsset['category'];
    type: string;
    url: string;
    size?: string;
    tags: string[];
  }) {
    return apiRequest<{ ok: boolean; version: number; asset: VaultAsset | null }>('/api/vault', {
      method: 'POST',
      body: payload,
    });
  },
};
