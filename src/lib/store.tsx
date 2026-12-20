'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  UserProfile,
  Role,
  ApprovalRequest,
  DailyDropReport,
  ChatMessage,
  DirectMemo,
  KanbanTask,
  VaultAsset,
  LeaveRequest,
  EarlyClockOutRequest,
  ClientHunterLead,
  AdCampaign,
  TeamInvite,
  MemoPriority,
  MemoCategory,
  TaskStatus,
  TeamObjective,
  WorkSubmission,
  ObjectiveStatus,
  CustomerRecord,
  InvoiceRecord,
  AuditLogEntry,
  AuditEntityType,
  AuditActionType,
  AuditFieldChange,
  ExpenseRequest,
} from '@/types';
import {
  FOUNDER_CONFIG,
  INITIAL_USERS,
  INITIAL_TEAM_INVITES,
  INITIAL_APPROVAL_REQUESTS,
  INITIAL_DAILY_DROPS,
  INITIAL_MEMOS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_KANBAN_TASKS,
  INITIAL_VAULT_ASSETS,
  INITIAL_CLIENT_HUNTER_LEADS,
  INITIAL_CAMPAIGNS,
  INITIAL_OBJECTIVES,
  INITIAL_SUBMISSIONS,
  INITIAL_CUSTOMERS,
  INITIAL_INVOICES,
} from './constants';

interface VerifyResult {
  success: boolean;
  message: string;
  employeeId?: string;
  customEmail?: string;
  user?: UserProfile;
}

interface ErpContextType {
  currentUser: UserProfile;
  users: UserProfile[];
  invites: TeamInvite[];
  approvalRequests: ApprovalRequest[];
  dailyDrops: DailyDropReport[];
  chatMessages: ChatMessage[];
  memos: DirectMemo[];
  kanbanTasks: KanbanTask[];
  vaultAssets: VaultAsset[];
  leaveRequests: LeaveRequest[];
  leads: ClientHunterLead[];
  campaigns: AdCampaign[];
  isAiThinking: boolean;
  isCoFounder: boolean;
  actingPersona: 'self' | 'dwaiiypayan';
  setActingPersona: (persona: 'self' | 'dwaiiypayan') => void;
  getEffectiveSender: () => { name: string; designation: string; email: string; employeeId: string };
  
  // Accent Theme Settings
  accentTheme: 'emerald' | 'cyan' | 'amber' | 'rose' | 'monochrome';
  setAccentTheme: (theme: 'emerald' | 'cyan' | 'amber' | 'rose' | 'monochrome') => void;

  // Selected Team Workspace (Client Acquisition Team, Finance & Audit Team, Business Consultation Team)
  selectedTeam: 'client_acquisition' | 'finance_audit' | 'business_consultation';
  setSelectedTeam: (team: 'client_acquisition' | 'finance_audit' | 'business_consultation') => void;

  // Authentication & Session
  isAuthenticated: boolean;
  loginWithCredentials: (identifier: string, pass: string) => { success: boolean; message?: string };
  logout: () => void;
  updateUserPassword: (userId: string, newPass: string) => void;

  // Actions
  switchUser: (userId: string) => void;
  loginWithGoogle: (email: string, name?: string, preferredUserId?: string) => void;
  registerRoleSelection: (userId: string, name: string, role: Role, avatarIcon: string) => Promise<void>;
  approveRoleRequest: (requestId: string, reassignRole?: Role) => void;
  rejectRoleRequest: (requestId: string) => void;
  sendTeamInvite: (member: { name: string; email: string; role: Role; designation: string; employeeId?: string }) => TeamInvite;
  verifyUserHolder: (emailOrCode: string) => VerifyResult;
  bulkVerifyEmails: (emails: string[]) => VerifyResult[];
  earlyClockOutRequests: EarlyClockOutRequest[];
  hasSubmittedDailyReport: (userId?: string) => boolean;
  hasApprovedEarlyClockOut: (userId?: string) => boolean;
  requestEarlyClockOut: (reason: string, targetManager: 'romy' | 'akshay' | 'any') => void;
  respondToEarlyClockOut: (requestId: string, status: 'approved' | 'rejected', reviewerName?: string) => void;
  canClockOut: (userId?: string) => { allowed: boolean; reason: 'allowed' | 'needs_report' | 'early_needs_approval' };
  clockIn: (userId?: string) => void;
  clockOut: (userId?: string, force?: boolean) => boolean;
  submitDailyDrop: (data: {
    department?: string;
    wins: string;
    blockers: string;
    planTomorrow: string;
    metrics?: string;
    tags?: string[];
    mediaAttachments?: { name: string; url: string; type: string; size?: string }[];
    workingHours?: string;
    leadCount?: number;
  }) => void;
  reviewDailyDrop: (dropId: string, status: 'approved' | 'revision_needed', note?: string, reviewerName?: string) => void;
  sendChatMessage: (
    text: string,
    channelId?: string,
    overrideSender?: { id: string; name: string; role: Role; icon: string },
    options?: {
      postType?: 'standard' | 'pending_approval' | 'for_discussion';
      deliverableFile?: { name: string; size: string; type: string; url?: string };
    }
  ) => Promise<void>;
  updateChatMessageApproval: (msgId: string, status: 'approved' | 'revision_requested', approverName: string) => void;
  submitDirectMemo: (data: { category: MemoCategory; priority: MemoPriority; subject: string; details: string }) => void;
  respondToMemo: (memoId: string, status: 'approved' | 'rejected', notes?: string) => void;
  updateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  addTask: (task: Omit<KanbanTask, 'id'>) => void;
  submitLeaveRequest: (data: { leaveType: 'sick' | 'pto' | 'emergency'; startDate: string; endDate: string; reason: string }) => void;
  approveLeaveRequest: (leaveId: string) => void;
  rejectLeaveRequest: (leaveId: string) => void;
  expenseRequests: ExpenseRequest[];
  submitExpenseRequest: (data: {
    category: ExpenseRequest['category'];
    amount: string;
    date: string;
    description: string;
  }) => void;
  approveExpenseRequest: (expenseId: string) => void;
  rejectExpenseRequest: (expenseId: string) => void;
  auditLogs: AuditLogEntry[];
  addLead: (lead: Omit<ClientHunterLead, 'id'>) => ClientHunterLead;
  updateLead: (leadId: string, patch: Partial<ClientHunterLead>) => void;
  updateLeadStatus: (leadId: string, status: ClientHunterLead['outboundStatus'], stage?: ClientHunterLead['crmStage']) => void;
  deleteLead: (leadId: string) => void;
  customers: CustomerRecord[];
  addCustomer: (c: Omit<CustomerRecord, 'id'>) => CustomerRecord;
  updateCustomer: (id: string, patch: Partial<CustomerRecord>) => void;
  deleteCustomer: (id: string) => void;
  invoices: InvoiceRecord[];
  addInvoice: (inv: Omit<InvoiceRecord, 'id'>) => InvoiceRecord;
  updateInvoice: (id: string, patch: Partial<InvoiceRecord>) => void;
  deleteInvoice: (id: string) => void;
  objectives: TeamObjective[];
  submissions: WorkSubmission[];
  addTeamMember: (member: {
    name: string;
    email: string;
    role: Role;
    designation: string;
    department: string;
    supervisorId?: string;
    password?: string;
  }) => UserProfile;
  updateTeamMember: (userId: string, patch: Partial<UserProfile>) => void;
  deleteTeamMember: (userId: string) => void;
  addObjective: (obj: Omit<TeamObjective, 'id' | 'createdAt'>) => TeamObjective;
  updateObjectiveStatus: (objId: string, status: ObjectiveStatus) => void;
  submitWorkDeliverable: (sub: Omit<WorkSubmission, 'id' | 'status' | 'submittedAt'>) => WorkSubmission;
  reviewWorkSubmission: (subId: string, status: 'approved' | 'revision_needed', reviewNote?: string) => void;
  resetToDefault: () => void;
}

const ErpContext = createContext<ErpContextType | undefined>(undefined);

const STORAGE_PREFIX = 'astrivix_v7_';
const DEVICE_ID_STORAGE_KEY = 'astrivix_device_id';

const SHARED_COLLECTIONS = [
  'users',
  'customers',
  'leads',
  'invoices',
  'dailyDrops',
  'chatMessages',
  'objectives',
  'submissions',
  'expenseRequests',
  'auditLogs',
  'attendanceRecords',
  'leaveRequests',
  'earlyClockOutRequests',
  'kanbanTasks',
  'memos',
  'vaultAssets',
  'invites',
  'approvalRequests',
  'campaigns',
] as const;

type SharedCollectionKey = (typeof SHARED_COLLECTIONS)[number];

const STORAGE_KEY_TO_COLLECTION: Record<string, SharedCollectionKey> = {
  users: 'users',
  customers: 'customers',
  leads: 'leads',
  invoices: 'invoices',
  drops: 'dailyDrops',
  dailyDrops: 'dailyDrops',
  chat: 'chatMessages',
  chatMessages: 'chatMessages',
  objectives: 'objectives',
  submissions: 'submissions',
  expense_requests: 'expenseRequests',
  expenseRequests: 'expenseRequests',
  audit_logs: 'auditLogs',
  auditLogs: 'auditLogs',
  attendanceRecords: 'attendanceRecords',
  leave_requests: 'leaveRequests',
  leaveRequests: 'leaveRequests',
  early_clockouts: 'earlyClockOutRequests',
  earlyClockOutRequests: 'earlyClockOutRequests',
  tasks: 'kanbanTasks',
  kanbanTasks: 'kanbanTasks',
  memos: 'memos',
  vaultAssets: 'vaultAssets',
  invites: 'invites',
  approvals: 'approvalRequests',
  approvalRequests: 'approvalRequests',
  campaigns: 'campaigns',
};

const COLLECTION_TO_STORAGE_KEY: Record<SharedCollectionKey, string> = {
  users: 'users',
  customers: 'customers',
  leads: 'leads',
  invoices: 'invoices',
  dailyDrops: 'drops',
  chatMessages: 'chat',
  objectives: 'objectives',
  submissions: 'submissions',
  expenseRequests: 'expense_requests',
  auditLogs: 'audit_logs',
  attendanceRecords: 'attendance_records',
  leaveRequests: 'leave_requests',
  earlyClockOutRequests: 'early_clockouts',
  kanbanTasks: 'tasks',
  memos: 'memos',
  vaultAssets: 'vault_assets',
  invites: 'invites',
  approvalRequests: 'approvals',
  campaigns: 'campaigns',
};

