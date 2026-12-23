'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
  VaultAsset,
  WorkSubmission,
} from '@/types';
import { erpApi, type UploadedDeliverableInfo, type WorkspaceStateData } from './api';

export interface MutationResult<T = unknown> {
  ok: boolean;
  error?: string;
  reason?: string;
  data?: T;
}

export type WorkspaceTeamId = 'client_acquisition' | 'finance_audit' | 'business_consultation';

export interface ErpContextType {
  // Auth & Boot State
  currentUser: UserProfile;
  isBooting: boolean;
  isAuthenticated: boolean;
  isFounder: boolean;
  isCoFounder: boolean;
  isAiThinking: boolean;
  workspaceVersion: number;
  lastSyncError: string | null;

  // Department Selector (Login portal workspace selector)
  selectedTeam: WorkspaceTeamId;
  setSelectedTeam: (team: WorkspaceTeamId) => void;

  // Domain Collections (D1-hydrated, role-scoped)
  users: UserProfile[];
  teamDirectory: StaffDirectoryEntry[];
  invites: TeamInvite[];
  approvalRequests: ApprovalRequest[];
  dailyDrops: DailyDropReport[];
  attendanceRecords: AttendanceRecord[];
  chatMessages: ChatMessage[];
  memos: DirectMemo[];
  kanbanTasks: KanbanTask[];
  vaultAssets: VaultAsset[];
  leaveRequests: LeaveRequest[];
  expenseRequests: ExpenseRequest[];
  earlyClockOutRequests: EarlyClockOutRequest[];
  leads: ClientHunterLead[];
  customers: CustomerRecord[];
  invoices: InvoiceRecord[];
  campaigns: AdCampaign[];
  objectives: TeamObjective[];
  submissions: WorkSubmission[];
  auditLogs: AuditLogEntry[];

  // Auth & Sync Actions
  loginWithCredentials: (identifier: string, password: string) => Promise<MutationResult<UserProfile>>;
  logout: () => Promise<void>;
  refreshState: (forceFull?: boolean) => Promise<void>;

  // UTC-aware Attendance & Report Helpers
  hasSubmittedDailyReport: (userId?: string) => boolean;
  hasApprovedEarlyClockOut: (userId?: string) => boolean;
  canClockOut: (userId?: string) => {
    allowed: boolean;
    reason: 'allowed' | 'needs_report' | 'early_needs_approval';
  };

  // CRM & Finance (Founder-only)
  addCustomer: (c: Omit<CustomerRecord, 'id'>) => Promise<MutationResult<CustomerRecord | null>>;
  updateCustomer: (
    id: string,
    patch: Partial<CustomerRecord>
  ) => Promise<MutationResult<CustomerRecord | null>>;
  deleteCustomer: (id: string) => Promise<MutationResult>;

  addLead: (lead: Omit<ClientHunterLead, 'id'>) => Promise<MutationResult<ClientHunterLead | null>>;
  updateLead: (
    leadId: string,
    patch: Partial<ClientHunterLead>
  ) => Promise<MutationResult<ClientHunterLead | null>>;
  updateLeadStatus: (
    leadId: string,
    status: ClientHunterLead['outboundStatus'],
    stage?: ClientHunterLead['crmStage']
  ) => Promise<MutationResult<ClientHunterLead | null>>;
  deleteLead: (leadId: string) => Promise<MutationResult>;

  addInvoice: (inv: Omit<InvoiceRecord, 'id'>) => Promise<MutationResult<InvoiceRecord | null>>;
  updateInvoice: (
    id: string,
    patch: Partial<InvoiceRecord>
  ) => Promise<MutationResult<InvoiceRecord | null>>;
  deleteInvoice: (id: string) => Promise<MutationResult>;

  addCampaign: (campaign: Omit<AdCampaign, 'id'>) => Promise<MutationResult<AdCampaign | null>>;

  // Team Roster & Approvals (Founder-only)
  addTeamMember: (member: {
    employeeId?: string;
    name: string;
    email: string;
    role: Role;
    designation: string;
    department: string;
    supervisorId?: string;
    password?: string;
    phone?: string;
  }) => Promise<MutationResult<UserProfile | null>>;
  updateTeamMember: (
    userId: string,
    patch: Partial<UserProfile> & { password?: string }
  ) => Promise<MutationResult<UserProfile | null>>;
  deleteTeamMember: (userId: string) => Promise<MutationResult>;
  sendTeamInvite: (member: {
    name: string;
    email: string;
    role: Role;
    designation: string;
    employeeId?: string;
  }) => Promise<MutationResult<TeamInvite | null>>;
  approveRoleRequest: (
    requestId: string,
    reassignRole?: Role
  ) => Promise<MutationResult<ApprovalRequest | null>>;
  rejectRoleRequest: (requestId: string) => Promise<MutationResult<ApprovalRequest | null>>;

