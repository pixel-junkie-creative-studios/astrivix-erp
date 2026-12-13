'use client';

import React, { useState, useRef } from 'react';
import { useErp } from '@/lib/store';
import { ExpenseRequest, Role, UserProfile } from '@/types';
import { AuditLogPanel } from './AuditLogPanel';
import {
  Users,
  UserPlus,
  Trash2,
  Edit3,
  CheckCircle2,
  Clock,
  Send,
  LogIn,
  LogOut,
  Target,
  FileCheck2,
  MessageSquare,
  ShieldCheck,
  X,
  AlertCircle,
  Calendar,
  Receipt,
  History,
} from 'lucide-react';

const ROLE_LABELS: Record<Role, string> = {
  founder: 'Co-Founder / Supervisor',
  bdm: 'Business Development',
  operations: 'Operations',
  developer: 'Engineering',
  sales: 'Sales Executive',
  marketer: 'Marketing',
  marketing_exec: 'Digital Marketing Exec',
  intern: 'Intern',
  guest: 'Guest',
};

export const TeamSupervisionView: React.FC = () => {
  const {
    currentUser,
    users,
    isAuthenticated,
    isCoFounder,
    loginWithCredentials,
    logout,
    switchUser,
    clockIn,
    clockOut,
    hasSubmittedDailyReport,
    submitDailyDrop,
    dailyDrops,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
    objectives,
    addObjective,
    updateObjectiveStatus,
    submissions,
    submitWorkDeliverable,
    reviewWorkSubmission,
    chatMessages,
    sendChatMessage,
    leaveRequests,
    submitLeaveRequest,
    approveLeaveRequest,
    rejectLeaveRequest,
    expenseRequests,
    submitExpenseRequest,
    approveExpenseRequest,
    rejectExpenseRequest,
    auditLogs,
  } = useErp();

  const isSupervisor =
    isCoFounder ||
    currentUser.role === 'founder' ||
    currentUser.id === 'user-romy' ||
    currentUser.id === 'user-akshay';

  const getVisibleDesignation = (u: UserProfile) => {
    if (!isSupervisor) {
      if (u.id === 'user-akshay') return 'Head of Growth';
      if (u.id === 'user-romy') return 'Head of Operations';
      return u.designation.replace(/Co-Founder\s*&\s*/i, '');
    }
    return u.designation;
  };

  const isRestrictedStaff =
    currentUser.role === 'intern' ||
    currentUser.role === 'marketing_exec' ||
    currentUser.role === 'marketer';

  const [activeSubTab, setActiveSubTab] = useState<'workspace' | 'supervision' | 'audit'>(
    isSupervisor ? 'supervision' : 'workspace'
  );

  const effectiveSubTab = isRestrictedStaff ? 'workspace' : activeSubTab;
  const [notice, setNotice] = useState<string | null>(null);

  // In-app Login State
  const [showLoginBox, setShowLoginBox] = useState(false);
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Add / Edit Member State
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<UserProfile | null>(null);
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState<Role>('intern');
  const [memberDesignation, setMemberDesignation] = useState('Growth & Marketing Intern');
  const [memberDept, setMemberDept] = useState('Interns & Outreach');
  const [memberSupervisor, setMemberSupervisor] = useState('user-akshay');
  const [memberPassword, setMemberPassword] = useState('');

  // Objective Assignment State
  const [objTitle, setObjTitle] = useState('');
  const [objDesc, setObjDesc] = useState('');
  const [objAssigneeId, setObjAssigneeId] = useState(
    users.find((u) => u.role === 'intern' || u.role === 'marketing_exec')?.id || users[0]?.id || ''
  );
  const [objDueDate, setObjDueDate] = useState('2026-12-15');

  // Deliverable Submission State
  const [subObjectiveId, setSubObjectiveId] = useState('');
  const [subTitle, setSubTitle] = useState('');
  const [subUrl, setSubUrl] = useState('');
  const [subNotes, setSubNotes] = useState('');

  // Supervision Chat State
  const [chatInput, setChatInput] = useState('');

  // Common Daily Report to Head of Growth State
  const [showDailyReportModal, setShowDailyReportModal] = useState(false);
  const [drWins, setDrWins] = useState('');
  const [drBlockers, setDrBlockers] = useState('');
  const [drTomorrow, setDrTomorrow] = useState('');
  const [drLeads, setDrLeads] = useState('5');
  const hasFiledToday = hasSubmittedDailyReport(currentUser.id);

  // Staff Self-Service Leave / Expense Quick Request State
  const [reqKind, setReqKind] = useState<'leave' | 'expense'>('leave');
  const [leaveType, setLeaveType] = useState<'pto' | 'sick' | 'emergency'>('pto');
  const [leaveStart, setLeaveStart] = useState('2026-12-16');
  const [leaveEnd, setLeaveEnd] = useState('2026-12-16');
  const [leaveReason, setLeaveReason] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseRequest['category']>('travel');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState('2026-12-14');
  const [expDesc, setExpDesc] = useState('');

  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashNotice = (msg: string) => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setNotice(msg);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 3500);
  };

  const handleInAppLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = loginWithCredentials(loginId, loginPass);
    if (!res.success) {
      setLoginError(res.message || 'Login failed');
      return;
    }
    setLoginId('');
    setLoginPass('');
    setShowLoginBox(false);
    flashNotice('Signed in successfully.');
  };

  const openAddModal = () => {
    setEditingMember(null);
    setMemberName('');
    setMemberEmail('');
    setMemberRole('intern');
    setMemberDesignation('Growth & Marketing Intern');
    setMemberDept('Interns & Outreach');
    setMemberSupervisor('user-akshay');
    setMemberPassword('');
    setIsAddMemberOpen(true);
  };

  const openEditModal = (u: UserProfile) => {
    setEditingMember(u);
    setMemberName(u.name);
    setMemberEmail(u.email);
    setMemberRole(u.role);
    setMemberDesignation(u.designation);
    setMemberDept(u.department);
    setMemberSupervisor(u.supervisorId || 'user-romy');
    setMemberPassword(u.password || '');
    setIsAddMemberOpen(true);
  };

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim() || !memberEmail.trim()) return;

    if (editingMember) {
      updateTeamMember(editingMember.id, {
        name: memberName.trim(),
        email: memberEmail.trim(),
        customEmail: memberEmail.trim(),
        role: memberRole,
        designation: memberDesignation.trim(),
        department: memberDept.trim(),
        supervisorId: memberSupervisor || undefined,
        ...(memberPassword.trim() ? { password: memberPassword.trim() } : {}),
      });
      flashNotice(`Updated ${memberName.trim()}.`);
    } else {
      addTeamMember({
        name: memberName,
        email: memberEmail,
        role: memberRole,
        designation: memberDesignation,
        department: memberDept,
        supervisorId: memberSupervisor || undefined,
        password: memberPassword || undefined,
      });
      flashNotice(`Added ${memberName.trim()} to team roster.`);
    }
    setIsAddMemberOpen(false);
  };

  const handleAssignObjective = (e: React.FormEvent) => {
    e.preventDefault();
    const assignee = users.find((u) => u.id === objAssigneeId);
    if (!objTitle.trim() || !assignee) return;

    addObjective({
      title: objTitle.trim(),
      description: objDesc.trim() || 'Assigned via Supervision Console.',
      assigneeId: assignee.id,
      assigneeName: assignee.name,
      supervisorId: currentUser.id,
      supervisorName: currentUser.name,
      dueDate: objDueDate,
      status: 'assigned',
    });

    setObjTitle('');
    setObjDesc('');
    flashNotice(`Objective assigned to ${assignee.name}.`);
  };

  const handleSubmitWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subTitle.trim()) return;

    submitWorkDeliverable({
      objectiveId: subObjectiveId || undefined,
      submitterId: currentUser.id,
      submitterName: currentUser.name,
      submitterRole: currentUser.role,
      supervisorId: currentUser.supervisorId || 'user-akshay',
      title: subTitle.trim(),
      deliverableUrl: subUrl.trim() || undefined,
      notes: subNotes.trim() || 'Submitted for supervisor review.',
    });

    setSubTitle('');
    setSubUrl('');
    setSubNotes('');
    setSubObjectiveId('');
    flashNotice('Deliverable submitted for Romy & Akshay review.');
  };

  const handleSendSupervisionChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChatMessage(chatInput.trim(), 'interns-marketing');
    setChatInput('');
  };

  const supervisionMessages = chatMessages.filter(
    (m) => m.channelId === 'interns-marketing' || m.channelId === 'general-strategy'
  );

  const internAndExecUsers = users.filter(
    (u) => u.role === 'intern' || u.role === 'marketing_exec' || u.role === 'sales'
  );

  const myObjectives = isSupervisor
    ? objectives
    : objectives.filter((o) => o.assigneeId === currentUser.id);

  const getSupervisorName = (supId?: string) => {
    if (!supId) return 'Direct / Executive';
    return users.find((u) => u.id === supId)?.name || 'Supervisor';
  };

  return (
    <div className="space-y-6 text-slate-900 font-sans">
      {/* Header & Session Controls */}
      <div className="bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#0f172a] text-white flex items-center justify-center shadow-sm">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {isRestrictedStaff ? 'Staff Workspace & Daily Shift' : 'Interns, Marketing Executives & Team Supervision'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Active Session: <strong className="text-slate-900">{currentUser.name}</strong> ·{' '}
              {getVisibleDesignation(currentUser)} · Supervisor: {getSupervisorName(currentUser.supervisorId)}
            </p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                Shift: 9:30 AM – 4:00 PM
              </span>
              <span className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full border font-semibold ${
                currentUser.clockedIn
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {currentUser.clockedIn
                  ? `Active Since ${currentUser.clockInTime || '09:30 AM'}`
                  : 'Clocked Out'}
              </span>
              {!currentUser.clockedIn ? (
                <button
                  onClick={() => {
                    clockIn(currentUser.id);
                    flashNotice('Clocked in! Active shift started (9:30 AM – 4:00 PM).');
                  }}
                  className="text-[11px] font-bold px-3 py-0.5 rounded-full bg-[#0f172a] text-white hover:bg-slate-800 cursor-pointer"
                >
                  Clock In
                </button>
              ) : (
                <button
                  onClick={() => {
                    clockOut(currentUser.id, true);
                    flashNotice('Clocked out for today.');
                  }}
                  className="text-[11px] font-bold px-3 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 cursor-pointer"
                >
                  Clock Out
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {!isRestrictedStaff && (
            <div className="flex items-center p-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold">
              <button
                onClick={() => setActiveSubTab('workspace')}
                className={`px-4 py-1.5 rounded-full transition cursor-pointer ${
                  effectiveSubTab === 'workspace'
                    ? 'bg-[#0f172a] text-white font-bold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Intern &amp; Exec Workspace
              </button>
              <button
                onClick={() => setActiveSubTab('supervision')}
                className={`px-4 py-1.5 rounded-full transition cursor-pointer ${
                  effectiveSubTab === 'supervision'
                    ? 'bg-[#0f172a] text-white font-bold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Supervision &amp; Roster
              </button>
              {isSupervisor && (
                <button
                  onClick={() => setActiveSubTab('audit')}
                  className={`px-4 py-1.5 rounded-full transition cursor-pointer flex items-center gap-1.5 ${
                    effectiveSubTab === 'audit'
                      ? 'bg-[#0f172a] text-white font-bold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Audit Log ({auditLogs.length})</span>
                </button>
              )}
            </div>
          )}

          <button
            onClick={() => setShowLoginBox(!showLoginBox)}
            className="px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-800 flex items-center gap-1.5 transition cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Switch / Log In</span>
          </button>

          {isAuthenticated && (
            <button
              onClick={logout}
              className="px-3.5 py-2 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Daily Report Notification Banner -> Head of Growth */}
      <div
        className={`rounded-[24px] p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          hasFiledToday
            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
            : 'bg-amber-50 border-amber-200 text-amber-950'
        }`}
      >
        <div className="flex items-center gap-3">
          <AlertCircle className={`w-5 h-5 shrink-0 ${hasFiledToday ? 'text-emerald-600' : 'text-amber-600'}`} />
          <div className="text-xs">
            <div className="font-extrabold">
              {hasFiledToday
                ? 'Daily Report Submitted to Head of Growth (Akshay Kamal)'
                : 'Daily Report Notification: Submit Today’s Report to Head of Growth'}
            </div>
            <div className="opacity-80 mt-0.5">
              Common Format: Tasks Completed · Leads/Deliverables Count · Blockers · Tomorrow’s Plan (Shift 9:30 AM – 4:00 PM)
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowDailyReportModal(true)}
          className="px-4 py-2 rounded-full bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold shrink-0 cursor-pointer shadow-sm"
        >
          {hasFiledToday ? 'Submit Another Update' : 'Submit Daily Report →'}
        </button>
      </div>

      {/* In-App Login / Quick Persona Bar */}
      {showLoginBox && (
        <div className="bg-white border border-slate-200/80 rounded-[28px] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">
                In-App Member Login &amp; Quick Session Switch
              </h3>
              <p className="text-xs text-slate-500">
                Sign in with Employee ID or email + password, or click any member below to test their workspace.
              </p>
            </div>
            <button
              onClick={() => setShowLoginBox(false)}
              className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleInAppLogin} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="Employee ID or Email (e.g. INT-01)"
              className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-400"
            />
            <input
              type="password"
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
              placeholder="Password (e.g. astrivix@int01)"
              className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-400"
            />
            <button type="submit" className="btn-black-pill text-xs font-bold cursor-pointer">
              Sign In to Workspace
            </button>
          </form>

          {loginError && (
            <div className="text-xs text-rose-600 font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{loginError}</span>
            </div>
          )}

          {!isRestrictedStaff && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
              {users.map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    switchUser(u.id);
                    setShowLoginBox(false);
                    flashNotice(`Switched active session to ${u.name}.`);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    currentUser.id === u.id
                      ? 'bg-[#0f172a] text-white border-[#0f172a]'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {u.name} ({u.employeeId}) · {ROLE_LABELS[u.role]}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODE A: INTERNS & MARKETING EXECUTIVES WORKSPACE + CHAT
         ===================================================================== */}
      {effectiveSubTab === 'workspace' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 7 Cols: Assigned Objectives & Submission Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Objectives Card */}
            <div className="bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-slate-900" />
                  <h2 className="font-extrabold text-base text-slate-900">
                    Assigned Objectives ({myObjectives.length})
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  Supervised by Head of Growth &amp; Head of Operations
                </span>
              </div>

              <div className="space-y-3">
                {myObjectives.map((obj) => (
                  <div
                    key={obj.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-slate-900">{obj.title}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                          {obj.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{obj.description}</p>
                      <div className="text-[11px] font-mono text-slate-400">
                        Assignee: {obj.assigneeName} · By {obj.supervisorName} · Due {obj.dueDate}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {obj.status === 'assigned' && (
                        <button
                          onClick={() => updateObjectiveStatus(obj.id, 'in_progress')}
                          className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
                        >
                          Start
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setSubObjectiveId(obj.id);
                          setSubTitle(`Deliverable: ${obj.title}`);
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#0f172a] hover:bg-slate-800 text-xs font-bold text-white cursor-pointer"
                      >
                        Submit
                      </button>
                    </div>
                  </div>
                ))}
                {myObjectives.length === 0 && (
                  <div className="text-xs text-slate-400 py-4 text-center">
                    No objectives assigned yet for {currentUser.name}.
                  </div>
                )}
              </div>
            </div>

            {/* Submit Work Deliverable Card */}
            <div className="bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <FileCheck2 className="w-4 h-4 text-slate-900" />
                <h2 className="font-extrabold text-base text-slate-900">
                  Submit Work / Daily Deliverable
                </h2>
              </div>

              <form onSubmit={handleSubmitWork} className="space-y-3 text-xs">
                <input
                  type="text"
                  required
                  value={subTitle}
                  onChange={(e) => setSubTitle(e.target.value)}
                  placeholder="Deliverable title (e.g., 25 Scraped Dubai Clinic Leads)"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-400"
                />
                <input
                  type="text"
                  value={subUrl}
                  onChange={(e) => setSubUrl(e.target.value)}
                  placeholder="Optional link (Drive, Figma, Sheet, Loom...)"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-400"
                />
                <textarea
                  rows={2}
                  value={subNotes}
                  onChange={(e) => setSubNotes(e.target.value)}
                  placeholder="Summary of work completed, blockers, or metrics..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-400 resize-none"
                />
                <div className="flex justify-end">
                  <button type="submit" className="btn-black-pill text-xs font-bold cursor-pointer">
                    Submit to Supervisor
                  </button>
                </div>
              </form>
            </div>

            {/* Self-Service Leave & Expense Quick Request */}
            <div className="bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  {reqKind === 'leave' ? (
                    <Calendar className="w-4 h-4 text-slate-900" />
                  ) : (
                    <Receipt className="w-4 h-4 text-slate-900" />
                  )}
                  <h2 className="font-extrabold text-base text-slate-900">
                    Quick Leave &amp; Expense Request
                  </h2>
                </div>

                <div className="flex items-center p-0.5 rounded-full bg-slate-100 border border-slate-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setReqKind('leave')}
                    className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer ${
                      reqKind === 'leave' ? 'bg-[#0f172a] text-white shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Leave
                  </button>
                  <button
                    type="button"
                    onClick={() => setReqKind('expense')}
                    className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer ${
                      reqKind === 'expense' ? 'bg-[#0f172a] text-white shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Expense
                  </button>
                </div>
              </div>

              {reqKind === 'leave' ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!leaveReason.trim()) return;
                    submitLeaveRequest({
                      leaveType,
                      startDate: leaveStart,
                      endDate: leaveEnd,
                      reason: leaveReason.trim(),
                    });
                    setLeaveReason('');
                    flashNotice('Leave request submitted for Romy & Akshay approval.');
                  }}
                  className="space-y-3 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-mono text-slate-500 block mb-1">Type</label>
                      <select
                        value={leaveType}
                        onChange={(e) => setLeaveType(e.target.value as 'pto' | 'sick' | 'emergency')}
                        className="w-full px-3 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                      >
                        <option value="pto">Planned PTO</option>
                        <option value="sick">Sick Leave</option>
                        <option value="emergency">Emergency</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-slate-500 block mb-1">Start Date</label>
                      <input
                        type="date"
                        value={leaveStart}
                        onChange={(e) => setLeaveStart(e.target.value)}
                        className="w-full px-3 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-slate-500 block mb-1">End Date</label>
                      <input
                        type="date"
                        value={leaveEnd}
                        onChange={(e) => setLeaveEnd(e.target.value)}
                        className="w-full px-3 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                      />
                    </div>
                  </div>
                  <input
                    type="text"
                    required
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    placeholder="Reason for leave request..."
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                  />
                  <div className="flex justify-end">
                    <button type="submit" className="btn-black-pill text-xs font-bold cursor-pointer">
                      Request Leave
                    </button>
                  </div>
                </form>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!expAmount.trim() || !expDesc.trim()) return;
                    const formattedAmt = expAmount.trim().startsWith('₹') ? expAmount.trim() : `₹${expAmount.trim()}`;
                    submitExpenseRequest({
                      category: expCategory,
                      amount: formattedAmt,
                      date: expDate,
                      description: expDesc.trim(),
                    });
                    setExpAmount('');
                    setExpDesc('');
                    flashNotice('Expense claim submitted for Romy & Akshay approval.');
                  }}
                  className="space-y-3 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-mono text-slate-500 block mb-1">Category</label>
                      <select
                        value={expCategory}
                        onChange={(e) => setExpCategory(e.target.value as ExpenseRequest['category'])}
                        className="w-full px-3 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                      >
                        <option value="travel">Travel &amp; Commute</option>
                        <option value="software">Software / Tooling</option>
                        <option value="client_meeting">Client Meeting</option>
                        <option value="equipment">Equipment</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-slate-500 block mb-1">Amount (INR)</label>
                      <input
                        type="text"
                        required
                        value={expAmount}
                        onChange={(e) => setExpAmount(e.target.value)}
                        placeholder="e.g., ₹1,200"
                        className="w-full px-3 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-slate-500 block mb-1">Date</label>
                      <input
                        type="date"
                        value={expDate}
                        onChange={(e) => setExpDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                      />
                    </div>
                  </div>
                  <input
                    type="text"
                    required
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    placeholder="Expense description & receipt note..."
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                  />
                  <div className="flex justify-end">
                    <button type="submit" className="btn-black-pill text-xs font-bold cursor-pointer">
                      Submit Expense Claim
                    </button>
                  </div>
                </form>
              )}

              {/* My Submitted Leave & Expense Requests */}
              {(leaveRequests.some((l) => l.userId === currentUser.id) ||
                expenseRequests.some((ex) => ex.userId === currentUser.id)) && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="text-[11px] font-mono text-slate-400 uppercase">My Recent Requests</div>
                  {leaveRequests
                    .filter((l) => l.userId === currentUser.id)
                    .slice(0, 3)
                    .map((l) => (
                      <div key={l.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs gap-2">
                        <div>
                          <span className="font-bold text-slate-900 uppercase">{l.leaveType} Leave</span>
                          <span className="text-slate-500 ml-2">
                            {l.startDate} → {l.endDate} · {l.reason}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                            l.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : l.status === 'rejected'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {l.status}
                        </span>
                      </div>
                    ))}
                  {expenseRequests
                    .filter((ex) => ex.userId === currentUser.id)
                    .slice(0, 3)
                    .map((ex) => (
                      <div key={ex.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs gap-2">
                        <div>
                          <span className="font-bold text-slate-900">{ex.amount}</span>
                          <span className="text-slate-500 ml-2">
                            {ex.category.replace('_', ' ')} · {ex.description}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                            ex.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : ex.status === 'rejected'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {ex.status}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Cols: Interns & Marketing Chat Space */}
          <div className="lg:col-span-5 bg-[#111622] text-white rounded-[32px] p-6 shadow-xl border border-white/10 flex flex-col justify-between min-h-[540px]">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-white" />
                  <div>
                    <h3 className="font-extrabold text-sm text-white">
                      Interns &amp; Marketing Chat Space
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      Live channel with Head of Growth &amp; Operations
                    </span>
                  </div>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
              </div>

              <div className="space-y-3 my-4 max-h-[380px] overflow-y-auto no-scrollbar pr-1">
                {supervisionMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-white">{msg.senderName}</span>
                      <span className="font-mono text-slate-400">{msg.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">{msg.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSendSupervisionChat} className="flex items-center gap-2 pt-3 border-t border-white/10">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Message as ${currentUser.name}...`}
                className="flex-1 px-3.5 py-2.5 rounded-full bg-white/10 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-white/30"
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-full bg-white text-slate-900 flex items-center justify-center hover:bg-slate-200 transition cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE B: SUPERVISION & DYNAMIC ROSTER MANAGEMENT (ROMY & AKSHAY)
         ===================================================================== */}
      {effectiveSubTab === 'supervision' && !isRestrictedStaff && (
        <div className="space-y-6">
          {!isSupervisor && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Viewing Supervision Console in read-only mode. Switch to <strong>Romy Roy</strong> or{' '}
                <strong>Akshay Kamal (Head of Growth)</strong> to add/edit/delete members or approve submissions.
              </span>
            </div>
          )}

          {/* 1. Dynamic Team Roster Table */}
          <div className="bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="font-extrabold text-base text-slate-900">
                  Team Hierarchy &amp; Member Management ({users.length} Members)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add members under Romy or Akshay, reassign roles, or remove accounts with instant persistence
                </p>
              </div>

              {isSupervisor && (
                <button
                  onClick={openAddModal}
                  className="btn-black-pill flex items-center gap-1.5 text-xs cursor-pointer self-start sm:self-auto"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add Team Member</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-extrabold text-sm text-slate-900">{u.name}</div>
                        <div className="text-xs text-slate-500">{getVisibleDesignation(u)}</div>
                        <div className="text-[10px] font-mono text-emerald-700 mt-0.5">
                          {u.clockedIn ? `Active (${u.clockInTime || '09:30 AM'})` : 'Offline / Clocked Out'}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                        {u.employeeId}
                      </span>
                    </div>

                    <div className="text-[11px] font-mono text-slate-500 truncate">{u.email}</div>

                    <div className="flex items-center gap-2 flex-wrap pt-1">
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#0f172a] text-white">
                        {ROLE_LABELS[u.role] || u.role}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        Reports to: {getSupervisorName(u.supervisorId)}
                      </span>
                    </div>
                  </div>

                  {isSupervisor && (
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        onClick={() => openEditModal(u)}
                        className="px-3 py-1 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      {u.id !== currentUser.id && (
                        <button
                          onClick={() => {
                            deleteTeamMember(u.id);
                            flashNotice(`Removed ${u.name} from roster.`);
                          }}
                          className="px-3 py-1 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 2. Assign Objectives & Review Submissions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Assign Objective Form */}
            <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Target className="w-4 h-4 text-slate-900" />
                <h3 className="font-extrabold text-base text-slate-900">
                  Assign Objective to Intern / Exec
                </h3>
              </div>

              <form onSubmit={handleAssignObjective} className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-500 font-mono block mb-1">Assignee</label>
                  <select
                    value={objAssigneeId}
                    onChange={(e) => setObjAssigneeId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                  >
                    {(internAndExecUsers.length > 0 ? internAndExecUsers : users).map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({ROLE_LABELS[u.role]})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-500 font-mono block mb-1">Objective Title *</label>
                  <input
                    type="text"
                    required
                    value={objTitle}
                    onChange={(e) => setObjTitle(e.target.value)}
                    placeholder="e.g., Audit 20 local clinic leads for DDCC Clinic"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                  />
                </div>

                <div>
                  <label className="text-slate-500 font-mono block mb-1">Brief &amp; Target KPI</label>
                  <textarea
                    rows={2}
                    value={objDesc}
                    onChange={(e) => setObjDesc(e.target.value)}
                    placeholder="Expected deliverables and deadline notes..."
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 resize-none"
                  />
                </div>

                <div>
                  <label className="text-slate-500 font-mono block mb-1">Due Date</label>
                  <input
                    type="date"
                    value={objDueDate}
                    onChange={(e) => setObjDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!isSupervisor}
                  className="btn-black-pill w-full py-2.5 text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  Assign Objective
                </button>
              </form>
            </div>

            {/* Submissions Review Queue */}
            <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-900" />
                  <h3 className="font-extrabold text-base text-slate-900">
                    Submissions Review Queue ({submissions.length})
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  Romy &amp; Akshay Sign-off
                </span>
              </div>

              <div className="space-y-3">
                {submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm text-slate-900">{sub.title}</div>
                        <div className="text-[11px] text-slate-500">
                          By <strong>{sub.submitterName}</strong> · {sub.submittedAt}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                          sub.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : sub.status === 'revision_needed'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {sub.status.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600">{sub.notes}</p>
                    {sub.deliverableUrl && (
                      <div className="text-[11px] font-mono text-slate-500 truncate">
                        Link: {sub.deliverableUrl}
                      </div>
                    )}

                    {isSupervisor && sub.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60">
                        <button
                          onClick={() => {
                            reviewWorkSubmission(sub.id, 'approved', 'Approved by Supervisor.');
                            flashNotice(`Approved submission: ${sub.title}`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => {
                            reviewWorkSubmission(sub.id, 'revision_needed', 'Please refine and resubmit.');
                            flashNotice(`Requested revision on: ${sub.title}`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          Request Revision
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Leave & Expense Approvals (Romy & Akshay) */}
          <div className="bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-slate-900" />
                <h3 className="font-extrabold text-base text-slate-900">
                  Staff Leave &amp; Expense Approvals ({leaveRequests.length + expenseRequests.length})
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                Romy &amp; Akshay Authorization
              </span>
            </div>

            {leaveRequests.length === 0 && expenseRequests.length === 0 ? (
              <div className="text-xs text-slate-400 py-4 text-center">
                No leave or expense requests submitted yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {leaveRequests.map((l) => (
                  <div key={l.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-xs text-slate-900">
                          {l.userName} · <span className="uppercase">{l.leaveType} Leave</span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {l.startDate} to {l.endDate}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                          l.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : l.status === 'rejected'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {l.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{l.reason}</p>
                    {isSupervisor && l.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60">
                        <button
                          onClick={() => {
                            approveLeaveRequest(l.id);
                            flashNotice(`Approved leave for ${l.userName}.`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => {
                            rejectLeaveRequest(l.id);
                            flashNotice(`Declined leave for ${l.userName}.`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {expenseRequests.map((ex) => (
                  <div key={ex.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-xs text-slate-900">
                          {ex.userName} · {ex.amount}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {ex.category.replace('_', ' ')} · {ex.date}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                          ex.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : ex.status === 'rejected'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {ex.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{ex.description}</p>
                    {isSupervisor && ex.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60">
                        <button
                          onClick={() => {
                            approveExpenseRequest(ex.id);
                            flashNotice(`Approved expense (${ex.amount}) for ${ex.userName}.`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => {
                            rejectExpenseRequest(ex.id);
                            flashNotice(`Declined expense (${ex.amount}) for ${ex.userName}.`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE C: FIELD & ACTION AUDIT TRAIL (ROMY & AKSHAY ONLY)
         ===================================================================== */}
      {effectiveSubTab === 'audit' && !isRestrictedStaff && isSupervisor && (
        <AuditLogPanel />
      )}

      {/* Add / Edit Member Modal */}
      {isAddMemberOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-[32px] p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">
                {editingMember ? `Edit ${editingMember.name}` : 'Add New Team Member'}
              </h3>
              <button
                onClick={() => setIsAddMemberOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMember} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-500 font-mono block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="e.g., Priya Nair"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
              </div>

              <div>
                <label className="text-slate-500 font-mono block mb-1">Corporate Email *</label>
                <input
                  type="email"
                  required
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="priya@astrivix.in"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-500 font-mono block mb-1">Role</label>
                  <select
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value as Role)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                  >
                    <option value="intern">Intern</option>
                    <option value="marketing_exec">Digital Marketing Exec</option>
                    <option value="sales">Sales Executive</option>
                    <option value="developer">Developer</option>
                    <option value="operations">Operations</option>
                    <option value="bdm">BDM</option>
                    <option value="founder">Co-Founder / Supervisor</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-500 font-mono block mb-1">Supervisor</label>
                  <select
                    value={memberSupervisor}
                    onChange={(e) => setMemberSupervisor(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                  >
                    {users.map((sup) => (
                      <option key={sup.id} value={sup.id}>
                        {sup.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-500 font-mono block mb-1">Designation</label>
                <input
                  type="text"
                  value={memberDesignation}
                  onChange={(e) => setMemberDesignation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
              </div>

              <div>
                <label className="text-slate-500 font-mono block mb-1">Department</label>
                <input
                  type="text"
                  value={memberDept}
                  onChange={(e) => setMemberDept(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
              </div>

              <div>
                <label className="text-slate-500 font-mono block mb-1">Login Password</label>
                <input
                  type="text"
                  value={memberPassword}
                  onChange={(e) => setMemberPassword(e.target.value)}
                  placeholder="Leave blank for auto-generated password"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddMemberOpen(false)}
                  className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-black-pill text-xs font-bold cursor-pointer">
                  {editingMember ? 'Save Changes' : 'Create Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Common Daily Report Format Modal -> Head of Growth */}
      {showDailyReportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-[32px] p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  Daily Report — Common Format
                </h3>
                <p className="text-xs text-slate-500">
                  Addressed to: <strong>Head of Growth (Akshay Kamal)</strong> · Shift 9:30 AM – 4:00 PM
                </p>
              </div>
              <button
                onClick={() => setShowDailyReportModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!drWins.trim()) return;
                submitDailyDrop({
                  department: currentUser.department,
                  wins: drWins.trim(),
                  blockers: drBlockers.trim() || 'None',
                  planTomorrow: drTomorrow.trim() || 'Continue scheduled deliverables',
                  leadCount: Number(drLeads) || 0,
                  workingHours: '09:30 AM – 04:00 PM',
                  tags: ['Common Format', 'To Head of Growth'],
                });
                setDrWins('');
                setDrBlockers('');
                setDrTomorrow('');
                setShowDailyReportModal(false);
                flashNotice('Daily Report submitted in common format to Head of Growth (Akshay Kamal).');
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="text-slate-500 font-mono block mb-1">1. Tasks &amp; Deliverables Completed Today *</label>
                <textarea
                  required
                  rows={2}
                  value={drWins}
                  onChange={(e) => setDrWins(e.target.value)}
                  placeholder="List completed tasks for DDCC Clinic, D4 Princess Tower, Peekaboo, or lead gen..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-500 font-mono block mb-1">2. Leads / Deliverables Count</label>
                  <input
                    type="number"
                    min={0}
                    value={drLeads}
                    onChange={(e) => setDrLeads(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-slate-500 font-mono block mb-1">Shift Hours</label>
                  <input
                    type="text"
                    readOnly
                    value="09:30 AM – 04:00 PM"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-500 font-mono block mb-1">3. Blockers / Support Needed</label>
                <input
                  type="text"
                  value={drBlockers}
                  onChange={(e) => setDrBlockers(e.target.value)}
                  placeholder="None, or specify blocker"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
              </div>

              <div>
                <label className="text-slate-500 font-mono block mb-1">4. Plan for Tomorrow</label>
                <input
                  type="text"
                  value={drTomorrow}
                  onChange={(e) => setDrTomorrow(e.target.value)}
                  placeholder="Next day priorities..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDailyReportModal(false)}
                  className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-black-pill text-xs font-bold cursor-pointer">
                  Send to Head of Growth
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