function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'ssr-device';
  try {
    const existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

const ROLE_DEPARTMENT_MAP: Record<Role, string> = {
  founder: 'Founder & Direction',
  bdm: 'Client Acquisition & BDM',
  operations: 'Operations & Delivery',
  marketer: 'Performance Marketing',
  developer: 'Engineering & Development',
  sales: 'Sales & Client Acquisition',
  intern: 'Interns & Outreach',
  marketing_exec: 'Digital Marketing',
  guest: 'Pending Verification',
};

export function ErpProvider({ children }: { children: React.ReactNode }) {
  // Primary State
  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_USERS[0]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [users, setUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [invites, setInvites] = useState<TeamInvite[]>(INITIAL_TEAM_INVITES);
  const [approvalRequests, setApprovalRequests] = useState<ApprovalRequest[]>(INITIAL_APPROVAL_REQUESTS);
  const [dailyDrops, setDailyDrops] = useState<DailyDropReport[]>(INITIAL_DAILY_DROPS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [memos, setMemos] = useState<DirectMemo[]>(INITIAL_MEMOS);
  const [kanbanTasks, setKanbanTasks] = useState<KanbanTask[]>(INITIAL_KANBAN_TASKS);
  const [vaultAssets, setVaultAssets] = useState<VaultAsset[]>(INITIAL_VAULT_ASSETS);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [expenseRequests, setExpenseRequests] = useState<ExpenseRequest[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [earlyClockOutRequests, setEarlyClockOutRequests] = useState<EarlyClockOutRequest[]>([]);
  const [leads, setLeads] = useState<ClientHunterLead[]>(INITIAL_CLIENT_HUNTER_LEADS);
  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(INITIAL_INVOICES);
  const [campaigns, setCampaigns] = useState<AdCampaign[]>(INITIAL_CAMPAIGNS);
  const [objectives, setObjectives] = useState<TeamObjective[]>(INITIAL_OBJECTIVES);
  const [submissions, setSubmissions] = useState<WorkSubmission[]>(INITIAL_SUBMISSIONS);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [actingPersona, setActingPersona] = useState<'self' | 'dwaiiypayan'>('self');
  const [accentTheme, setAccentThemeState] = useState<'emerald' | 'cyan' | 'amber' | 'rose' | 'monochrome'>('emerald');
  const [selectedTeam, setSelectedTeamState] = useState<'client_acquisition' | 'finance_audit' | 'business_consultation'>('client_acquisition');

  const setSelectedTeam = (team: 'client_acquisition' | 'finance_audit' | 'business_consultation') => {
    setSelectedTeamState(team);
    saveToStorage('selected_team', team);
  };

  const isCoFounder =
    currentUser.isCoFounder === true ||
    currentUser.id === 'user-akshay' ||
    currentUser.id === 'user-romy' ||
    currentUser.id === 'user-founder' ||
    currentUser.role === 'founder' ||
    currentUser.email.toLowerCase() === 'founder@astrivix.in' ||
    currentUser.email.toLowerCase() === 'akshay.bde@astrivix.in' ||
    currentUser.email.toLowerCase() === 'romy.ops@astrivix.in';

  const getEffectiveSender = () => {
    if (actingPersona === 'dwaiiypayan') {
      return {
        name: 'Dwaiiypayan Chakrabhorthy',
        designation: 'Founder & Managing Director',
        email: 'founder@astrivix.in',
        employeeId: '001',
      };
    }
    return {
      name: currentUser.name,
      designation: currentUser.designation,
      email: currentUser.email,
      employeeId: currentUser.employeeId,
    };
  };

  const deviceIdRef = useRef<string>('');
  const localVersionRef = useRef<number>(0);
  const inFlightCountRef = useRef<Partial<Record<SharedCollectionKey, number>>>({});
  const isPullingRef = useRef<boolean>(false);
  const hasSeededServerRef = useRef<boolean>(false);
  const currentUserRef = useRef<UserProfile>(currentUser);
  currentUserRef.current = currentUser;

  const isCollectionInFlight = (col: SharedCollectionKey) =>
    (inFlightCountRef.current[col] ?? 0) > 0;

  const applyServerCollections = useCallback((collections: Record<string, unknown>) => {
    const persistLocal = (col: SharedCollectionKey, val: unknown) => {
      try {
        localStorage.setItem(`${STORAGE_PREFIX}${COLLECTION_TO_STORAGE_KEY[col]}`, JSON.stringify(val));
      } catch {
        // Ignore storage quota errors
      }
    };

    if (Array.isArray(collections.users) && collections.users.length > 0 && !isCollectionInFlight('users')) {
      const serverUsers = collections.users as UserProfile[];
      setUsers(serverUsers);
      persistLocal('users', serverUsers);
      const activeCur = currentUserRef.current;
      const matched = serverUsers.find(
        (u) => u.id === activeCur.id || u.employeeId === activeCur.employeeId
      );
      if (matched && JSON.stringify(matched) !== JSON.stringify(activeCur)) {
        setCurrentUser(matched);
        currentUserRef.current = matched;
        try {
          localStorage.setItem(`${STORAGE_PREFIX}current_user`, JSON.stringify(matched));
        } catch {
          // Ignore storage quota errors
        }
      }
    }

    if (Array.isArray(collections.customers) && !isCollectionInFlight('customers')) {
      setCustomers(collections.customers as CustomerRecord[]);
      persistLocal('customers', collections.customers);
    }
    if (Array.isArray(collections.leads) && !isCollectionInFlight('leads')) {
      setLeads(collections.leads as ClientHunterLead[]);
      persistLocal('leads', collections.leads);
    }
    if (Array.isArray(collections.invoices) && !isCollectionInFlight('invoices')) {
      setInvoices(collections.invoices as InvoiceRecord[]);
      persistLocal('invoices', collections.invoices);
    }
    if (Array.isArray(collections.dailyDrops) && !isCollectionInFlight('dailyDrops')) {
      setDailyDrops(collections.dailyDrops as DailyDropReport[]);
      persistLocal('dailyDrops', collections.dailyDrops);
    }
    if (Array.isArray(collections.chatMessages) && !isCollectionInFlight('chatMessages')) {
      setChatMessages(collections.chatMessages as ChatMessage[]);
      persistLocal('chatMessages', collections.chatMessages);
    }
    if (Array.isArray(collections.objectives) && !isCollectionInFlight('objectives')) {
      setObjectives(collections.objectives as TeamObjective[]);
      persistLocal('objectives', collections.objectives);
    }
    if (Array.isArray(collections.submissions) && !isCollectionInFlight('submissions')) {
      setSubmissions(collections.submissions as WorkSubmission[]);
      persistLocal('submissions', collections.submissions);
    }
    if (Array.isArray(collections.expenseRequests) && !isCollectionInFlight('expenseRequests')) {
      setExpenseRequests(collections.expenseRequests as ExpenseRequest[]);
      persistLocal('expenseRequests', collections.expenseRequests);
    }
    if (Array.isArray(collections.auditLogs) && !isCollectionInFlight('auditLogs')) {
      setAuditLogs(collections.auditLogs as AuditLogEntry[]);
      persistLocal('auditLogs', collections.auditLogs);
    }
    if (Array.isArray(collections.attendanceRecords) && !isCollectionInFlight('attendanceRecords')) {
      persistLocal('attendanceRecords', collections.attendanceRecords);
    }
    if (Array.isArray(collections.leaveRequests) && !isCollectionInFlight('leaveRequests')) {
      setLeaveRequests(collections.leaveRequests as LeaveRequest[]);
      persistLocal('leaveRequests', collections.leaveRequests);
    }
    if (Array.isArray(collections.earlyClockOutRequests) && !isCollectionInFlight('earlyClockOutRequests')) {
      setEarlyClockOutRequests(collections.earlyClockOutRequests as EarlyClockOutRequest[]);
      persistLocal('earlyClockOutRequests', collections.earlyClockOutRequests);
    }
    if (Array.isArray(collections.kanbanTasks) && !isCollectionInFlight('kanbanTasks')) {
      setKanbanTasks(collections.kanbanTasks as KanbanTask[]);
      persistLocal('kanbanTasks', collections.kanbanTasks);
    }
    if (Array.isArray(collections.memos) && !isCollectionInFlight('memos')) {
      setMemos(collections.memos as DirectMemo[]);
      persistLocal('memos', collections.memos);
    }
    if (Array.isArray(collections.vaultAssets) && !isCollectionInFlight('vaultAssets')) {
      setVaultAssets(collections.vaultAssets as VaultAsset[]);
      persistLocal('vaultAssets', collections.vaultAssets);
    }
    if (Array.isArray(collections.invites) && !isCollectionInFlight('invites')) {
      setInvites(collections.invites as TeamInvite[]);
      persistLocal('invites', collections.invites);
    }
    if (Array.isArray(collections.approvalRequests) && !isCollectionInFlight('approvalRequests')) {
      setApprovalRequests(collections.approvalRequests as ApprovalRequest[]);
      persistLocal('approvalRequests', collections.approvalRequests);
    }
    if (Array.isArray(collections.campaigns) && !isCollectionInFlight('campaigns')) {
      setCampaigns(collections.campaigns as AdCampaign[]);
      persistLocal('campaigns', collections.campaigns);
    }
  }, []);

  const readLocalCollectionSnapshot = useCallback((): Array<{ collection: SharedCollectionKey; data: unknown }> => {
    const fallbackMap: Record<SharedCollectionKey, unknown> = {
      users: INITIAL_USERS,
      customers: INITIAL_CUSTOMERS,
      leads: INITIAL_CLIENT_HUNTER_LEADS,
      invoices: INITIAL_INVOICES,
      dailyDrops: INITIAL_DAILY_DROPS,
      chatMessages: INITIAL_CHAT_MESSAGES,
      objectives: INITIAL_OBJECTIVES,
      submissions: INITIAL_SUBMISSIONS,
      expenseRequests: [],
      auditLogs: [],
      attendanceRecords: [],
      leaveRequests: [],
      earlyClockOutRequests: [],
      kanbanTasks: INITIAL_KANBAN_TASKS,
      memos: INITIAL_MEMOS,
      vaultAssets: INITIAL_VAULT_ASSETS,
      invites: INITIAL_TEAM_INVITES,
      approvalRequests: INITIAL_APPROVAL_REQUESTS,
      campaigns: INITIAL_CAMPAIGNS,
    };

    return SHARED_COLLECTIONS.map((col) => {
      try {
        const raw = localStorage.getItem(`${STORAGE_PREFIX}${COLLECTION_TO_STORAGE_KEY[col]}`);
        if (raw !== null) {
          return { collection: col, data: JSON.parse(raw) };
        }
      } catch {
        // Fallback to initial defaults
      }
      return { collection: col, data: fallbackMap[col] };
    });
  }, []);

  const pullSyncState = useCallback(async () => {
    if (typeof window === 'undefined' || isPullingRef.current) return;
    isPullingRef.current = true;
    try {
      const deviceId = deviceIdRef.current || getOrCreateDeviceId();
      deviceIdRef.current = deviceId;
      const actorId = currentUserRef.current?.employeeId || 'unknown';

      const res = await fetch('/api/sync/state', {
        method: 'GET',
        headers: {
          'X-Device-Id': deviceId,
          'X-Employee-Id': actorId,
        },
        cache: 'no-store',
      });
      if (!res.ok) return;

      const payload = (await res.json()) as {
        version?: number;
        collections?: Record<string, unknown>;
      };

      const serverVersion = typeof payload.version === 'number' ? payload.version : 0;
      const serverCollections = payload.collections && typeof payload.collections === 'object' ? payload.collections : {};
      const collectionKeys = Object.keys(serverCollections);

      if (collectionKeys.length > 0 && serverVersion > localVersionRef.current) {
        applyServerCollections(serverCollections);
        localVersionRef.current = serverVersion;
      } else if (
        collectionKeys.length === 0 &&
        serverVersion === 0 &&
        !hasSeededServerRef.current
      ) {
        // Seed once only when server is completely empty on first boot
        hasSeededServerRef.current = true;
        const updates = readLocalCollectionSnapshot();
        const seedRes = await fetch('/api/sync/mutate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Device-Id': deviceId,
            'X-Employee-Id': actorId,
          },
          body: JSON.stringify({ updates, actorId, deviceId }),
        });
        if (seedRes.ok) {
          const seedJson = (await seedRes.json()) as { version?: number };
          if (typeof seedJson.version === 'number' && seedJson.version > localVersionRef.current) {
            localVersionRef.current = seedJson.version;
          }
        }
      }
    } catch {
      // Graceful offline / 404 fallback
    } finally {
      isPullingRef.current = false;
    }
  }, [applyServerCollections, readLocalCollectionSnapshot]);

  // Initialize from LocalStorage if available, then start multi-device cloud sync
  useEffect(() => {
    if (typeof window !== 'undefined') {
      deviceIdRef.current = getOrCreateDeviceId();
      try {
        const savedUser = localStorage.getItem(`${STORAGE_PREFIX}current_user`);
        const savedUsers = localStorage.getItem(`${STORAGE_PREFIX}users`);
        const savedInvites = localStorage.getItem(`${STORAGE_PREFIX}invites`);
        const savedApprovals = localStorage.getItem(`${STORAGE_PREFIX}approvals`);
        const savedDrops = localStorage.getItem(`${STORAGE_PREFIX}drops`);
        const savedMemos = localStorage.getItem(`${STORAGE_PREFIX}memos`);
        const savedChat = localStorage.getItem(`${STORAGE_PREFIX}chat`);
        const savedTasks = localStorage.getItem(`${STORAGE_PREFIX}tasks`);
        const savedAuth = localStorage.getItem(`${STORAGE_PREFIX}is_authenticated`);

        if (savedAuth !== null) {
          setIsAuthenticated(savedAuth === 'true');
        }

        if (savedUser) {
          const parsed = JSON.parse(savedUser);
          if (parsed.email && parsed.email !== 'iamromyroy@gmail.com') {
            setCurrentUser(parsed);
            currentUserRef.current = parsed;
          }
        }
        if (savedUsers) {
          const parsedUsers = JSON.parse(savedUsers);
          if (Array.isArray(parsedUsers) && parsedUsers.length > 0) {
            setUsers(parsedUsers);
          }
        }
        const savedObjectives = localStorage.getItem(`${STORAGE_PREFIX}objectives`);
        if (savedObjectives) setObjectives(JSON.parse(savedObjectives));
        const savedSubmissions = localStorage.getItem(`${STORAGE_PREFIX}submissions`);
        if (savedSubmissions) setSubmissions(JSON.parse(savedSubmissions));
        const savedCustomers = localStorage.getItem(`${STORAGE_PREFIX}customers`);
        if (savedCustomers) setCustomers(JSON.parse(savedCustomers));
        const savedInvoices = localStorage.getItem(`${STORAGE_PREFIX}invoices`);
        if (savedInvoices) setInvoices(JSON.parse(savedInvoices));
        if (savedInvites) setInvites(JSON.parse(savedInvites));
        if (savedApprovals) setApprovalRequests(JSON.parse(savedApprovals));
        if (savedDrops) setDailyDrops(JSON.parse(savedDrops));
        if (savedMemos) setMemos(JSON.parse(savedMemos));
        if (savedChat) setChatMessages(JSON.parse(savedChat));
        if (savedTasks) setKanbanTasks(JSON.parse(savedTasks));
        const savedLeads = localStorage.getItem(`${STORAGE_PREFIX}leads`);
        if (savedLeads) setLeads(JSON.parse(savedLeads));
        const savedLeaves = localStorage.getItem(`${STORAGE_PREFIX}leave_requests`);
        if (savedLeaves) setLeaveRequests(JSON.parse(savedLeaves));
        const savedExpenses = localStorage.getItem(`${STORAGE_PREFIX}expense_requests`);
        if (savedExpenses) setExpenseRequests(JSON.parse(savedExpenses));
        const savedAuditLogs = localStorage.getItem(`${STORAGE_PREFIX}audit_logs`);
        if (savedAuditLogs) setAuditLogs(JSON.parse(savedAuditLogs));
        const savedEarlyClockOuts = localStorage.getItem(`${STORAGE_PREFIX}early_clockouts`);
        if (savedEarlyClockOuts) setEarlyClockOutRequests(JSON.parse(savedEarlyClockOuts));

        const savedTeam = localStorage.getItem(`${STORAGE_PREFIX}selected_team`);
        if (savedTeam) setSelectedTeamState(savedTeam as any);

        const savedTheme = localStorage.getItem(`${STORAGE_PREFIX}accent_theme`);
        if (savedTheme) {
          setAccentThemeState(savedTheme as any);
          document.documentElement.setAttribute('data-theme', savedTheme);
        } else {
          document.documentElement.setAttribute('data-theme', 'emerald');
        }
      } catch (e) {
        console.warn('Storage restore error:', e);
      }

      void pullSyncState();

      const intervalId = window.setInterval(() => {
        void pullSyncState();
      }, 2000);

      const handleFocus = () => {
        void pullSyncState();
      };
      const handleVisibilityChange = () => {
        if (!document.hidden) {
          void pullSyncState();
        }
      };

      window.addEventListener('focus', handleFocus);
      document.addEventListener('visibilitychange', handleVisibilityChange);

      return () => {
        window.clearInterval(intervalId);
        window.removeEventListener('focus', handleFocus);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }
  }, [pullSyncState]);

  // Sync state to LocalStorage and Cloud D1 (for shared ERP collections)
  const saveToStorage = (key: string, data: unknown, mode: 'merge' | 'replace' = 'merge') => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(data));
      } catch (e) {
        console.warn('localStorage write failed:', e);
      }

      const collection = STORAGE_KEY_TO_COLLECTION[key];
      if (collection) {
        const deviceId = deviceIdRef.current || getOrCreateDeviceId();
        deviceIdRef.current = deviceId;
        const actorId = currentUserRef.current?.employeeId || 'unknown';
        const body = JSON.stringify({ collection, data, actorId, deviceId, mode });

        inFlightCountRef.current[collection] = (inFlightCountRef.current[collection] ?? 0) + 1;

        fetch('/api/sync/mutate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Device-Id': deviceId,
            'X-Employee-Id': actorId,
          },
          body,
          keepalive: body.length < 60000,
        })
          .then(async (res) => {
            if (!res.ok) return;
            const json = (await res.json()) as { version?: number };
            if (typeof json.version === 'number') {
              if (json.version === localVersionRef.current + 1) {
                localVersionRef.current = json.version;
              } else if (json.version > localVersionRef.current + 1) {
                void pullSyncState();
              }
            }
          })
          .catch(() => {
            // Graceful fallback when offline or /api/sync/mutate is unavailable
          })
          .finally(() => {
            inFlightCountRef.current[collection] = Math.max(
              0,
              (inFlightCountRef.current[collection] ?? 1) - 1
            );
          });
      }
    }
  };

  const recordAuditLog = (params: {
    entityType: AuditEntityType;
    entityId: string;
    entityLabel: string;
    action: AuditActionType;
    summary: string;
    changes?: AuditFieldChange[];
    actor?: UserProfile;
  }) => {
    const actor = params.actor || currentUser;
    const entry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      actorId: actor.id,
      actorName: `${actor.name} (${actor.employeeId})`,
      actorRole: actor.role,
      entityType: params.entityType,
      entityId: params.entityId,
      entityLabel: params.entityLabel,
      action: params.action,
      summary: params.summary,
      changes: params.changes && params.changes.length > 0 ? params.changes : undefined,
    };
    setAuditLogs((prev) => {
      const next = [entry, ...prev].slice(0, 250);
      saveToStorage('audit_logs', next);
      return next;
    });
  };

  const postErpSystemAlert = (text: string) => {
    const alertMsg: ChatMessage = {
      id: `erp-alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderId: 'system-raven',
      senderName: 'Astrivix ERP Bot [SYS]',
      senderRole: 'operations',
      senderIcon: 'systems',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text,
      channelId: 'general-strategy',
      postType: 'standard',
    };
    setChatMessages((prev) => {
      const next = [...prev, alertMsg];
      saveToStorage('chat', next);
      return next;
    });
  };

  const loginWithCredentials = (identifier: string, pass: string): { success: boolean; message?: string } => {
    const cleanId = identifier.trim().toLowerCase();
    const cleanPass = pass.trim();

    const foundUser = users.find(
      (u) =>
        u.employeeId.toLowerCase() === cleanId ||
        u.email.toLowerCase() === cleanId ||
        (u.customEmail && u.customEmail.toLowerCase() === cleanId) ||
        u.name.toLowerCase() === cleanId ||
        u.id.toLowerCase() === cleanId
    );

    if (!foundUser) {
      return { success: false, message: 'Invalid Employee ID or corporate email.' };
    }

    const expectedPass = foundUser.password || `astrivix@${foundUser.employeeId}`;
    if (cleanPass !== expectedPass) {
      return { success: false, message: 'Incorrect password. Contact your founder or manager.' };
    }

    setCurrentUser(foundUser);
    setIsAuthenticated(true);
    saveToStorage('current_user', foundUser);
    saveToStorage('is_authenticated', 'true');
    return { success: true };
  };

  const logout = () => {
    setIsAuthenticated(false);
    saveToStorage('is_authenticated', 'false');
  };

  const setAccentTheme = (theme: 'emerald' | 'cyan' | 'amber' | 'rose' | 'monochrome') => {
    setAccentThemeState(theme);
    saveToStorage('accent_theme', theme);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
  };

  const updateUserPassword = (userId: string, newPass: string) => {
    const updatedUsers = users.map((u) => (u.id === userId ? { ...u, password: newPass } : u));
    setUsers(updatedUsers);
    saveToStorage('users', updatedUsers);
    if (currentUser.id === userId) {
      const updatedCur = { ...currentUser, password: newPass };
      setCurrentUser(updatedCur);
      saveToStorage('current_user', updatedCur);
    }
  };

  const switchUser = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (target) {
      setCurrentUser(target);
      saveToStorage('current_user', target);
    }
  };

  const loginWithGoogle = (email: string, name?: string, preferredUserId?: string) => {
    const cleanEmail = email.trim().toLowerCase();
    setIsAuthenticated(true);
    saveToStorage('is_authenticated', 'true');
    saveToStorage('remember_me', 'true');

    // Check if founder email (including pixeljunkiestudios.in@gmail.com)
    if (
      cleanEmail === FOUNDER_CONFIG.email.toLowerCase() ||
      cleanEmail === 'founder@astrivix.in' ||
      cleanEmail === 'pixeljunkiestudios.in@gmail.com'
    ) {
      const targetId = preferredUserId || 'user-romy';
      const founderUser = users.find((u) => u.id === targetId) || users.find((u) => u.id === 'user-romy') || INITIAL_USERS[0];
      const active = {
        ...founderUser,
        clockedIn: true,
        clockInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setCurrentUser(active);
      setIsAuthenticated(true);
      saveToStorage('current_user', active);
      saveToStorage('is_authenticated', 'true');
      return;
    }

    // Check if Jithin email
    if (cleanEmail === 'jithin.dme@astrivix.in' || cleanEmail.includes('jithin')) {
      const jithinUser = users.find((u) => u.id === 'user-jithin') || INITIAL_USERS.find((u) => u.id === 'user-jithin')!;
      const active = {
        ...jithinUser,
        clockedIn: true,
        clockInTime: jithinUser.clockInTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setCurrentUser(active);
      setIsAuthenticated(true);
      setUsers((prev) => prev.map((u) => (u.id === active.id ? active : u)));
      saveToStorage('current_user', active);
      saveToStorage('is_authenticated', 'true');
      return;
    }

    
    const existing = users.find(
      (u) =>
        u.email.toLowerCase() === cleanEmail ||
        (u.customEmail && u.customEmail.toLowerCase() === cleanEmail)
    );

    if (existing) {
      const clockedInUser = {
        ...existing,
        clockedIn: true,
        clockInTime: existing.clockInTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setCurrentUser(clockedInUser);
      setIsAuthenticated(true);
      setUsers((prev) => prev.map((u) => (u.id === existing.id ? clockedInUser : u)));
      saveToStorage('current_user', clockedInUser);
      saveToStorage('is_authenticated', 'true');
      return;
    }

    
    const invite = invites.find((i) => i.email.toLowerCase() === cleanEmail);
    if (invite) {
      const verifiedUser: UserProfile = {
        id: `user-${invite.employeeId}`,
        employeeId: invite.employeeId,
        name: invite.name || name || 'Team Member',
        email: cleanEmail,
        customEmail: `${invite.name.toLowerCase().split(' ')[0]}@astrivix.in`,
        role: invite.role,
        designation: invite.designation,
        avatarIcon: invite.role === 'developer' ? 'systems' : invite.role === 'bdm' ? 'growth' : invite.role === 'operations' ? 'advisory' : 'marketing',
        status: 'approved',
        joinedAt: new Date().toISOString().split('T')[0],
        clockedIn: true,
        clockInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        department: 'Astrivix Team',
        isVerified: true,
      };

      const updatedUsers = [...users, verifiedUser];
      setUsers(updatedUsers);
      setCurrentUser(verifiedUser);
      setIsAuthenticated(true);
      saveToStorage('users', updatedUsers);
      saveToStorage('current_user', verifiedUser);
      saveToStorage('is_authenticated', 'true');
      return;
    }

    // Otherwise, guest account requiring clearance
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      employeeId: `EXT-${Math.floor(100 + Math.random() * 900)}`,
      name: name || 'Team Applicant',
      email: cleanEmail,
      role: 'guest',
      designation: 'Staff Applicant',
      avatarIcon: 'growth',
      status: 'pending_approval',
      joinedAt: new Date().toISOString().split('T')[0],
      clockedIn: true,
      clockInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      department: 'Pending Clearance',
      isVerified: false,
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    setCurrentUser(newUser);
    saveToStorage('users', updatedUsers);
    saveToStorage('current_user', newUser);
  };

  const registerRoleSelection = async (userId: string, name: string, role: Role, avatarIcon: string) => {
    const departmentMap = ROLE_DEPARTMENT_MAP;

    const targetUser = users.find((u) => u.id === userId) || currentUser;
    const isFounder = targetUser.email.toLowerCase() === FOUNDER_CONFIG.email.toLowerCase();

    const updatedUser: UserProfile = {
      ...targetUser,
      name,
      role: isFounder ? 'founder' : role,
      avatarIcon,
      status: isFounder ? 'approved' : 'pending_approval',
      department: departmentMap[isFounder ? 'founder' : role] || 'Operations',
    };

    const updatedUsers = users.map((u) => (u.id === userId ? updatedUser : u));
    if (!users.some((u) => u.id === userId)) {
      updatedUsers.push(updatedUser);
    }
    setUsers(updatedUsers);
    setCurrentUser(updatedUser);
    saveToStorage('users', updatedUsers);
    saveToStorage('current_user', updatedUser);

    if (!isFounder) {
      const newRequest: ApprovalRequest = {
        id: `req-${Date.now()}`,
        userId: updatedUser.id,
        applicantName: name,
        applicantEmail: updatedUser.email,
        requestedRole: role,
        applicantIcon: avatarIcon,
        requestedAt: new Date().toISOString(),
        status: 'pending',
        notifiedFounderEmail: FOUNDER_CONFIG.email,
        founderName: FOUNDER_CONFIG.name,
        emailSentTimestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        appSecVerified: true,
      };

      const updatedReqs = [newRequest, ...approvalRequests];
      setApprovalRequests(updatedReqs);
      saveToStorage('approvals', updatedReqs);

      try {
        await fetch('/api/founder/approval', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'notify_request',
            request: newRequest,
          }),
        });
      } catch (err) {
        console.error('Email notification dispatch error:', err);
      }
    }
  };

  const approveRoleRequest = (requestId: string, reassignRole?: Role) => {
    const req = approvalRequests.find((r) => r.id === requestId);
    if (!req) return;

    const finalRole = reassignRole || req.requestedRole;
    const departmentMap = ROLE_DEPARTMENT_MAP;

    const updatedUsers = users.map((u) => {
      if (u.id === req.userId || u.email === req.applicantEmail) {
        return {
          ...u,
          role: finalRole,
          status: 'approved' as const,
          department: departmentMap[finalRole],
          isVerified: true,
        };
      }
      return u;
    });

    const updatedReqs = approvalRequests.map((r) =>
      r.id === requestId ? { ...r, status: 'approved' as const, reassignedRole: reassignRole } : r
    );

    setUsers(updatedUsers);
    setApprovalRequests(updatedReqs);
    saveToStorage('users', updatedUsers);
    saveToStorage('approvals', updatedReqs);

    if (currentUser.id === req.userId || currentUser.email === req.applicantEmail) {
      const updatedCur = {
        ...currentUser,
        role: finalRole,
        status: 'approved' as const,
        department: departmentMap[finalRole],
        isVerified: true,
      };
      setCurrentUser(updatedCur);
      saveToStorage('current_user', updatedCur);
    }
  };

  const rejectRoleRequest = (requestId: string) => {
    const req = approvalRequests.find((r) => r.id === requestId);
    if (!req) return;

    const updatedUsers = users.map((u) => {
      if (u.id === req.userId || u.email === req.applicantEmail) {
        return { ...u, status: 'rejected' as const };
      }
      return u;
    });

    const updatedReqs = approvalRequests.map((r) =>
      r.id === requestId ? { ...r, status: 'rejected' as const } : r
    );

    setUsers(updatedUsers);
    setApprovalRequests(updatedReqs);
    saveToStorage('users', updatedUsers);
    saveToStorage('approvals', updatedReqs);

    if (currentUser.id === req.userId || currentUser.email === req.applicantEmail) {
      const updatedCur = { ...currentUser, status: 'rejected' as const };
      setCurrentUser(updatedCur);
      saveToStorage('current_user', updatedCur);
    }
  };

  // Send an invite to an Astrivix team member
  const sendTeamInvite = (member: {
    name: string;
    email: string;
    role: Role;
    designation: string;
    employeeId?: string;
  }): TeamInvite => {
    const cleanEmail = member.email.trim();
    const empId = member.employeeId || `0${Math.floor(10 + Math.random() * 90)}`;
    const inviteCode = `AX-${empId}-${member.name.split(' ')[0].toUpperCase()}`;
    const inviteLink = `https://astrivix.in/verify?code=${inviteCode}`;

    const newInvite: TeamInvite = {
      id: `inv-${Date.now()}`,
      name: member.name,
      email: cleanEmail,
      employeeId: empId,
      role: member.role,
      designation: member.designation,
      inviteCode,
      inviteLink,
      status: 'sent',
      createdAt: new Date().toISOString().split('T')[0],
    };

    const updated = [newInvite, ...invites.filter((i) => i.employeeId !== empId)];
    setInvites(updated);
    saveToStorage('invites', updated);
    return newInvite;
  };

  // Verify User Holder by email or verification code
  const verifyUserHolder = (input: string): VerifyResult => {
    const clean = input.trim().toLowerCase();
    if (!clean) {
      return { success: false, message: 'Please provide an email or verification code.' };
    }

    // 1. Check existing users
    const matchedUser = users.find(
      (u) =>
        u.email.toLowerCase() === clean ||
        (u.customEmail && u.customEmail.toLowerCase() === clean) ||
        u.employeeId.toLowerCase() === clean ||
        clean.includes(u.name.toLowerCase().split(' ')[0])
    );

    if (matchedUser) {
      const verified = { ...matchedUser, isVerified: true, status: 'approved' as const };
      const updated = users.map((u) => (u.id === matchedUser.id ? verified : u));
      setUsers(updated);
      setCurrentUser(verified);
      saveToStorage('users', updated);
      saveToStorage('current_user', verified);

      return {
        success: true,
        message: `Identity verified for ${matchedUser.name}. Assigned Employee ID: ${matchedUser.employeeId}`,
        employeeId: matchedUser.employeeId,
        customEmail: matchedUser.customEmail || matchedUser.email,
        user: verified,
      };
    }

    // 2. Check invites
    const matchedInvite = invites.find(
      (i) =>
        i.email.toLowerCase() === clean ||
        i.inviteCode.toLowerCase() === clean ||
        clean.includes(i.inviteCode.toLowerCase())
    );

    if (matchedInvite) {
      const newUser: UserProfile = {
        id: `user-${matchedInvite.employeeId}`,
        employeeId: matchedInvite.employeeId,
        name: matchedInvite.name,
        email: matchedInvite.email,
        customEmail: `${matchedInvite.name.toLowerCase().split(' ')[0]}@astrivix.in`,
        role: matchedInvite.role,
        designation: matchedInvite.designation,
        avatarIcon: matchedInvite.role === 'developer' ? 'systems' : matchedInvite.role === 'bdm' ? 'growth' : matchedInvite.role === 'operations' ? 'advisory' : 'marketing',
        status: 'approved',
        joinedAt: new Date().toISOString().split('T')[0],
        clockedIn: true,
        clockInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        department: 'Astrivix Team',
        isVerified: true,
      };

      const updatedUsers = [...users, newUser];
      setUsers(updatedUsers);
      setCurrentUser(newUser);
      saveToStorage('users', updatedUsers);
      saveToStorage('current_user', newUser);

      // Update invite status
      const updatedInv = invites.map((i) =>
        i.id === matchedInvite.id ? { ...i, status: 'verified' as const } : i
      );
      setInvites(updatedInv);
      saveToStorage('invites', updatedInv);

      return {
        success: true,
        message: `Welcome ${newUser.name}. Official Employee ID ${newUser.employeeId} registered and custom email ${newUser.customEmail} activated.`,
        employeeId: newUser.employeeId,
        customEmail: newUser.customEmail,
        user: newUser,
      };
    }

    // 3. New holder email -> Auto-provision next employee ID
    const nextIdNum = users.length + 10;
    const generatedEmployeeId = `0${nextIdNum}`;
    const handle = clean.split('@')[0].replace(/[^a-z0-9]/g, '');
    const customEmail = `${handle}@astrivix.in`;

    const autoProvisioned: UserProfile = {
      id: `user-${Date.now()}`,
      employeeId: generatedEmployeeId,
      name: handle.charAt(0).toUpperCase() + handle.slice(1),
      email: clean,
      customEmail,
      role: 'operations',
      designation: 'Operations Specialist',
      avatarIcon: 'growth',
      status: 'approved',
      joinedAt: new Date().toISOString().split('T')[0],
      clockedIn: true,
      clockInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      department: 'Client Delivery',
      isVerified: true,
    };

    const updatedList = [...users, autoProvisioned];
    setUsers(updatedList);
    setCurrentUser(autoProvisioned);
    saveToStorage('users', updatedList);
    saveToStorage('current_user', autoProvisioned);

    return {
      success: true,
      message: `User verified. Issued Employee ID: ${generatedEmployeeId} with corporate email ${customEmail}`,
      employeeId: generatedEmployeeId,
      customEmail,
      user: autoProvisioned,
    };
  };

  const bulkVerifyEmails = (emails: string[]): VerifyResult[] => {
    return emails.map((e) => verifyUserHolder(e));
  };

  const clockIn = (userId?: string) => {
    const targetId = userId || currentUser.id;
    const targetUser = users.find((u) => u.id === targetId) || currentUser;
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const updatedUsers = users.map((u) => (u.id === targetId ? { ...u, clockedIn: true, clockInTime: nowStr } : u));
    setUsers(updatedUsers);
    saveToStorage('users', updatedUsers);

    if (currentUser.id === targetId) {
      const updatedCur = { ...currentUser, clockedIn: true, clockInTime: nowStr };
      setCurrentUser(updatedCur);
      saveToStorage('current_user', updatedCur);
    }

    recordAuditLog({
      entityType: 'clock',
      entityId: targetId,
      entityLabel: targetUser.name,
      action: 'clock_in',
      summary: `${targetUser.name} clocked in at ${nowStr}`,
      changes: [{ field: 'clockedIn', from: 'false', to: `true (${nowStr})` }],
    });
  };

  const hasSubmittedDailyReport = (userId?: string): boolean => {
    const targetId = userId || currentUser.id;
    return dailyDrops.some((d) => d.userId === targetId);
  };

  const hasApprovedEarlyClockOut = (userId?: string): boolean => {
    const targetId = userId || currentUser.id;
    return earlyClockOutRequests.some((r) => r.userId === targetId && r.status === 'approved');
  };

  const canClockOut = (userId?: string): { allowed: boolean; reason: 'allowed' | 'needs_report' | 'early_needs_approval' } => {
    const targetId = userId || currentUser.id;
    const targetUser = users.find((u) => u.id === targetId) || currentUser;

    // Co-Founders & Executive Director have administrative clearance
    if (targetUser.role === 'founder' || targetUser.isCoFounder || targetId === 'user-akshay' || targetId === 'user-romy' || targetId === 'user-founder') {
      return { allowed: true, reason: 'allowed' };
    }

    // Check if early clock-out is approved by Operations or BDM
    if (hasApprovedEarlyClockOut(targetId)) {
      return { allowed: true, reason: 'allowed' };
    }

    // Check if standardized daily work report has been submitted
    if (hasSubmittedDailyReport(targetId)) {
      return { allowed: true, reason: 'allowed' };
    }

    return { allowed: false, reason: 'needs_report' };
  };

  const requestEarlyClockOut = (reason: string, targetManager: 'romy' | 'akshay' | 'any') => {
    const managerName =
      targetManager === 'akshay'
        ? 'Akshay Kamal (BDM)'
        : targetManager === 'romy'
        ? 'Romy Roy (Operations)'
        : 'Manager (Akshay / Romy)';

    const newReq: EarlyClockOutRequest = {
      id: `early-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      requestedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reason,
      targetManager,
      status: 'pending',
    };

    const updated = [newReq, ...earlyClockOutRequests];
    setEarlyClockOutRequests(updated);
    saveToStorage('early_clockouts', updated);

    // Also notify via Team Chat for immediate manager response
    sendChatMessage(
      `🚪 **Early Clock-Out Authorization Requested**\n\nEmployee: **${currentUser.name} (${currentUser.employeeId})**\nReason: *${reason}*\nApprover Requested: **${managerName}**\n\nPlease approve or decline in your manager dashboard.`,
      'general-strategy',
      {
        id: currentUser.id,
        name: currentUser.name,
        role: currentUser.role,
        icon: currentUser.avatarIcon || 'marketing',
      },
      {
        postType: 'pending_approval',
      }
    );
  };

  const respondToEarlyClockOut = (requestId: string, status: 'approved' | 'rejected', reviewerName?: string) => {
    const approver = reviewerName || currentUser.name;
    const updated = earlyClockOutRequests.map((r) =>
      r.id === requestId
        ? {
            ...r,
            status,
            reviewedBy: approver,
            reviewedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          }
        : r
    );
    setEarlyClockOutRequests(updated);
    saveToStorage('early_clockouts', updated);
  };

  const clockOut = (userId?: string, force = false): boolean => {
    const targetId = userId || currentUser.id;
    const targetUser = users.find((u) => u.id === targetId) || currentUser;
    const check = canClockOut(targetId);

    if (!force && !check.allowed) {
      return false;
    }

    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const updatedUsers = users.map((u) => (u.id === targetId ? { ...u, clockedIn: false } : u));
    setUsers(updatedUsers);
    saveToStorage('users', updatedUsers);

    if (currentUser.id === targetId) {
      const updatedCur = { ...currentUser, clockedIn: false };
      setCurrentUser(updatedCur);
      saveToStorage('current_user', updatedCur);
    }

    recordAuditLog({
      entityType: 'clock',
      entityId: targetId,
      entityLabel: targetUser.name,
      action: 'clock_out',
      summary: `${targetUser.name} clocked out at ${nowStr}`,
      changes: [{ field: 'clockedIn', from: 'true', to: `false (${nowStr})` }],
    });
    return true;
  };

  const submitDailyDrop = (data: {
    department?: string;
    wins: string;
    blockers: string;
    planTomorrow: string;
    metrics?: string;
    tags?: string[];
    mediaAttachments?: { name: string; url: string; type: string; size?: string }[];
    workingHours?: string;
    leadCount?: number;
  }) => {
    const newReport: DailyDropReport = {
      id: `drop-${Date.now()}`,
      userId: currentUser.id,
      userName: `${currentUser.name} (${currentUser.employeeId})`,
      role: currentUser.role,
      department: data.department || currentUser.department,
      timestamp: `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      wins: data.wins,
      blockers: data.blockers,
      planTomorrow: data.planTomorrow,
      metrics: data.metrics,
      tags: data.tags || ['Marketing', 'Client Acquisition'],
      mediaAttachments: data.mediaAttachments || [],
      workingHours: data.workingHours || '10:00 AM – 4:30 PM',
      leadCount: data.leadCount || 0,
      reviewStatus: 'submitted',
    };

    const updated = [newReport, ...dailyDrops];
    setDailyDrops(updated);
    saveToStorage('drops', updated);
  };

  const reviewDailyDrop = (
    dropId: string,
    status: 'approved' | 'revision_needed',
    note?: string,
    reviewerName?: string
  ) => {
    const approver = reviewerName || currentUser.name;
    const updated = dailyDrops.map((d) =>
      d.id === dropId
        ? {
            ...d,
            reviewStatus: status,
            reviewedBy: approver,
            reviewNote: note || (status === 'approved' ? 'Approved by Operations & BDM' : 'Revisions requested'),
            reviewedAt: `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          }
        : d
    );
    setDailyDrops(updated);
    saveToStorage('drops', updated);
  };

  const sendChatMessage = async (
    text: string,
    channelId = 'general-strategy',
    overrideSender?: { id: string; name: string; role: Role; icon: string },
    options?: {
      postType?: 'standard' | 'pending_approval' | 'for_discussion';
      deliverableFile?: { name: string; size: string; type: string; url?: string };
    }
  ) => {
    const sender = overrideSender || {
      id: currentUser.id,
      name: `${currentUser.name} [${currentUser.employeeId}]`,
      role: currentUser.role,
      icon: currentUser.avatarIcon,
    };

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: sender.id,
      senderName: sender.name,
      senderRole: sender.role,
      senderIcon: sender.icon,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text,
      channelId,
      postType: options?.postType || 'standard',
      approvalStatus: options?.postType === 'pending_approval' ? 'pending' : undefined,
      deliverableFile: options?.deliverableFile,
    };

    let updatedChat: ChatMessage[] = [];
    setChatMessages((prev) => {
      updatedChat = [...prev, newMsg];
      saveToStorage('chat', updatedChat);
      return updatedChat;
    });

    // Check if @astrixx was tagged
    if (text.toLowerCase().includes('@astrixx')) {
      setIsAiThinking(true);
      try {
        const res = await fetch('/api/astrixx/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: text,
            senderName: currentUser.name,
            senderRole: currentUser.role,
            channelId,
            recentChat: updatedChat.slice(-6).map((m) => `${m.senderName}: ${m.text}`),
          }),
        });

        const data = await res.json();
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          senderId: 'astrixx-ai',
          senderName: 'astrixx [Local AI]',
          senderRole: 'founder',
          senderIcon: 'systems',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: data.reply || 'Astrixx intelligence synchronized.',
          isAi: true,
          channelId,
        };

        const withAi = [...updatedChat, aiMsg];
        setChatMessages(withAi);
        saveToStorage('chat', withAi);
      } catch (err) {
        console.error('astrixx chat error:', err);
      } finally {
        setIsAiThinking(false);
      }
    }
  };

  const updateChatMessageApproval = (
    msgId: string,
    status: 'approved' | 'revision_requested',
    approverName: string
  ) => {
    const updated = chatMessages.map((m) => {
      if (m.id === msgId) {
        return {
          ...m,
          approvalStatus: status,
          approvedBy: approverName,
        };
      }
      return m;
    });
    setChatMessages(updated);
    saveToStorage('chat', updated);
  };

  const submitDirectMemo = (data: { category: MemoCategory; priority: MemoPriority; subject: string; details: string }) => {
    const newMemo: DirectMemo = {
      id: `memo-${Date.now()}`,
      submitterId: currentUser.id,
      submitterName: `${currentUser.name} (Employee ID: ${currentUser.employeeId})`,
      submitterRole: currentUser.role,
      submitterEmail: currentUser.email,
      category: data.category,
      priority: data.priority,
      subject: data.subject,
      details: data.details,
      status: 'pending',
      createdAt: `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    };

    const updatedMemos = [newMemo, ...memos];
    setMemos(updatedMemos);
    saveToStorage('memos', updatedMemos);
  };

  const respondToMemo = (memoId: string, status: 'approved' | 'rejected', notes?: string) => {
    const updated = memos.map((m) =>
      m.id === memoId
        ? {
            ...m,
            status,
            founderResponse: notes || (status === 'approved' ? `Approved by Founder ${FOUNDER_CONFIG.name} (${FOUNDER_CONFIG.employeeId}).` : 'Declined by Founder.'),
            resolvedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          }
        : m
    );
    setMemos(updated);
    saveToStorage('memos', updated);
  };

  const updateTaskStatus = (taskId: string, newStatus: TaskStatus) => {
    const updated = kanbanTasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t));
    setKanbanTasks(updated);
    saveToStorage('tasks', updated);
  };

  const addTask = (task: Omit<KanbanTask, 'id'>) => {
    const newTask: KanbanTask = {
      ...task,
      id: `task-${Date.now()}`,
    };
    const updated = [...kanbanTasks, newTask];
    setKanbanTasks(updated);
    saveToStorage('tasks', updated);
  };

  const submitLeaveRequest = (data: { leaveType: 'sick' | 'pto' | 'emergency'; startDate: string; endDate: string; reason: string }) => {
    const newReq: LeaveRequest = {
      id: `leave-${Date.now()}`,
      userId: currentUser.id,
      userName: `${currentUser.name} (${currentUser.employeeId})`,
      role: currentUser.role,
      leaveType: data.leaveType,
      startDate: data.startDate,
      endDate: data.endDate,
      reason: data.reason,
      status: 'pending',
      requestedAt: `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    };
    const updated = [newReq, ...leaveRequests];
    setLeaveRequests(updated);
    saveToStorage('leave_requests', updated);
    recordAuditLog({
      entityType: 'leave_expense',
      entityId: newReq.id,
      entityLabel: `${currentUser.name} · ${data.leaveType.toUpperCase()} Leave`,
      action: 'submitted',
      summary: `Leave requested (${data.startDate} to ${data.endDate}): ${data.reason}`,
    });
  };

  const approveLeaveRequest = (leaveId: string) => {
    const target = leaveRequests.find((r) => r.id === leaveId);
    const updated = leaveRequests.map((r) =>
      r.id === leaveId ? { ...r, status: 'approved' as const, approvedBy: `${currentUser.name} (${currentUser.employeeId})` } : r
    );
    setLeaveRequests(updated);
    saveToStorage('leave_requests', updated);

    if (target) {
      recordAuditLog({
        entityType: 'leave_expense',
        entityId: leaveId,
        entityLabel: `${target.userName} · ${target.leaveType.toUpperCase()} Leave`,
        action: 'approved',
        summary: `Approved leave (${target.startDate} to ${target.endDate})`,
        changes: [{ field: 'status', from: target.status, to: 'approved' }],
      });
      postErpSystemAlert(
        `[ERP · HR] Leave Approved: ${target.userName} • ${target.leaveType.toUpperCase()} (${target.startDate} to ${target.endDate}). Authorized by ${currentUser.name}.`
      );
    }
  };

  const rejectLeaveRequest = (leaveId: string) => {
    const target = leaveRequests.find((r) => r.id === leaveId);
    const updated = leaveRequests.map((r) =>
      r.id === leaveId ? { ...r, status: 'rejected' as const, approvedBy: `${currentUser.name} (${currentUser.employeeId})` } : r
    );
    setLeaveRequests(updated);
    saveToStorage('leave_requests', updated);

    if (target) {
      recordAuditLog({
        entityType: 'leave_expense',
        entityId: leaveId,
        entityLabel: `${target.userName} · ${target.leaveType.toUpperCase()} Leave`,
        action: 'rejected',
        summary: `Declined leave (${target.startDate} to ${target.endDate})`,
        changes: [{ field: 'status', from: target.status, to: 'rejected' }],
      });
      postErpSystemAlert(
        `[ERP · HR] Leave Declined: ${target.userName} • ${target.leaveType.toUpperCase()} (${target.startDate} to ${target.endDate}). Decided by ${currentUser.name}.`
      );
    }
  };

  const submitExpenseRequest = (data: {
    category: ExpenseRequest['category'];
    amount: string;
    date: string;
    description: string;
  }) => {
    const newExp: ExpenseRequest = {
      id: `exp-${Date.now()}`,
      userId: currentUser.id,
      userName: `${currentUser.name} (${currentUser.employeeId})`,
      role: currentUser.role,
      category: data.category,
      amount: data.amount,
      date: data.date,
      description: data.description,
      status: 'pending',
      requestedAt: `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    };
    const updated = [newExp, ...expenseRequests];
    setExpenseRequests(updated);
    saveToStorage('expense_requests', updated);
    recordAuditLog({
      entityType: 'leave_expense',
      entityId: newExp.id,
      entityLabel: `${currentUser.name} · ${data.amount} Expense`,
      action: 'submitted',
      summary: `Expense claim (${data.category}) for ${data.amount}: ${data.description}`,
    });
  };

  const approveExpenseRequest = (expenseId: string) => {
    const target = expenseRequests.find((r) => r.id === expenseId);
    const updated = expenseRequests.map((r) =>
      r.id === expenseId ? { ...r, status: 'approved' as const, approvedBy: `${currentUser.name} (${currentUser.employeeId})` } : r
    );
    setExpenseRequests(updated);
    saveToStorage('expense_requests', updated);
    if (target) {
      recordAuditLog({
        entityType: 'leave_expense',
        entityId: expenseId,
        entityLabel: `${target.userName} · ${target.amount} Expense`,
        action: 'approved',
        summary: `Approved expense claim (${target.category}) for ${target.amount}`,
        changes: [{ field: 'status', from: target.status, to: 'approved' }],
      });
      postErpSystemAlert(
        `[ERP · Finance] Expense Approved: ${target.userName} • ${target.amount} (${target.category}). Authorized by ${currentUser.name}.`
      );
    }
  };

  const rejectExpenseRequest = (expenseId: string) => {
    const target = expenseRequests.find((r) => r.id === expenseId);
    const updated = expenseRequests.map((r) =>
      r.id === expenseId ? { ...r, status: 'rejected' as const, approvedBy: `${currentUser.name} (${currentUser.employeeId})` } : r
    );
    setExpenseRequests(updated);
    saveToStorage('expense_requests', updated);
    if (target) {
      recordAuditLog({
        entityType: 'leave_expense',
        entityId: expenseId,
        entityLabel: `${target.userName} · ${target.amount} Expense`,
        action: 'rejected',
        summary: `Declined expense claim (${target.category}) for ${target.amount}`,
        changes: [{ field: 'status', from: target.status, to: 'rejected' }],
      });
    }
  };

  const addLead = (leadData: Omit<ClientHunterLead, 'id'>): ClientHunterLead => {
    const newLead: ClientHunterLead = {
      ...leadData,
      id: `lead-${Date.now()}`,
      lastActivity: 'Just now',
      enteredBy: leadData.enteredBy || currentUser.name,
      crmStage: leadData.crmStage || 'prospect',
    };
    const updated = [newLead, ...leads];
    setLeads(updated);
    saveToStorage('leads', updated);
    recordAuditLog({
      entityType: 'deal',
      entityId: newLead.id,
      entityLabel: newLead.companyName,
      action: 'created',
      summary: `Added deal for ${newLead.companyName} (${newLead.estimatedBudget})`,
    });
    return newLead;
  };

  const updateLeadStatus = (
    leadId: string,
    status: ClientHunterLead['outboundStatus'],
    stage?: ClientHunterLead['crmStage']
  ) => {
    const prev = leads.find((l) => l.id === leadId);
    const updated = leads.map((l) =>
      l.id === leadId
        ? {
            ...l,
            outboundStatus: status,
            ...(stage ? { crmStage: stage } : {}),
            lastActivity: 'Updated today',
          }
        : l
    );
    setLeads(updated);
    saveToStorage('leads', updated);
    if (prev) {
      const changes: AuditFieldChange[] = [];
      if (prev.outboundStatus !== status) changes.push({ field: 'outboundStatus', from: prev.outboundStatus, to: status });
      if (stage && prev.crmStage !== stage) changes.push({ field: 'crmStage', from: prev.crmStage, to: stage });
      recordAuditLog({
        entityType: 'deal',
        entityId: leadId,
        entityLabel: prev.companyName,
        action: 'updated',
        summary: `Updated deal status for ${prev.companyName} -> ${stage || status}`,
        changes,
      });
    }
  };

  const deleteLead = (leadId: string) => {
    const prev = leads.find((l) => l.id === leadId);
    const updated = leads.filter((l) => l.id !== leadId);
    setLeads(updated);
    saveToStorage('leads', updated, 'replace');
    if (prev) {
      recordAuditLog({
        entityType: 'deal',
        entityId: leadId,
        entityLabel: prev.companyName,
        action: 'deleted',
        summary: `Deleted deal ${prev.companyName}`,
      });
    }
  };

  const normalizeClientKey = (val?: string) => (val || '').trim().toLowerCase();

  const parseCurrencyNumber = (val?: string) => {
    if (!val) return 0;
    const n = Number(val.replace(/[^\d.]/g, ''));
    return Number.isFinite(n) ? n : 0;
  };

  const formatCurrencyInr = (num: number) => `₹${Math.max(0, num).toLocaleString('en-IN')}`;

  const updateLead = (leadId: string, patch: Partial<ClientHunterLead>) => {
    const prev = leads.find((l) => l.id === leadId);
    const updated = leads.map((l) => (l.id === leadId ? { ...l, ...patch, lastActivity: 'Updated today' } : l));
    setLeads(updated);
    saveToStorage('leads', updated);
    if (prev) {
      const prevKey = normalizeClientKey(prev.companyName);
      if (prevKey && (patch.companyName !== undefined || patch.decisionMaker !== undefined || patch.estimatedBudget !== undefined || patch.detectedFriction !== undefined)) {
        const nextCustomers = customers.map((c) => {
          if (normalizeClientKey(c.company) !== prevKey && normalizeClientKey(c.name) !== prevKey) return c;
          return {
            ...c,
            ...(patch.companyName ? { company: patch.companyName, name: patch.companyName } : {}),
            ...(patch.decisionMaker ? { contactPerson: patch.decisionMaker } : {}),
            ...(patch.estimatedBudget ? { openPipeline: patch.estimatedBudget } : {}),
            ...(patch.detectedFriction ? { workScope: patch.detectedFriction } : {}),
          };
        });
        setCustomers(nextCustomers);
        saveToStorage('customers', nextCustomers);

        const nextInvoices = invoices.map((inv) => {
          if (normalizeClientKey(inv.company) !== prevKey) return inv;
          const nextAmount = patch.estimatedBudget ?? inv.amount;
          const totalNum = parseCurrencyNumber(nextAmount);
          const paidNum = inv.status === 'Paid' ? totalNum : Math.min(totalNum, parseCurrencyNumber(inv.paidAmount));
          return {
            ...inv,
            ...(patch.companyName ? { company: patch.companyName } : {}),
            ...(patch.decisionMaker ? { client: patch.decisionMaker } : {}),
            amount: nextAmount,
            paidAmount: formatCurrencyInr(paidNum),
            items: inv.items.length === 1 ? [{ ...inv.items[0], amount: nextAmount }] : inv.items,
          };
        });
        setInvoices(nextInvoices);
        saveToStorage('invoices', nextInvoices);
      }

      const changes: AuditFieldChange[] = (Object.keys(patch) as (keyof ClientHunterLead)[])
        .filter((k) => prev[k] !== patch[k])
        .map((k) => ({ field: String(k), from: String(prev[k] ?? ''), to: String(patch[k] ?? '') }));
      recordAuditLog({
        entityType: 'deal',
        entityId: leadId,
        entityLabel: patch.companyName || prev.companyName,
        action: 'updated',
        summary: `Updated deal ${patch.companyName || prev.companyName}`,
        changes,
      });
    }
  };

  const addCustomer = (c: Omit<CustomerRecord, 'id'>): CustomerRecord => {
    const created: CustomerRecord = { ...c, id: `cust-${Date.now()}` };
    const updated = [created, ...customers];
    setCustomers(updated);
    saveToStorage('customers', updated);

    const clientKey = normalizeClientKey(created.company || created.name);
    const hasDeal = leads.some((l) => normalizeClientKey(l.companyName) === clientKey);
    if (!hasDeal && clientKey) {
      const linkedDeal: ClientHunterLead = {
        id: `lead-${Date.now()}`,
        companyName: created.company || created.name,
        decisionMaker: created.contactPerson,
        estimatedBudget: created.openPipeline || '₹0',
        signalSource: 'Customer Directory',
        detectedFriction: created.workScope || 'Retainer & Marketing',
        outboundStatus: 'Deal Active',
        crmStage: 'won',
        lastActivity: 'Synced from Customer Directory',
      };
      const nextLeads = [linkedDeal, ...leads];
      setLeads(nextLeads);
      saveToStorage('leads', nextLeads);
    }

    const hasInvoice = invoices.some((inv) => normalizeClientKey(inv.company) === clientKey);
    if (!hasInvoice && clientKey) {
      const nextNum = `# AST-INV-${String(invoices.length + 1).padStart(3, '0')}`;
      const linkedInvoice: InvoiceRecord = {
        id: `inv-${Date.now()}`,
        num: nextNum,
        due: `${created.joinedMonth || 'Current'} Billing`,
        status: 'Active Review',
        amount: created.openPipeline || '₹0',
        paidAmount: '₹0',
        company: created.company || created.name,
        client: created.contactPerson,
        role: created.role || 'Retainer',
        items: [
          {
            desc: created.workScope || 'Monthly Marketing & Lead Gen Retainer',
            amount: created.openPipeline || '₹0',
          },
        ],
      };
      const nextInvoices = [linkedInvoice, ...invoices];
      setInvoices(nextInvoices);
      saveToStorage('invoices', nextInvoices);
    }

    recordAuditLog({
      entityType: 'customer',
      entityId: created.id,
      entityLabel: created.company || created.name,
      action: 'created',
      summary: `Created customer ${created.company || created.name} (${created.tier}) — synced to Pipeline & Invoices`,
    });
    return created;
  };

  const updateCustomer = (id: string, patch: Partial<CustomerRecord>) => {
    const prev = customers.find((c) => c.id === id);
    const updated = customers.map((c) => (c.id === id ? { ...c, ...patch } : c));
    setCustomers(updated);
    saveToStorage('customers', updated);
    if (prev) {
      const nextCust = { ...prev, ...patch };
      const prevKeys = new Set(
        [normalizeClientKey(prev.company), normalizeClientKey(prev.name)].filter(Boolean)
      );

      if (prevKeys.size > 0) {
        const nextLeads = leads.map((l) => {
          if (!prevKeys.has(normalizeClientKey(l.companyName))) return l;
          return {
            ...l,
            companyName: nextCust.company || nextCust.name,
            decisionMaker: nextCust.contactPerson || l.decisionMaker,
            estimatedBudget: nextCust.openPipeline || l.estimatedBudget,
            detectedFriction: nextCust.workScope || l.detectedFriction,
            lastActivity: 'Synced from Customer Directory',
          };
        });
        setLeads(nextLeads);
        saveToStorage('leads', nextLeads);

        const nextInvoices = invoices.map((inv) => {
          if (!prevKeys.has(normalizeClientKey(inv.company))) return inv;
          const nextAmount = patch.openPipeline !== undefined ? nextCust.openPipeline : inv.amount;
          const totalNum = parseCurrencyNumber(nextAmount);
          const paidNum =
            inv.status === 'Paid'
              ? totalNum
              : Math.min(totalNum, parseCurrencyNumber(inv.paidAmount));
          const nextStatus: InvoiceRecord['status'] =
            paidNum >= totalNum && totalNum > 0
              ? 'Paid'
              : paidNum > 0
              ? 'Partial'
              : inv.status === 'Paid'
              ? 'Active Review'
              : inv.status;
          return {
            ...inv,
            company: nextCust.company || nextCust.name,
            client: nextCust.contactPerson || inv.client,
            role: nextCust.role || inv.role,
            amount: nextAmount,
            paidAmount: formatCurrencyInr(paidNum),
            status: nextStatus,
            items:
              inv.items.length === 1
                ? [
                    {
                      desc: patch.workScope ? nextCust.workScope : inv.items[0].desc,
                      amount: nextAmount,
                    },
                  ]
                : inv.items,
          };
        });
        setInvoices(nextInvoices);
        saveToStorage('invoices', nextInvoices);
      }

      const changes: AuditFieldChange[] = (Object.keys(patch) as (keyof CustomerRecord)[])
        .filter((k) => prev[k] !== patch[k])
        .map((k) => ({ field: String(k), from: String(prev[k] ?? ''), to: String(patch[k] ?? '') }));
      recordAuditLog({
        entityType: 'customer',
        entityId: id,
        entityLabel: patch.company || prev.company || prev.name,
        action: 'updated',
        summary: `Updated customer ${patch.company || prev.company || prev.name} across Directory, Pipeline & Invoices`,
        changes,
      });
    }
  };

  const deleteCustomer = (id: string) => {
    const prev = customers.find((c) => c.id === id);
    const updated = customers.filter((c) => c.id !== id);
    setCustomers(updated);
    saveToStorage('customers', updated, 'replace');
    if (prev) {
      const prevKeys = new Set(
        [normalizeClientKey(prev.company), normalizeClientKey(prev.name)].filter(Boolean)
      );
      if (prevKeys.size > 0) {
        const nextLeads = leads.filter((l) => !prevKeys.has(normalizeClientKey(l.companyName)));
        setLeads(nextLeads);
        saveToStorage('leads', nextLeads, 'replace');

        const nextInvoices = invoices.filter((inv) => !prevKeys.has(normalizeClientKey(inv.company)));
        setInvoices(nextInvoices);
        saveToStorage('invoices', nextInvoices, 'replace');
      }

      recordAuditLog({
        entityType: 'customer',
        entityId: id,
        entityLabel: prev.company || prev.name,
        action: 'deleted',
        summary: `Deleted customer ${prev.company || prev.name} and linked records`,
      });
    }
  };

  const addInvoice = (inv: Omit<InvoiceRecord, 'id'>): InvoiceRecord => {
    const created: InvoiceRecord = { ...inv, id: `inv-${Date.now()}` };
    const updated = [created, ...invoices];
    setInvoices(updated);
    saveToStorage('invoices', updated);
    recordAuditLog({
      entityType: 'invoice',
      entityId: created.id,
      entityLabel: `${created.num} · ${created.company}`,
      action: created.status === 'Paid' ? 'paid' : 'created',
      summary: `Created invoice ${created.num} for ${created.company} (${created.amount}, ${created.status})`,
    });
    if (created.status === 'Paid') {
      postErpSystemAlert(
        `[ERP · Finance] Invoice ${created.num} (${created.company}) settled in full — ${created.amount}. Logged by ${currentUser.name}.`
      );
    }
    return created;
  };

  const updateInvoice = (id: string, patch: Partial<InvoiceRecord>) => {
    const prev = invoices.find((inv) => inv.id === id);
    const updated = invoices.map((inv) => (inv.id === id ? { ...inv, ...patch } : inv));
    setInvoices(updated);
    saveToStorage('invoices', updated);
    if (prev) {
      const nextInv = { ...prev, ...patch };
      const prevKey = normalizeClientKey(prev.company);
      if (prevKey && (patch.company !== undefined || patch.client !== undefined || patch.amount !== undefined)) {
        const nextCustomers = customers.map((c) => {
          if (normalizeClientKey(c.company) !== prevKey && normalizeClientKey(c.name) !== prevKey) return c;
          return {
            ...c,
            ...(patch.company ? { company: patch.company, name: patch.company } : {}),
            ...(patch.client ? { contactPerson: patch.client } : {}),
            ...(patch.amount ? { openPipeline: patch.amount } : {}),
          };
        });
        setCustomers(nextCustomers);
        saveToStorage('customers', nextCustomers);

        const nextLeads = leads.map((l) => {
          if (normalizeClientKey(l.companyName) !== prevKey) return l;
          return {
            ...l,
            ...(patch.company ? { companyName: patch.company } : {}),
            ...(patch.client ? { decisionMaker: patch.client } : {}),
            ...(patch.amount ? { estimatedBudget: patch.amount } : {}),
          };
        });
        setLeads(nextLeads);
        saveToStorage('leads', nextLeads);
      }

      const changes: AuditFieldChange[] = (['status', 'amount', 'paidAmount', 'due', 'company'] as const)
        .filter((k) => patch[k] !== undefined && prev[k] !== patch[k])
        .map((k) => ({ field: k, from: String(prev[k] ?? ''), to: String(patch[k] ?? '') }));
      const becamePaid = prev.status !== 'Paid' && nextInv.status === 'Paid';
      recordAuditLog({
        entityType: 'invoice',
        entityId: id,
        entityLabel: `${nextInv.num} · ${nextInv.company}`,
        action: becamePaid ? 'paid' : 'updated',
        summary: becamePaid
          ? `Marked invoice ${nextInv.num} (${nextInv.company}) as Paid (${nextInv.amount})`
          : `Updated invoice ${nextInv.num} (${nextInv.company})`,
        changes,
      });
      if (becamePaid) {
        postErpSystemAlert(
          `[ERP · Finance] Invoice ${nextInv.num} (${nextInv.company}) marked Paid — ${nextInv.amount} settled. Authorized by ${currentUser.name}.`
        );
      }
    }
  };

  const deleteInvoice = (id: string) => {
    const prev = invoices.find((inv) => inv.id === id);
    const updated = invoices.filter((inv) => inv.id !== id);
    setInvoices(updated);
    saveToStorage('invoices', updated, 'replace');
    if (prev) {
      recordAuditLog({
        entityType: 'invoice',
        entityId: id,
        entityLabel: `${prev.num} · ${prev.company}`,
        action: 'deleted',
        summary: `Deleted invoice ${prev.num} (${prev.company})`,
      });
    }
  };

  const addTeamMember = (member: {
    name: string;
    email: string;
    role: Role;
    designation: string;
    department: string;
    supervisorId?: string;
    password?: string;
  }): UserProfile => {
    const prefix = member.role === 'intern' ? 'INT' : member.role === 'marketing_exec' ? 'DME' : 'AX';
    const empId = `${prefix}-${String(users.length + 1).padStart(2, '0')}`;
    const newMember: UserProfile = {
      id: `user-${Date.now()}`,
      employeeId: empId,
      name: member.name.trim(),
      email: member.email.trim(),
      customEmail: member.email.trim(),
      role: member.role,
      designation: member.designation.trim() || 'Team Member',
      avatarIcon: member.role === 'developer' ? 'systems' : member.role === 'founder' ? 'executive' : 'marketing',
      status: 'approved',
      joinedAt: new Date().toISOString().split('T')[0],
      clockedIn: false,
      department: member.department.trim() || 'Operations',
      isVerified: true,
      isCoFounder: member.role === 'founder',
      supervisorId: member.supervisorId,
      password: member.password?.trim() || `astrivix@${empId.toLowerCase()}`,
    };
    const updated = [...users, newMember];
    setUsers(updated);
    saveToStorage('users', updated);
    recordAuditLog({
      entityType: 'member',
      entityId: newMember.id,
      entityLabel: `${newMember.name} (${newMember.employeeId})`,
      action: 'created',
      summary: `Added team member ${newMember.name} as ${newMember.designation}`,
    });
    return newMember;
  };

  const updateTeamMember = (userId: string, patch: Partial<UserProfile>) => {
    const prev = users.find((u) => u.id === userId);
    const updated = users.map((u) =>
      u.id === userId
        ? {
            ...u,
            ...patch,
            isCoFounder: patch.role ? patch.role === 'founder' : u.isCoFounder,
          }
        : u
    );
    setUsers(updated);
    saveToStorage('users', updated);
    if (prev) {
      const changes: AuditFieldChange[] = (['name', 'email', 'role', 'designation', 'department', 'supervisorId'] as const)
        .filter((k) => patch[k] !== undefined && prev[k] !== patch[k])
        .map((k) => ({ field: k, from: String(prev[k] ?? ''), to: String(patch[k] ?? '') }));
      recordAuditLog({
        entityType: 'member',
        entityId: userId,
        entityLabel: `${patch.name || prev.name} (${prev.employeeId})`,
        action: 'updated',
        summary: `Updated team member ${patch.name || prev.name}`,
        changes,
      });
    }
    if (currentUser.id === userId) {
      const updatedCur = updated.find((u) => u.id === userId);
      if (updatedCur) {
        setCurrentUser(updatedCur);
        saveToStorage('current_user', updatedCur);
      }
    }
  };

  const deleteTeamMember = (userId: string) => {
    const prev = users.find((u) => u.id === userId);
    const updated = users.filter((u) => u.id !== userId);
    if (updated.length === 0) return;
    setUsers(updated);
    saveToStorage('users', updated, 'replace');
    if (prev) {
      recordAuditLog({
        entityType: 'member',
        entityId: userId,
        entityLabel: `${prev.name} (${prev.employeeId})`,
        action: 'deleted',
        summary: `Removed team member ${prev.name} (${prev.employeeId})`,
      });
    }
    if (currentUser.id === userId) {
      setCurrentUser(updated[0]);
      saveToStorage('current_user', updated[0]);
    }
  };

  const addObjective = (obj: Omit<TeamObjective, 'id' | 'createdAt'>): TeamObjective => {
    const newObj: TeamObjective = {
      ...obj,
      id: `obj-${Date.now()}`,
      createdAt: 'Just now',
    };
    const updated = [newObj, ...objectives];
    setObjectives(updated);
    saveToStorage('objectives', updated);
    return newObj;
  };

  const updateObjectiveStatus = (objId: string, status: ObjectiveStatus) => {
    const updated = objectives.map((o) => (o.id === objId ? { ...o, status } : o));
    setObjectives(updated);
    saveToStorage('objectives', updated);
  };

  const submitWorkDeliverable = (
    sub: Omit<WorkSubmission, 'id' | 'status' | 'submittedAt'>
  ): WorkSubmission => {
    const newSub: WorkSubmission = {
      ...sub,
      id: `sub-${Date.now()}`,
      status: 'pending',
      submittedAt: 'Just now',
    };
    const updated = [newSub, ...submissions];
    setSubmissions(updated);
    saveToStorage('submissions', updated);
    if (sub.objectiveId) {
      updateObjectiveStatus(sub.objectiveId, 'submitted');
    }
    recordAuditLog({
      entityType: 'submission',
      entityId: newSub.id,
      entityLabel: newSub.title,
      action: 'submitted',
      summary: `${newSub.submitterName} submitted deliverable "${newSub.title}"`,
    });
    return newSub;
  };

  const reviewWorkSubmission = (
    subId: string,
    status: 'approved' | 'revision_needed',
    reviewNote?: string
  ) => {
    const target = submissions.find((s) => s.id === subId);
    const updated = submissions.map((s) =>
      s.id === subId
        ? {
            ...s,
            status,
            reviewNote: reviewNote || s.reviewNote,
            reviewedBy: currentUser.name,
            reviewedAt: 'Just now',
          }
        : s
    );
    setSubmissions(updated);
    saveToStorage('submissions', updated);
    if (target?.objectiveId) {
      updateObjectiveStatus(target.objectiveId, status === 'approved' ? 'approved' : 'revision_needed');
    }
    if (target) {
      recordAuditLog({
        entityType: 'submission',
        entityId: subId,
        entityLabel: target.title,
        action: status === 'approved' ? 'approved' : 'rejected',
        summary: `${status === 'approved' ? 'Approved' : 'Requested revision on'} "${target.title}" (${target.submitterName})`,
        changes: [{ field: 'status', from: target.status, to: status }],
      });
      if (status === 'approved') {
        postErpSystemAlert(
          `[ERP · Supervision] Deliverable Approved: "${target.title}" by ${target.submitterName}. Signed off by ${currentUser.name}.`
        );
      }
    }
  };

  const resetToDefault = () => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <ErpContext.Provider
      value={{
        currentUser,
        users,
        isAuthenticated,
        loginWithCredentials,
        logout,
        updateUserPassword,
        invites,
        approvalRequests,
        dailyDrops,
        chatMessages,
        memos,
        kanbanTasks,
        vaultAssets,
        leaveRequests,
        earlyClockOutRequests,
        hasSubmittedDailyReport,
        hasApprovedEarlyClockOut,
        requestEarlyClockOut,
        respondToEarlyClockOut,
        canClockOut,
        leads,
        campaigns,
        isAiThinking,
        isCoFounder,
        actingPersona,
        setActingPersona,
        getEffectiveSender,
        switchUser,
        loginWithGoogle,
        registerRoleSelection,
        approveRoleRequest,
        rejectRoleRequest,
        sendTeamInvite,
        verifyUserHolder,
        bulkVerifyEmails,
        clockIn,
        clockOut,
        submitDailyDrop,
        sendChatMessage,
        updateChatMessageApproval,
        submitDirectMemo,
        respondToMemo,
        updateTaskStatus,
        addTask,
        submitLeaveRequest,
        approveLeaveRequest,
        rejectLeaveRequest,
        expenseRequests,
        submitExpenseRequest,
        approveExpenseRequest,
        rejectExpenseRequest,
        auditLogs,
        addLead,
        updateLead,
        updateLeadStatus,
        deleteLead,
        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        invoices,
        addInvoice,
        updateInvoice,
        deleteInvoice,
        objectives,
        submissions,
        addTeamMember,
        updateTeamMember,
        deleteTeamMember,
        addObjective,
        updateObjectiveStatus,
        submitWorkDeliverable,
        reviewWorkSubmission,
        accentTheme,
        setAccentTheme,
        selectedTeam,
        setSelectedTeam,
        reviewDailyDrop,
        resetToDefault,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}

export function useErp() {
  const context = useContext(ErpContext);
  if (!context) {
    throw new Error('useErp must be used within an ErpProvider');
  }
  return context;
}