  // Objectives & Deliverables
  addObjective: (obj: {
    title: string;
    description: string;
    assigneeId: string;
    dueDate: string;
  }) => Promise<MutationResult<TeamObjective | null>>;
  updateObjectiveStatus: (
    objId: string,
    status: ObjectiveStatus
  ) => Promise<MutationResult<TeamObjective | null>>;
  submitWorkDeliverable: (sub: {
    objectiveId?: string;
    title: string;
    deliverableUrl?: string;
    notes: string;
  }) => Promise<MutationResult<WorkSubmission | null>>;
  reviewWorkSubmission: (
    subId: string,
    status: 'approved' | 'revision_needed',
    reviewNote?: string
  ) => Promise<MutationResult<WorkSubmission | null>>;
  uploadDeliverableFile: (
    file: File,
    submissionId?: string
  ) => Promise<MutationResult<UploadedDeliverableInfo>>;

  // Daily Reports & Attendance
  submitDailyDrop: (data: {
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
  }) => Promise<MutationResult<DailyDropReport | null>>;
  reviewDailyDrop: (
    dropId: string,
    status: 'approved' | 'revision_needed',
    note?: string
  ) => Promise<MutationResult<DailyDropReport | null>>;

  clockIn: (userId?: string) => Promise<MutationResult<AttendanceRecord | null>>;
  clockOut: (userId?: string, force?: boolean) => Promise<MutationResult<AttendanceRecord | null>>;
  requestEarlyClockOut: (
    reason: string,
    targetManager: 'romy' | 'akshay' | 'any'
  ) => Promise<MutationResult<EarlyClockOutRequest | null>>;
  respondToEarlyClockOut: (
    requestId: string,
    status: 'approved' | 'rejected'
  ) => Promise<MutationResult<EarlyClockOutRequest | null>>;

  // Leaves & Expenses
  submitLeaveRequest: (data: {
    leaveType: 'sick' | 'pto' | 'emergency';
    startDate: string;
    endDate: string;
    reason: string;
  }) => Promise<MutationResult<LeaveRequest | null>>;
  approveLeaveRequest: (leaveId: string) => Promise<MutationResult<LeaveRequest | null>>;
  rejectLeaveRequest: (leaveId: string) => Promise<MutationResult<LeaveRequest | null>>;

  submitExpenseRequest: (data: {
    category: ExpenseRequest['category'];
    amount: string;
    date: string;
    description: string;
  }) => Promise<MutationResult<ExpenseRequest | null>>;
  approveExpenseRequest: (expenseId: string) => Promise<MutationResult<ExpenseRequest | null>>;
  rejectExpenseRequest: (expenseId: string) => Promise<MutationResult<ExpenseRequest | null>>;

  // Chat, Memos, Tasks, Vault
  sendChatMessage: (
    text: string,
    channelId?: string,
    options?: {
      postType?: 'standard' | 'pending_approval' | 'for_discussion';
      attachments?: string[];
      deliverableFile?: { name: string; size: string; type: string; url?: string };
    }
  ) => Promise<MutationResult<ChatMessage | null>>;
  updateChatMessageApproval: (
    msgId: string,
    status: 'approved' | 'revision_requested'
  ) => Promise<MutationResult<ChatMessage | null>>;

  submitDirectMemo: (data: {
    category: MemoCategory;
    priority: MemoPriority;
    subject: string;
    details: string;
    attachments?: string[];
  }) => Promise<MutationResult<DirectMemo | null>>;
  respondToMemo: (
    memoId: string,
    status: MemoStatus,
    notes?: string
  ) => Promise<MutationResult<DirectMemo | null>>;

  addTask: (
    task: Omit<KanbanTask, 'id'> & { assigneeId?: string }
  ) => Promise<MutationResult<KanbanTask | null>>;
  updateTaskStatus: (
    taskId: string,
    newStatus: TaskStatus
  ) => Promise<MutationResult<KanbanTask | null>>;
  deleteTask: (taskId: string) => Promise<MutationResult>;

  addVaultAsset: (asset: {
    title: string;
    category: VaultAsset['category'];
    type: string;
    url: string;
    size?: string;
    tags: string[];
  }) => Promise<MutationResult<VaultAsset | null>>;
}

