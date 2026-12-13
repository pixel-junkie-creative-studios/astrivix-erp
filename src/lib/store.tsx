'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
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
  const [vaultAssets] = useState<VaultAsset[]>(INITIAL_VAULT_ASSETS);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [earlyClockOutRequests, setEarlyClockOutRequests] = useState<EarlyClockOutRequest[]>([]);
  const [leads, setLeads] = useState<ClientHunterLead[]>(INITIAL_CLIENT_HUNTER_LEADS);
  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(INITIAL_INVOICES);
  const [campaigns] = useState<AdCampaign[]>(INITIAL_CAMPAIGNS);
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

  // Initialize from LocalStorage if available
  useEffect(() => {
    if (typeof window !== 'undefined') {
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
    }
  }, []);

  // Sync state to LocalStorage
  const saveToStorage = (key: string, data: unknown) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(data));
    }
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
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const updatedUsers = users.map((u) => (u.id === targetId ? { ...u, clockedIn: true, clockInTime: nowStr } : u));
    setUsers(updatedUsers);
    saveToStorage('users', updatedUsers);

    if (currentUser.id === targetId) {
      const updatedCur = { ...currentUser, clockedIn: true, clockInTime: nowStr };
      setCurrentUser(updatedCur);
      saveToStorage('current_user', updatedCur);
    }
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
    const check = canClockOut(targetId);

    if (!force && !check.allowed) {
      return false;
    }

    const updatedUsers = users.map((u) => (u.id === targetId ? { ...u, clockedIn: false } : u));
    setUsers(updatedUsers);
    saveToStorage('users', updatedUsers);

    if (currentUser.id === targetId) {
      const updatedCur = { ...currentUser, clockedIn: false };
      setCurrentUser(updatedCur);
      saveToStorage('current_user', updatedCur);
    }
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

    const updatedChat = [...chatMessages, newMsg];
    setChatMessages(updatedChat);
    saveToStorage('chat', updatedChat);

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
  };

  const approveLeaveRequest = (leaveId: string) => {
    const target = leaveRequests.find((r) => r.id === leaveId);
    const updated = leaveRequests.map((r) =>
      r.id === leaveId ? { ...r, status: 'approved' as const, approvedBy: `${currentUser.name} (${currentUser.employeeId})` } : r
    );
    setLeaveRequests(updated);
    saveToStorage('leave_requests', updated);

    if (target) {
      sendChatMessage(
        `✓ Leave Request Approved: ${target.userName} • ${target.leaveType.toUpperCase()} (${target.startDate} to ${target.endDate}). Authorized by ${currentUser.name}.`,
        'general'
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
      sendChatMessage(
        `✕ Leave Request Declined: ${target.userName} • ${target.leaveType.toUpperCase()} (${target.startDate} to ${target.endDate}). Decided by ${currentUser.name}.`,
        'general'
      );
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
    return newLead;
  };

  const updateLeadStatus = (
    leadId: string,
    status: ClientHunterLead['outboundStatus'],
    stage?: ClientHunterLead['crmStage']
  ) => {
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
  };

  const deleteLead = (leadId: string) => {
    const updated = leads.filter((l) => l.id !== leadId);
    setLeads(updated);
    saveToStorage('leads', updated);
  };

  const updateLead = (leadId: string, patch: Partial<ClientHunterLead>) => {
    const updated = leads.map((l) => (l.id === leadId ? { ...l, ...patch, lastActivity: 'Updated today' } : l));
    setLeads(updated);
    saveToStorage('leads', updated);
  };

  const addCustomer = (c: Omit<CustomerRecord, 'id'>): CustomerRecord => {
    const created: CustomerRecord = { ...c, id: `cust-${Date.now()}` };
    const updated = [created, ...customers];
    setCustomers(updated);
    saveToStorage('customers', updated);
    return created;
  };

  const updateCustomer = (id: string, patch: Partial<CustomerRecord>) => {
    const updated = customers.map((c) => (c.id === id ? { ...c, ...patch } : c));
    setCustomers(updated);
    saveToStorage('customers', updated);
  };

  const deleteCustomer = (id: string) => {
    const updated = customers.filter((c) => c.id !== id);
    setCustomers(updated);
    saveToStorage('customers', updated);
  };

  const addInvoice = (inv: Omit<InvoiceRecord, 'id'>): InvoiceRecord => {
    const created: InvoiceRecord = { ...inv, id: `inv-${Date.now()}` };
    const updated = [created, ...invoices];
    setInvoices(updated);
    saveToStorage('invoices', updated);
    return created;
  };

  const updateInvoice = (id: string, patch: Partial<InvoiceRecord>) => {
    const updated = invoices.map((inv) => (inv.id === id ? { ...inv, ...patch } : inv));
    setInvoices(updated);
    saveToStorage('invoices', updated);
  };

  const deleteInvoice = (id: string) => {
    const updated = invoices.filter((inv) => inv.id !== id);
    setInvoices(updated);
    saveToStorage('invoices', updated);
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
    return newMember;
  };

  const updateTeamMember = (userId: string, patch: Partial<UserProfile>) => {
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
    if (currentUser.id === userId) {
      const updatedCur = updated.find((u) => u.id === userId);
      if (updatedCur) {
        setCurrentUser(updatedCur);
        saveToStorage('current_user', updatedCur);
      }
    }
  };

  const deleteTeamMember = (userId: string) => {
    const updated = users.filter((u) => u.id !== userId);
    if (updated.length === 0) return;
    setUsers(updated);
    saveToStorage('users', updated);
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