const ANONYMOUS_USER: UserProfile = {
  id: '',
  employeeId: '',
  name: '',
  email: '',
  role: 'guest',
  designation: '',
  avatarIcon: 'marketing',
  status: 'pending_approval',
  joinedAt: '',
  clockedIn: false,
  department: '',
  isVerified: false,
  isCoFounder: false,
};

function directoryEntryToSafeProfile(entry: StaffDirectoryEntry): UserProfile {
  return {
    id: entry.id,
    employeeId: entry.employeeId,
    name: entry.name,
    email: '',
    role: entry.role,
    designation: entry.designation,
    avatarIcon: entry.avatarIcon,
    status: 'approved',
    joinedAt: '',
    clockedIn: entry.clockedIn,
    department: entry.department,
    isVerified: true,
    isCoFounder: entry.role === 'founder',
    supervisorId: entry.supervisorId,
  };
}

function utcTodayYyyyMmDd(): string {
  return new Date().toISOString().slice(0, 10);
}

const ErpContext = createContext<ErpContextType | undefined>(undefined);

export function ErpProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile>(ANONYMOUS_USER);
  const [isBooting, setIsBooting] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [workspaceVersion, setWorkspaceVersion] = useState<number>(0);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<WorkspaceTeamId>('client_acquisition');

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [teamDirectory, setTeamDirectory] = useState<StaffDirectoryEntry[]>([]);
  const [invites, setInvites] = useState<TeamInvite[]>([]);
  const [approvalRequests, setApprovalRequests] = useState<ApprovalRequest[]>([]);
  const [dailyDrops, setDailyDrops] = useState<DailyDropReport[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [memos, setMemos] = useState<DirectMemo[]>([]);
  const [kanbanTasks, setKanbanTasks] = useState<KanbanTask[]>([]);
  const [vaultAssets, setVaultAssets] = useState<VaultAsset[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [expenseRequests, setExpenseRequests] = useState<ExpenseRequest[]>([]);
  const [earlyClockOutRequests, setEarlyClockOutRequests] = useState<EarlyClockOutRequest[]>([]);
  const [leads, setLeads] = useState<ClientHunterLead[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [objectives, setObjectives] = useState<TeamObjective[]>([]);
  const [submissions, setSubmissions] = useState<WorkSubmission[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const versionRef = useRef<number>(0);
  const pollingAbortRef = useRef<AbortController | null>(null);
  const isPullingRef = useRef<boolean>(false);

  const resetAllCollections = useCallback(() => {
    versionRef.current = 0;
    setWorkspaceVersion(0);
    setUsers([]);
    setTeamDirectory([]);
    setInvites([]);
    setApprovalRequests([]);
    setDailyDrops([]);
    setAttendanceRecords([]);
    setChatMessages([]);
    setMemos([]);
    setKanbanTasks([]);
    setVaultAssets([]);
    setLeaveRequests([]);
    setExpenseRequests([]);
    setEarlyClockOutRequests([]);
    setLeads([]);
    setCustomers([]);
    setInvoices([]);
    setCampaigns([]);
    setObjectives([]);
    setSubmissions([]);
    setAuditLogs([]);
  }, []);

  const applyWorkspacePayload = useCallback((version: number, data: WorkspaceStateData) => {
    versionRef.current = version;
    setWorkspaceVersion(version);
    setCurrentUser(data.currentUser);
    const dir = Array.isArray(data.teamDirectory) ? data.teamDirectory : [];
    setTeamDirectory(dir);

    if (Array.isArray(data.users)) {
      setUsers(data.users);
    } else {
      setUsers(dir.map(directoryEntryToSafeProfile));
    }

    setCustomers(Array.isArray(data.customers) ? data.customers : []);
    setLeads(Array.isArray(data.leads) ? data.leads : []);
    setInvoices(Array.isArray(data.invoices) ? data.invoices : []);
    setCampaigns(Array.isArray(data.campaigns) ? data.campaigns : []);
    setInvites(Array.isArray(data.invites) ? data.invites : []);
    setApprovalRequests(Array.isArray(data.approvalRequests) ? data.approvalRequests : []);
    setAuditLogs(Array.isArray(data.auditLogs) ? data.auditLogs : []);

    setObjectives(Array.isArray(data.objectives) ? data.objectives : []);
    setSubmissions(Array.isArray(data.submissions) ? data.submissions : []);
    setDailyDrops(Array.isArray(data.dailyDrops) ? data.dailyDrops : []);
    setAttendanceRecords(Array.isArray(data.attendanceRecords) ? data.attendanceRecords : []);
    setLeaveRequests(Array.isArray(data.leaveRequests) ? data.leaveRequests : []);
    setExpenseRequests(Array.isArray(data.expenseRequests) ? data.expenseRequests : []);
    setEarlyClockOutRequests(
      Array.isArray(data.earlyClockOutRequests) ? data.earlyClockOutRequests : []
    );
    setChatMessages(Array.isArray(data.chatMessages) ? data.chatMessages : []);
    setMemos(Array.isArray(data.memos) ? data.memos : []);
    setKanbanTasks(Array.isArray(data.kanbanTasks) ? data.kanbanTasks : []);
    setVaultAssets(Array.isArray(data.vaultAssets) ? data.vaultAssets : []);
    setLastSyncError(null);
  }, []);

  const refreshState = useCallback(
    async (forceFull = false, signal?: AbortSignal) => {
      if (isPullingRef.current && !forceFull) return;
      isPullingRef.current = true;
      try {
        const sinceVersion = forceFull ? undefined : versionRef.current || undefined;
        const res = await erpApi.getWorkspaceState(sinceVersion, signal);
        if (res.reason === 'aborted') return;

        if (!res.ok) {
          if (res.status === 401) {
            setIsAuthenticated(false);
            setCurrentUser(ANONYMOUS_USER);
            resetAllCollections();
          } else {
            setLastSyncError(res.error || 'Failed to sync workspace state.');
          }
          return;
        }

        if (res.data && !res.data.unchanged && res.data.data) {
          applyWorkspacePayload(res.data.version, res.data.data);
        } else if (res.data && typeof res.data.version === 'number') {
          versionRef.current = res.data.version;
          setWorkspaceVersion(res.data.version);
          setLastSyncError(null);
        }
      } finally {
        isPullingRef.current = false;
      }
    },
    [applyWorkspacePayload, resetAllCollections]
  );

  // Boot sequence: verify cookie session via GET /api/auth/me before touching workspace state
  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    async function boot() {
      setIsBooting(true);
      const meRes = await erpApi.getMe(controller.signal);
      if (!mounted || meRes.reason === 'aborted') return;

      if (!meRes.ok || !meRes.data?.user) {
        setIsAuthenticated(false);
        setCurrentUser(ANONYMOUS_USER);
        resetAllCollections();
        setIsBooting(false);
        return;
      }

      const user = meRes.data.user;
      setCurrentUser(user);
      setIsAuthenticated(true);

      // Pending / rejected accounts stay on PendingApprovalScreen without polling /api/workspace/state
      if (user.status !== 'approved') {
        setIsBooting(false);
        return;
      }

      await refreshState(true, controller.signal);
      if (mounted) {
        setIsBooting(false);
      }
    }

    void boot();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [refreshState, resetAllCollections]);

  // Versioned 2.5s polling only while authenticated & approved
  useEffect(() => {
    if (!isAuthenticated || currentUser.status !== 'approved') {
      pollingAbortRef.current?.abort();
      pollingAbortRef.current = null;
      return;
    }

    const controller = new AbortController();
    pollingAbortRef.current = controller;

    const tick = () => {
      if (!controller.signal.aborted) {
        void refreshState(false, controller.signal);
      }
    };

    const intervalId = window.setInterval(tick, 2500);
    const handleFocus = () => tick();
    const handleVisibility = () => {
      if (!document.hidden) tick();
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      controller.abort();
      pollingAbortRef.current = null;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isAuthenticated, currentUser.status, refreshState]);

  const isFounder = useMemo(
    () => currentUser.role === 'founder' || currentUser.isCoFounder === true,
    [currentUser.role, currentUser.isCoFounder]
  );

  const loginWithCredentials = useCallback(
    async (identifier: string, password: string): Promise<MutationResult<UserProfile>> => {
      const res = await erpApi.login(identifier.trim(), password);
      if (!res.ok || !res.data?.user) {
        return {
          ok: false,
          error: res.error || 'Authentication failed.',
          reason: res.reason,
        };
      }

      const user = res.data.user;
      setCurrentUser(user);
      setIsAuthenticated(true);
      setLastSyncError(null);

      if (user.status === 'approved') {
        await refreshState(true);
      }
      return { ok: true, data: user };
    },
    [refreshState]
  );

  const logout = useCallback(async () => {
    pollingAbortRef.current?.abort();
    pollingAbortRef.current = null;
    await erpApi.logout();
    setIsAuthenticated(false);
    setCurrentUser(ANONYMOUS_USER);
    resetAllCollections();
  }, [resetAllCollections]);

  const hasSubmittedDailyReport = useCallback(
    (userId?: string): boolean => {
      const targetId = userId || currentUser.id;
      if (!targetId) return false;
      const todayUtc = utcTodayYyyyMmDd();
      return dailyDrops.some(
        (d) => d.userId === targetId && typeof d.timestamp === 'string' && d.timestamp.slice(0, 10) === todayUtc
      );
    },
    [currentUser.id, dailyDrops]
  );

  const hasApprovedEarlyClockOut = useCallback(
    (userId?: string): boolean => {
      const targetId = userId || currentUser.id;
      if (!targetId) return false;
      const todayUtc = utcTodayYyyyMmDd();
      return earlyClockOutRequests.some(
        (r) =>
          r.userId === targetId &&
          r.status === 'approved' &&
          typeof r.requestedAt === 'string' &&
          r.requestedAt.slice(0, 10) === todayUtc
      );
    },
    [currentUser.id, earlyClockOutRequests]
  );

  const canClockOut = useCallback(
    (
      userId?: string
    ): { allowed: boolean; reason: 'allowed' | 'needs_report' | 'early_needs_approval' } => {
      const targetId = userId || currentUser.id;
      const targetUser = users.find((u) => u.id === targetId) || currentUser;
      if (targetUser.role === 'founder' || targetUser.isCoFounder) {
        return { allowed: true, reason: 'allowed' };
      }
      if (hasSubmittedDailyReport(targetId) || hasApprovedEarlyClockOut(targetId)) {
        return { allowed: true, reason: 'allowed' };
      }
      return { allowed: false, reason: 'needs_report' };
    },
    [currentUser, users, hasSubmittedDailyReport, hasApprovedEarlyClockOut]
  );

  // Generic helper to execute API mutation and immediately re-hydrate D1 state
  const runMutation = useCallback(
    async <T,>(
      exec: () => Promise<{ ok: boolean; error?: string; reason?: string; data?: T }>
    ): Promise<MutationResult<T>> => {
      const res = await exec();
      if (!res.ok) {
        return { ok: false, error: res.error, reason: res.reason };
      }
      await refreshState(true);
      return { ok: true, data: res.data };
    },
    [refreshState]
  );

  // Customers
  const addCustomer = useCallback(
    (c: Omit<CustomerRecord, 'id'>) =>
      runMutation(async () => {
        const res = await erpApi.createCustomer(c);
        return { ok: res.ok, error: res.error, data: res.data?.customer ?? null };
      }),
    [runMutation]
  );

  const updateCustomer = useCallback(
    (id: string, patch: Partial<CustomerRecord>) =>
      runMutation(async () => {
        const res = await erpApi.updateCustomer(id, patch);
        return { ok: res.ok, error: res.error, data: res.data?.customer ?? null };
      }),
    [runMutation]
  );

  const deleteCustomer = useCallback(
    (id: string) => runMutation(() => erpApi.deleteCustomer(id)),
    [runMutation]
  );

  // Leads
  const addLead = useCallback(
    (lead: Omit<ClientHunterLead, 'id'>) =>
      runMutation(async () => {
        const res = await erpApi.createLead(lead);
        return { ok: res.ok, error: res.error, data: res.data?.lead ?? null };
      }),
    [runMutation]
  );

  const updateLead = useCallback(
    (leadId: string, patch: Partial<ClientHunterLead>) =>
      runMutation(async () => {
        const res = await erpApi.updateLead(leadId, patch);
        return { ok: res.ok, error: res.error, data: res.data?.lead ?? null };
      }),
    [runMutation]
  );

  const updateLeadStatus = useCallback(
    (
      leadId: string,
      status: ClientHunterLead['outboundStatus'],
      stage?: ClientHunterLead['crmStage']
    ) =>
      updateLead(leadId, {
        outboundStatus: status,
        ...(stage ? { crmStage: stage } : {}),
      }),
    [updateLead]
  );

  const deleteLead = useCallback(
    (leadId: string) => runMutation(() => erpApi.deleteLead(leadId)),
    [runMutation]
  );

  // Invoices
  const addInvoice = useCallback(
    (inv: Omit<InvoiceRecord, 'id'>) =>
      runMutation(async () => {
        const res = await erpApi.createInvoice(inv);
        return { ok: res.ok, error: res.error, data: res.data?.invoice ?? null };
      }),
    [runMutation]
  );

  const updateInvoice = useCallback(
    (id: string, patch: Partial<InvoiceRecord>) =>
      runMutation(async () => {
        const res = await erpApi.updateInvoice(id, patch);
        return { ok: res.ok, error: res.error, data: res.data?.invoice ?? null };
      }),
    [runMutation]
  );

  const deleteInvoice = useCallback(
    (id: string) => runMutation(() => erpApi.deleteInvoice(id)),
    [runMutation]
  );

  const addCampaign = useCallback(
    (campaign: Omit<AdCampaign, 'id'>) =>
      runMutation(async () => {
        const res = await erpApi.createCampaign(campaign);
        return { ok: res.ok, error: res.error, data: res.data?.campaign ?? null };
      }),
    [runMutation]
  );

  // Team Roster & Approvals
  const addTeamMember = useCallback(
    (member: {
      employeeId?: string;
      name: string;
      email: string;
      role: Role;
      designation: string;
      department: string;
      supervisorId?: string;
      password?: string;
      phone?: string;
    }) =>
      runMutation(async () => {
        const res = await erpApi.createTeamMember(member);
        return { ok: res.ok, error: res.error, data: res.data?.user ?? null };
      }),
    [runMutation]
  );

  const updateTeamMember = useCallback(
    (userId: string, patch: Partial<UserProfile> & { password?: string }) =>
      runMutation(async () => {
        const res = await erpApi.updateTeamMember(userId, patch);
        return { ok: res.ok, error: res.error, data: res.data?.user ?? null };
      }),
    [runMutation]
  );

  const deleteTeamMember = useCallback(
    (userId: string) => runMutation(() => erpApi.deleteTeamMember(userId)),
    [runMutation]
  );

  const sendTeamInvite = useCallback(
    (member: {
      name: string;
      email: string;
      role: Role;
      designation: string;
      employeeId?: string;
    }) =>
      runMutation(async () => {
        const res = await erpApi.createInvite(member);
        return { ok: res.ok, error: res.error, data: res.data?.invite ?? null };
      }),
    [runMutation]
  );

  const approveRoleRequest = useCallback(
    (requestId: string, reassignRole?: Role) =>
      runMutation(async () => {
        const res = await erpApi.reviewApproval(requestId, 'approved', reassignRole);
        return { ok: res.ok, error: res.error, data: res.data?.approval ?? null };
      }),
    [runMutation]
  );

  const rejectRoleRequest = useCallback(
    (requestId: string) =>
      runMutation(async () => {
        const res = await erpApi.reviewApproval(requestId, 'rejected');
        return { ok: res.ok, error: res.error, data: res.data?.approval ?? null };
      }),
    [runMutation]
  );

  // Objectives & Deliverables
  const addObjective = useCallback(
    (obj: { title: string; description: string; assigneeId: string; dueDate: string }) =>
      runMutation(async () => {
        const res = await erpApi.createObjective(obj);
        return { ok: res.ok, error: res.error, data: res.data?.objective ?? null };
      }),
    [runMutation]
  );

  const updateObjectiveStatus = useCallback(
    (objId: string, status: ObjectiveStatus) =>
      runMutation(async () => {
        const res = await erpApi.updateObjectiveStatus(objId, status);
        return { ok: res.ok, error: res.error, data: res.data?.objective ?? null };
      }),
    [runMutation]
  );

  const submitWorkDeliverable = useCallback(
    (sub: { objectiveId?: string; title: string; deliverableUrl?: string; notes: string }) =>
      runMutation(async () => {
        const res = await erpApi.createSubmission(sub);
        return { ok: res.ok, error: res.error, data: res.data?.submission ?? null };
      }),
    [runMutation]
  );

  const reviewWorkSubmission = useCallback(
    (subId: string, status: 'approved' | 'revision_needed', reviewNote?: string) =>
      runMutation(async () => {
        const res = await erpApi.reviewSubmission(subId, status, reviewNote);
        return { ok: res.ok, error: res.error, data: res.data?.submission ?? null };
      }),
    [runMutation]
  );

  const uploadDeliverableFile = useCallback(
    async (file: File, submissionId?: string): Promise<MutationResult<UploadedDeliverableInfo>> => {
      const res = await erpApi.uploadDeliverableFile(file, submissionId);
      if (!res.ok || !res.data) {
        return { ok: false, error: res.error || 'File upload failed.' };
      }
      return { ok: true, data: res.data };
    },
    []
  );

  // Daily Reports & Attendance
  const submitDailyDrop = useCallback(
    (data: {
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
    }) =>
      runMutation(async () => {
        const res = await erpApi.createDailyReport(data);
        return { ok: res.ok, error: res.error, data: res.data?.report ?? null };
      }),
    [runMutation]
  );

  const reviewDailyDrop = useCallback(
    (dropId: string, status: 'approved' | 'revision_needed', note?: string) =>
      runMutation(async () => {
        const res = await erpApi.reviewDailyReport(dropId, status, note);
        return { ok: res.ok, error: res.error, data: res.data?.report ?? null };
      }),
    [runMutation]
  );

  const clockIn = useCallback(
    (userId?: string) =>
      runMutation(async () => {
        const res = await erpApi.clockIn(userId);
        return { ok: res.ok, error: res.error, data: res.data?.record ?? null };
      }),
    [runMutation]
  );

  const clockOut = useCallback(
    (userId?: string, force?: boolean) =>
      runMutation(async () => {
        const res = await erpApi.clockOut(userId, force);
        return {
          ok: res.ok,
          error: res.error,
          reason: res.reason,
          data: res.data?.record ?? null,
        };
      }),
    [runMutation]
  );

  const requestEarlyClockOut = useCallback(
    (reason: string, targetManager: 'romy' | 'akshay' | 'any') =>
      runMutation(async () => {
        const res = await erpApi.requestEarlyClockOut(reason, targetManager);
        return { ok: res.ok, error: res.error, data: res.data?.earlyClockOutRequest ?? null };
      }),
    [runMutation]
  );

  const respondToEarlyClockOut = useCallback(
    (requestId: string, status: 'approved' | 'rejected') =>
      runMutation(async () => {
        const res = await erpApi.reviewEarlyClockOut(requestId, status);
        return { ok: res.ok, error: res.error, data: res.data?.earlyClockOutRequest ?? null };
      }),
    [runMutation]
  );

  // Leaves & Expenses
  const submitLeaveRequest = useCallback(
    (data: {
      leaveType: 'sick' | 'pto' | 'emergency';
      startDate: string;
      endDate: string;
      reason: string;
    }) =>
      runMutation(async () => {
        const res = await erpApi.submitLeaveRequest(data);
        return { ok: res.ok, error: res.error, data: res.data?.leaveRequest ?? null };
      }),
    [runMutation]
  );

  const approveLeaveRequest = useCallback(
    (leaveId: string) =>
      runMutation(async () => {
        const res = await erpApi.reviewLeaveRequest(leaveId, 'approved');
        return { ok: res.ok, error: res.error, data: res.data?.leaveRequest ?? null };
      }),
    [runMutation]
  );

  const rejectLeaveRequest = useCallback(
    (leaveId: string) =>
      runMutation(async () => {
        const res = await erpApi.reviewLeaveRequest(leaveId, 'rejected');
        return { ok: res.ok, error: res.error, data: res.data?.leaveRequest ?? null };
      }),
    [runMutation]
  );

  const submitExpenseRequest = useCallback(
    (data: {
      category: ExpenseRequest['category'];
      amount: string;
      date: string;
      description: string;
    }) =>
      runMutation(async () => {
        const res = await erpApi.submitExpenseRequest(data);
        return { ok: res.ok, error: res.error, data: res.data?.expenseRequest ?? null };
      }),
    [runMutation]
  );

  const approveExpenseRequest = useCallback(
    (expenseId: string) =>
      runMutation(async () => {
        const res = await erpApi.reviewExpenseRequest(expenseId, 'approved');
        return { ok: res.ok, error: res.error, data: res.data?.expenseRequest ?? null };
      }),
    [runMutation]
  );

  const rejectExpenseRequest = useCallback(
    (expenseId: string) =>
      runMutation(async () => {
        const res = await erpApi.reviewExpenseRequest(expenseId, 'rejected');
        return { ok: res.ok, error: res.error, data: res.data?.expenseRequest ?? null };
      }),
    [runMutation]
  );

  // Chat, Memos, Tasks, Vault
  const sendChatMessage = useCallback(
    async (
      text: string,
      channelId = 'general-strategy',
      options?: {
        postType?: 'standard' | 'pending_approval' | 'for_discussion';
        attachments?: string[];
        deliverableFile?: { name: string; size: string; type: string; url?: string };
      }
    ): Promise<MutationResult<ChatMessage | null>> => {
      const mentionsAi = text.toLowerCase().includes('@astrixx');
      if (mentionsAi) setIsAiThinking(true);
      try {
        return await runMutation(async () => {
          const res = await erpApi.sendChatMessage({
            text,
            channelId,
            postType: options?.postType,
            attachments: options?.attachments,
            deliverableFile: options?.deliverableFile,
          });
          return { ok: res.ok, error: res.error, data: res.data?.message ?? null };
        });
      } finally {
        if (mentionsAi) setIsAiThinking(false);
      }
    },
    [runMutation]
  );

  const updateChatMessageApproval = useCallback(
    (msgId: string, status: 'approved' | 'revision_requested') =>
      runMutation(async () => {
        const res = await erpApi.updateChatMessageApproval(msgId, status);
        return { ok: res.ok, error: res.error, data: res.data?.message ?? null };
      }),
    [runMutation]
  );

  const submitDirectMemo = useCallback(
    (data: {
      category: MemoCategory;
      priority: MemoPriority;
      subject: string;
      details: string;
      attachments?: string[];
    }) =>
      runMutation(async () => {
        const res = await erpApi.submitDirectMemo(data);
        return { ok: res.ok, error: res.error, data: res.data?.memo ?? null };
      }),
    [runMutation]
  );

  const respondToMemo = useCallback(
    (memoId: string, status: MemoStatus, notes?: string) =>
      runMutation(async () => {
        const res = await erpApi.respondToMemo(memoId, status, notes);
        return { ok: res.ok, error: res.error, data: res.data?.memo ?? null };
      }),
    [runMutation]
  );

  const addTask = useCallback(
    (task: Omit<KanbanTask, 'id'> & { assigneeId?: string }) =>
      runMutation(async () => {
        const res = await erpApi.createTask(task);
        return { ok: res.ok, error: res.error, data: res.data?.task ?? null };
      }),
    [runMutation]
  );

  const updateTaskStatus = useCallback(
    (taskId: string, newStatus: TaskStatus) =>
      runMutation(async () => {
        const res = await erpApi.updateTaskStatus(taskId, newStatus);
        return { ok: res.ok, error: res.error, data: res.data?.task ?? null };
      }),
    [runMutation]
  );

  const deleteTask = useCallback(
    (taskId: string) => runMutation(() => erpApi.deleteTask(taskId)),
    [runMutation]
  );

  const addVaultAsset = useCallback(
    (asset: {
      title: string;
      category: VaultAsset['category'];
      type: string;
      url: string;
      size?: string;
      tags: string[];
    }) =>
      runMutation(async () => {
        const res = await erpApi.addVaultAsset(asset);
        return { ok: res.ok, error: res.error, data: res.data?.asset ?? null };
      }),
    [runMutation]
  );

  const value: ErpContextType = {
    currentUser,
    isBooting,
    isAuthenticated,
    isFounder,
    isCoFounder: isFounder,
    isAiThinking,
    workspaceVersion,
    lastSyncError,
    selectedTeam,
    setSelectedTeam,
    users,
    teamDirectory,
    invites,
    approvalRequests,
    dailyDrops,
    attendanceRecords,
    chatMessages,
    memos,
    kanbanTasks,
    vaultAssets,
    leaveRequests,
    expenseRequests,
    earlyClockOutRequests,
    leads,
    customers,
    invoices,
    campaigns,
    objectives,
    submissions,
    auditLogs,
    loginWithCredentials,
    logout,
    refreshState,
    hasSubmittedDailyReport,
    hasApprovedEarlyClockOut,
    canClockOut,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addLead,
    updateLead,
    updateLeadStatus,
    deleteLead,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    addCampaign,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
    sendTeamInvite,
    approveRoleRequest,
    rejectRoleRequest,
    addObjective,
    updateObjectiveStatus,
    submitWorkDeliverable,
    reviewWorkSubmission,
    uploadDeliverableFile,
    submitDailyDrop,
    reviewDailyDrop,
    clockIn,
    clockOut,
    requestEarlyClockOut,
    respondToEarlyClockOut,
    submitLeaveRequest,
    approveLeaveRequest,
    rejectLeaveRequest,
    submitExpenseRequest,
    approveExpenseRequest,
    rejectExpenseRequest,
    sendChatMessage,
    updateChatMessageApproval,
    submitDirectMemo,
    respondToMemo,
    addTask,
    updateTaskStatus,
    deleteTask,
    addVaultAsset,
  };

  return <ErpContext.Provider value={value}>{children}</ErpContext.Provider>;
}

export function useErp(): ErpContextType {
  const context = useContext(ErpContext);
  if (!context) {
    throw new Error('useErp must be used within an ErpProvider');
  }
  return context;
}
