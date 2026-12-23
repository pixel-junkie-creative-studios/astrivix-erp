'use client';

import React, { useRef, useState } from 'react';
import { useErp } from '@/lib/store';
import { safeHref } from '@/lib/validation';
import type { ExpenseRequest, Role, UserProfile } from '@/types';
import { AuditLogPanel } from './AuditLogPanel';
import { ClockOutModal } from '@/components/ClockOutModal';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  FileCheck2,
  FileText,
  History,
  LogOut,
  MessageSquare,
  Paperclip,
  Receipt,
  ShieldCheck,
  Target,
  Trash2,
  UserPlus,
  Users,
  X,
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

function formatUtcTime(iso?: string): string {
  if (!iso) return '—';
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return iso;
  return new Date(parsed).toISOString().slice(11, 16) + ' UTC';
}

function formatUtcTimestamp(iso?: string): string {
  if (!iso) return '—';
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return iso;
  const d = new Date(parsed).toISOString();
  return `${d.slice(0, 10)} ${d.slice(11, 16)} UTC`;
}

export const TeamSupervisionView: React.FC = () => {
  const {
    currentUser,
    users,
    isAuthenticated,
    isFounder,
    isAiThinking,
    logout,
    clockIn,
    clockOut,
    hasSubmittedDailyReport,
    submitDailyDrop,
    reviewDailyDrop,
    dailyDrops,
    attendanceRecords,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
    objectives,
    addObjective,
    updateObjectiveStatus,
    submissions,
    submitWorkDeliverable,
    reviewWorkSubmission,
    uploadDeliverableFile,
    chatMessages,
    sendChatMessage,
    updateChatMessageApproval,
    leaveRequests,
    submitLeaveRequest,
    approveLeaveRequest,
    rejectLeaveRequest,
    expenseRequests,
    submitExpenseRequest,
    approveExpenseRequest,
    rejectExpenseRequest,
    earlyClockOutRequests,
    respondToEarlyClockOut,
    auditLogs,
  } = useErp();

  const [activeSubTab, setActiveSubTab] = useState<'workspace' | 'supervision' | 'audit'>(
    isFounder ? 'supervision' : 'workspace'
  );
  const effectiveSubTab = isFounder ? activeSubTab : 'workspace';

  const [notice, setNotice] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [isClockOutModalOpen, setIsClockOutModalOpen] = useState(false);

  // Add / Edit Member State (Founder)
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<UserProfile | null>(null);
  const [memberEmpId, setMemberEmpId] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState<Role>('intern');
  const [memberDesignation, setMemberDesignation] = useState('Marketing Intern');
  const [memberDept, setMemberDept] = useState('Marketing');
  const [memberSupervisor, setMemberSupervisor] = useState('user-akshay');
  const [memberPassword, setMemberPassword] = useState('');
  const [isSavingMember, setIsSavingMember] = useState(false);

  // Objective Assignment State (Founder)
  const staffCandidates = users.filter((u) => u.role !== 'founder' && !u.isCoFounder);
  const [objTitle, setObjTitle] = useState('');
  const [objDesc, setObjDesc] = useState('');
  const [objAssigneeId, setObjAssigneeId] = useState('');
  const [objDueDate, setObjDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [isAssigningObj, setIsAssigningObj] = useState(false);

  // Deliverable Submission State (Staff)
  const [subObjectiveId, setSubObjectiveId] = useState('');
  const [subTitle, setSubTitle] = useState('');
  const [subUrl, setSubUrl] = useState('');
  const [subNotes, setSubNotes] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isSubmittingWork, setIsSubmittingWork] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Chat State
  const [chatChannel, setChatChannel] = useState<'interns-marketing' | 'general-strategy'>(
    'interns-marketing'
  );
  const [chatInput, setChatInput] = useState('');
  const [chatPostType, setChatPostType] = useState<'standard' | 'pending_approval'>('standard');
  const [isSendingChat, setIsSendingChat] = useState(false);

  // Daily Report Modal State
  const [showDailyReportModal, setShowDailyReportModal] = useState(false);
  const [drWins, setDrWins] = useState('');
  const [drBlockers, setDrBlockers] = useState('');
  const [drTomorrow, setDrTomorrow] = useState('');
  const [drLeads, setDrLeads] = useState('0');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  // Leave / Expense Request State
  const [reqKind, setReqKind] = useState<'leave' | 'expense'>('leave');
  const [leaveType, setLeaveType] = useState<'pto' | 'sick' | 'emergency'>('pto');
  const [leaveStart, setLeaveStart] = useState(() => new Date().toISOString().slice(0, 10));
  const [leaveEnd, setLeaveEnd] = useState(() => new Date().toISOString().slice(0, 10));
  const [leaveReason, setLeaveReason] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseRequest['category']>('travel');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [expDesc, setExpDesc] = useState('');
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashNotice = (msg: string) => {
    setErrorBanner(null);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setNotice(msg);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 4000);
  };

  const flashError = (msg: string) => {
    setNotice(null);
    setErrorBanner(msg);
  };

  const hasFiledToday = hasSubmittedDailyReport(currentUser.id);

  const getVisibleDesignation = (u: UserProfile) => {
    if (!isFounder) {
      if (u.id === 'user-akshay') return 'Head of Growth';
      if (u.id === 'user-romy') return 'Head of Operations';
      return u.designation.replace(/Co-Founder\s*&\s*/i, '');
    }
    return u.designation;
  };

  const getSupervisorName = (supId?: string) => {
    if (!supId) return 'Executive Direction';
    return users.find((u) => u.id === supId)?.name || 'Supervisor';
  };

  // Clock In / Clock Out handlers
  const handleClockIn = async () => {
    setBusyActionId('clock-in');
    try {
      const res = await clockIn(currentUser.id);
      if (!res.ok) {
        flashError(res.error || 'Failed to record clock-in.');
        return;
      }
      flashNotice('Clocked in. Active shift recorded.');
    } finally {
      setBusyActionId(null);
    }
  };

  const handleClockOutClick = async () => {
    setBusyActionId('clock-out');
    try {
      const res = await clockOut(currentUser.id);
      if (!res.ok) {
        if (res.reason === 'needs_report') {
          setIsClockOutModalOpen(true);
          return;
        }
        flashError(res.error || 'Clock-out failed.');
        return;
      }
      flashNotice('Clocked out for today.');
    } finally {
      setBusyActionId(null);
    }
  };

  // Roster Modal handlers
  const openAddModal = () => {
    setEditingMember(null);
    setMemberEmpId('');
    setMemberName('');
    setMemberEmail('');
    setMemberRole('intern');
    setMemberDesignation('Marketing Intern');
    setMemberDept('Marketing');
    setMemberSupervisor('user-akshay');
    setMemberPassword('');
    setIsAddMemberOpen(true);
  };

  const openEditModal = (u: UserProfile) => {
    setEditingMember(u);
    setMemberEmpId(u.employeeId);
    setMemberName(u.name);
    setMemberEmail(u.email);
    setMemberRole(u.role);
    setMemberDesignation(u.designation);
    setMemberDept(u.department);
    setMemberSupervisor(u.supervisorId || 'user-romy');
    setMemberPassword('');
    setIsAddMemberOpen(true);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim() || !memberEmail.trim()) return;
    setIsSavingMember(true);
    try {
      if (editingMember) {
        const res = await updateTeamMember(editingMember.id, {
          name: memberName.trim(),
          email: memberEmail.trim(),
          customEmail: memberEmail.trim(),
          role: memberRole,
          designation: memberDesignation.trim(),
          department: memberDept.trim(),
          supervisorId: memberSupervisor || undefined,
          ...(memberPassword.trim() ? { password: memberPassword.trim() } : {}),
        });
        if (!res.ok) {
          flashError(res.error || 'Failed to update member.');
          return;
        }
        flashNotice(`Updated ${memberName.trim()}.`);
      } else {
        const res = await addTeamMember({
          employeeId: memberEmpId.trim() || undefined,
          name: memberName.trim(),
          email: memberEmail.trim(),
          role: memberRole,
          designation: memberDesignation.trim(),
          department: memberDept.trim(),
          supervisorId: memberSupervisor || undefined,
          password: memberPassword.trim() || undefined,
        });
        if (!res.ok) {
          flashError(res.error || 'Failed to create team member.');
          return;
        }
        flashNotice(`Added ${memberName.trim()} to team roster.`);
      }
      setIsAddMemberOpen(false);
    } finally {
      setIsSavingMember(false);
    }
  };

  const handleDeleteMember = async (u: UserProfile) => {
    setBusyActionId(`del-${u.id}`);
    try {
      const res = await deleteTeamMember(u.id);
      if (!res.ok) {
        flashError(res.error || 'Failed to remove team member.');
        return;
      }
      flashNotice(`Removed ${u.name} from roster.`);
    } finally {
      setBusyActionId(null);
    }
  };

  // Objective Assignment
  const selectedObjAssigneeId =
    objAssigneeId || staffCandidates[0]?.id || users[0]?.id || '';

  const handleAssignObjective = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!objTitle.trim() || !selectedObjAssigneeId) return;
    setIsAssigningObj(true);
    try {
      const res = await addObjective({
        title: objTitle.trim(),
        description: objDesc.trim() || 'Assigned via Supervision Console.',
        assigneeId: selectedObjAssigneeId,
        dueDate: objDueDate,
      });
      if (!res.ok) {
        flashError(res.error || 'Failed to assign objective.');
        return;
      }
      const targetName =
        users.find((u) => u.id === selectedObjAssigneeId)?.name || 'team member';
      setObjTitle('');
      setObjDesc('');
      flashNotice(`Objective assigned to ${targetName}.`);
    } finally {
      setIsAssigningObj(false);
    }
  };

  // Deliverable Upload & Submission
  const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_572_864) {
      flashError('File exceeds 1.5 MB limit.');
      e.target.value = '';
      return;
    }
    setIsUploadingFile(true);
    try {
      const res = await uploadDeliverableFile(file);
      if (!res.ok || !res.data) {
        flashError(res.error || 'File upload failed.');
        return;
      }
      setSubUrl(res.data.url);
      setUploadedFileName(`${res.data.name} (${res.data.size})`);
      flashNotice(`Uploaded ${res.data.name} securely to D1.`);
    } finally {
      setIsUploadingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmitWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subTitle.trim()) return;
    setIsSubmittingWork(true);
    try {
      const res = await submitWorkDeliverable({
        objectiveId: subObjectiveId || undefined,
        title: subTitle.trim(),
        deliverableUrl: subUrl.trim() || undefined,
        notes: subNotes.trim() || 'Submitted for supervisor review.',
      });
      if (!res.ok) {
        flashError(res.error || 'Failed to submit deliverable.');
        return;
      }
      setSubTitle('');
      setSubUrl('');
      setSubNotes('');
      setSubObjectiveId('');
      setUploadedFileName(null);
      flashNotice('Deliverable submitted for Founder review.');
    } finally {
      setIsSubmittingWork(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setIsSendingChat(true);
    try {
      const res = await sendChatMessage(chatInput.trim(), chatChannel, {
        postType: chatPostType,
      });
      if (!res.ok) {
        flashError(res.error || 'Failed to send message.');
        return;
      }
      setChatInput('');
      setChatPostType('standard');
    } finally {
      setIsSendingChat(false);
    }
  };

  const channelMessages = chatMessages.filter((m) => m.channelId === chatChannel);
  const myObjectives = isFounder
    ? objectives
    : objectives.filter((o) => o.assigneeId === currentUser.id);
  const mySubmissions = isFounder
    ? submissions
    : submissions.filter((s) => s.submitterId === currentUser.id);

  return (
    <div className="space-y-6 text-[#0f172a] font-sans">
      {/* Header & Shift Attendance Controls */}
      <div className="bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#0f172a] text-white flex items-center justify-center shadow-sm shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0f172a] tracking-tight">
              {isFounder
                ? 'Team Supervision & Operations'
                : 'Staff Workspace & Daily Shift'}
            </h1>
            <p className="text-xs text-[#475569] mt-0.5">
              Active Session:{' '}
              <strong className="text-[#0f172a]">
                {currentUser.name} ({currentUser.employeeId})
              </strong>{' '}
              · {getVisibleDesignation(currentUser)} · Reports to:{' '}
              {getSupervisorName(currentUser.supervisorId)}
            </p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full soft-pill-badge">
                Shift: 09:30 AM – 04:00 PM
              </span>
              <span
                className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full font-semibold ${
                  currentUser.clockedIn ? 'badge-emerald' : 'badge-amber'
                }`}
              >
                {currentUser.clockedIn
                  ? `On Duty (${formatUtcTime(currentUser.clockInTime)})`
                  : 'Clocked Out'}
              </span>

              {!currentUser.clockedIn ? (
                <button
                  type="button"
                  disabled={busyActionId === 'clock-in'}
                  onClick={() => void handleClockIn()}
                  className="text-[11px] font-bold px-3.5 py-1 rounded-full bg-[#0f172a] text-white hover:bg-[#1e293b] transition cursor-pointer disabled:opacity-50"
                >
                  {busyActionId === 'clock-in' ? 'Clocking In...' : 'Clock In'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busyActionId === 'clock-out'}
                  onClick={() => void handleClockOutClick()}
                  className="text-[11px] font-bold px-3.5 py-1 rounded-full badge-rose hover:opacity-90 transition cursor-pointer disabled:opacity-50"
                >
                  {busyActionId === 'clock-out' ? 'Processing...' : 'Clock Out'}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {isFounder && (
            <div className="flex items-center p-1 rounded-full bg-[#f1f5f9] border border-slate-900/[0.08] text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveSubTab('supervision')}
                className={`px-4 py-1.5 rounded-full transition cursor-pointer ${
                  effectiveSubTab === 'supervision'
                    ? 'bg-[#0f172a] text-white font-bold shadow-sm'
                    : 'text-[#475569] hover:text-[#0f172a]'
                }`}
              >
                Supervision &amp; Roster
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('workspace')}
                className={`px-4 py-1.5 rounded-full transition cursor-pointer ${
                  effectiveSubTab === 'workspace'
                    ? 'bg-[#0f172a] text-white font-bold shadow-sm'
                    : 'text-[#475569] hover:text-[#0f172a]'
                }`}
              >
                Staff Workspace
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('audit')}
                className={`px-4 py-1.5 rounded-full transition cursor-pointer flex items-center gap-1.5 ${
                  effectiveSubTab === 'audit'
                    ? 'bg-[#0f172a] text-white font-bold shadow-sm'
                    : 'text-[#475569] hover:text-[#0f172a]'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>Audit Log ({auditLogs.length})</span>
              </button>
            </div>
          )}

          {isAuthenticated && (
            <button
              type="button"
              onClick={() => void logout()}
              className="px-3.5 py-2 rounded-full badge-rose text-xs font-bold flex items-center gap-1.5 transition hover:opacity-90 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="p-3.5 rounded-2xl badge-emerald text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {errorBanner && (
        <div
          role="alert"
          className="p-3.5 rounded-2xl badge-rose text-xs font-semibold flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="p-1 rounded-full hover:bg-black/5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Daily Report Banner (UTC Today Scoped) */}
      <div
        className={`rounded-[24px] p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          hasFiledToday ? 'badge-emerald' : 'badge-amber'
        }`}
      >
        <div className="flex items-center gap-3">
          {hasFiledToday ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <div className="text-xs">
            <div className="font-extrabold">
              {hasFiledToday
                ? 'Today’s Daily Report Submitted (UTC)'
                : 'Daily Report Required Before Clock-Out'}
            </div>
            <div className="opacity-85 mt-0.5">
              4-Part Common Format: Completed Tasks · Lead/Deliverable Count · Blockers · Tomorrow’s Plan
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowDailyReportModal(true)}
          className="btn-black-pill px-4 py-2 text-xs shrink-0 cursor-pointer"
        >
          {hasFiledToday ? 'Submit Update' : 'Submit Daily Report →'}
        </button>
      </div>

      {/* =====================================================================
          MODE A: STAFF WORKSPACE + DELIVERABLES + LEAVE/EXPENSE + CHAT
         ===================================================================== */}
      {effectiveSubTab === 'workspace' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 7 Cols */}
          <div className="lg:col-span-7 space-y-6">
            {/* Assigned Objectives */}
            <div className="bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-900/[0.06]">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#0f172a]" />
                  <h2 className="font-extrabold text-base text-[#0f172a]">
                    Assigned Objectives ({myObjectives.length})
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-[#64748b]">
                  Supervised by Operations &amp; Growth
                </span>
              </div>

              <div className="space-y-3">
                {myObjectives.map((obj) => (
                  <div
                    key={obj.id}
                    className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-[#0f172a]">{obj.title}</span>
                        <span
                          className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-semibold ${
                            obj.status === 'approved'
                              ? 'badge-emerald'
                              : obj.status === 'revision_needed'
                              ? 'badge-rose'
                              : obj.status === 'submitted'
                              ? 'badge-blue'
                              : 'soft-pill-badge'
                          }`}
                        >
                          {obj.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-[#475569]">{obj.description}</p>
                      <div className="text-[11px] font-mono text-[#64748b]">
                        Assignee: {obj.assigneeName} · Supervisor: {obj.supervisorName} · Due{' '}
                        {obj.dueDate}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {obj.status === 'assigned' && (
                        <button
                          type="button"
                          disabled={busyActionId === `obj-${obj.id}`}
                          onClick={async () => {
                            setBusyActionId(`obj-${obj.id}`);
                            try {
                              const res = await updateObjectiveStatus(obj.id, 'in_progress');
                              if (!res.ok) {
                                flashError(res.error || 'Could not update objective.');
                              } else {
                                flashNotice(`Started objective: ${obj.title}`);
                              }
                            } finally {
                              setBusyActionId(null);
                            }
                          }}
                          className="px-3 py-1.5 rounded-full bg-[#ffffff] border border-slate-900/[0.12] hover:bg-[#f1f5f9] text-xs font-semibold text-[#0f172a] cursor-pointer"
                        >
                          Start
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSubObjectiveId(obj.id);
                          setSubTitle(`Deliverable: ${obj.title}`);
                        }}
                        className="px-3.5 py-1.5 rounded-full bg-[#0f172a] hover:bg-[#1e293b] text-xs font-bold text-white cursor-pointer"
                      >
                        Attach Work
                      </button>
                    </div>
                  </div>
                ))}
                {myObjectives.length === 0 && (
                  <div className="text-xs text-[#64748b] py-4 text-center">
                    No objectives assigned yet for {currentUser.name}.
                  </div>
                )}
              </div>
            </div>

            {/* Submit Work Deliverable (with real D1 file upload <= 1.5MB) */}
            <div className="bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-900/[0.06]">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-[#0f172a]" />
                  <h2 className="font-extrabold text-base text-[#0f172a]">
                    Submit Work Deliverable
                  </h2>
                </div>
                {subObjectiveId && (
                  <button
                    type="button"
                    onClick={() => setSubObjectiveId('')}
                    className="text-[11px] font-mono text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                  >
                    Clear Linked Objective ×
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmitWork} className="space-y-3 text-xs">
                <input
                  type="text"
                  required
                  value={subTitle}
                  onChange={(e) => setSubTitle(e.target.value)}
                  placeholder="Deliverable title (e.g., 25 DDCC Clinic Leads Batch)"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
                />

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={subUrl}
                    onChange={(e) => setSubUrl(e.target.value)}
                    placeholder="Deliverable URL or upload a file (PDF/PNG/JPG/CSV/XLSX <= 1.5MB)"
                    className="flex-1 px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
                  />
                  <label className="px-4 py-2.5 rounded-2xl bg-[#f1f5f9] hover:bg-slate-200 border border-slate-900/[0.08] text-[#0f172a] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>{isUploadingFile ? 'Uploading...' : 'Upload File'}</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.xlsx"
                      onChange={handleFileAttach}
                      disabled={isUploadingFile}
                      className="hidden"
                    />
                  </label>
                </div>

                {uploadedFileName && (
                  <div className="text-[11px] font-mono text-[#065f46] bg-[#ecfdf5] px-3 py-1.5 rounded-xl border border-emerald-900/15">
                    Attached D1 file: {uploadedFileName}
                  </div>
                )}

                <textarea
                  rows={2}
                  required
                  value={subNotes}
                  onChange={(e) => setSubNotes(e.target.value)}
                  placeholder="Summary of work completed, metrics, or review notes..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a] focus:outline-none focus:border-[#0f172a] resize-none"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmittingWork || isUploadingFile}
                    className="btn-black-pill text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {isSubmittingWork ? 'Submitting...' : 'Submit to Supervisor'}
                  </button>
                </div>
              </form>

              {mySubmissions.length > 0 && (
                <div className="pt-3 border-t border-slate-900/[0.06] space-y-2">
                  <div className="text-[11px] font-mono text-[#64748b] uppercase">
                    Recent Submissions ({mySubmissions.length})
                  </div>
                  {mySubmissions.slice(0, 4).map((sub) => (
                    <div
                      key={sub.id}
                      className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.06] flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="font-bold text-[#0f172a] truncate">{sub.title}</div>
                        <div className="text-[11px] text-[#475569]">{sub.notes}</div>
                        {sub.reviewNote && (
                          <div className="text-[11px] font-mono text-[#64748b]">
                            Review: {sub.reviewNote}
                          </div>
                        )}
                        {safeHref(sub.deliverableUrl) && (
                          <a
                            href={safeHref(sub.deliverableUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-mono text-[#1e40af] hover:underline"
                          >
                            <Download className="w-3 h-3" />
                            <span>Open / Download Deliverable</span>
                          </a>
                        )}
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                          sub.status === 'approved'
                            ? 'badge-emerald'
                            : sub.status === 'revision_needed'
                            ? 'badge-rose'
                            : 'badge-amber'
                        }`}
                      >
                        {sub.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Leave & Expense Self-Service */}
            <div className="bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-900/[0.06]">
                <div className="flex items-center gap-2">
                  {reqKind === 'leave' ? (
                    <Calendar className="w-4 h-4 text-[#0f172a]" />
                  ) : (
                    <Receipt className="w-4 h-4 text-[#0f172a]" />
                  )}
                  <h2 className="font-extrabold text-base text-[#0f172a]">
                    Leave &amp; Expense Requests
                  </h2>
                </div>

                <div className="flex items-center p-0.5 rounded-full bg-[#f1f5f9] border border-slate-900/[0.08] text-xs">
                  <button
                    type="button"
                    onClick={() => setReqKind('leave')}
                    className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer ${
                      reqKind === 'leave' ? 'bg-[#0f172a] text-white shadow-sm' : 'text-[#475569]'
                    }`}
                  >
                    Leave
                  </button>
                  <button
                    type="button"
                    onClick={() => setReqKind('expense')}
                    className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer ${
                      reqKind === 'expense' ? 'bg-[#0f172a] text-white shadow-sm' : 'text-[#475569]'
                    }`}
                  >
                    Expense
                  </button>
                </div>
              </div>

              {reqKind === 'leave' ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!leaveReason.trim()) return;
                    setIsSubmittingRequest(true);
                    try {
                      const res = await submitLeaveRequest({
                        leaveType,
                        startDate: leaveStart,
                        endDate: leaveEnd,
                        reason: leaveReason.trim(),
                      });
                      if (!res.ok) {
                        flashError(res.error || 'Failed to submit leave request.');
                        return;
                      }
                      setLeaveReason('');
                      flashNotice('Leave request submitted for Founder approval.');
                    } finally {
                      setIsSubmittingRequest(false);
                    }
                  }}
                  className="space-y-3 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-mono text-[#64748b] block mb-1">
                        Type
                      </label>
                      <select
                        value={leaveType}
                        onChange={(e) =>
                          setLeaveType(e.target.value as 'pto' | 'sick' | 'emergency')
                        }
                        className="w-full px-3 py-2 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                      >
                        <option value="pto">Planned PTO</option>
                        <option value="sick">Sick Leave</option>
                        <option value="emergency">Emergency</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-[#64748b] block mb-1">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={leaveStart}
                        onChange={(e) => setLeaveStart(e.target.value)}
                        className="w-full px-3 py-2 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-[#64748b] block mb-1">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={leaveEnd}
                        onChange={(e) => setLeaveEnd(e.target.value)}
                        className="w-full px-3 py-2 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                      />
                    </div>
                  </div>
                  <input
                    type="text"
                    required
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    placeholder="Reason for leave request..."
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmittingRequest}
                      className="btn-black-pill text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {isSubmittingRequest ? 'Submitting...' : 'Request Leave'}
                    </button>
                  </div>
                </form>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!expAmount.trim() || !expDesc.trim()) return;
                    setIsSubmittingRequest(true);
                    try {
                      const formattedAmt = expAmount.trim().startsWith('₹')
                        ? expAmount.trim()
                        : `₹${expAmount.trim()}`;
                      const res = await submitExpenseRequest({
                        category: expCategory,
                        amount: formattedAmt,
                        date: expDate,
                        description: expDesc.trim(),
                      });
                      if (!res.ok) {
                        flashError(res.error || 'Failed to submit expense claim.');
                        return;
                      }
                      setExpAmount('');
                      setExpDesc('');
                      flashNotice('Expense claim submitted for Founder approval.');
                    } finally {
                      setIsSubmittingRequest(false);
                    }
                  }}
                  className="space-y-3 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-mono text-[#64748b] block mb-1">
                        Category
                      </label>
                      <select
                        value={expCategory}
                        onChange={(e) =>
                          setExpCategory(e.target.value as ExpenseRequest['category'])
                        }
                        className="w-full px-3 py-2 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                      >
                        <option value="travel">Travel &amp; Commute</option>
                        <option value="software">Software / Tooling</option>
                        <option value="client_meeting">Client Meeting</option>
                        <option value="equipment">Equipment</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-[#64748b] block mb-1">
                        Amount (INR)
                      </label>
                      <input
                        type="text"
                        required
                        value={expAmount}
                        onChange={(e) => setExpAmount(e.target.value)}
                        placeholder="e.g., ₹1,200"
                        className="w-full px-3 py-2 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-[#64748b] block mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        value={expDate}
                        onChange={(e) => setExpDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                      />
                    </div>
                  </div>
                  <input
                    type="text"
                    required
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    placeholder="Expense description & receipt note..."
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmittingRequest}
                      className="btn-black-pill text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {isSubmittingRequest ? 'Submitting...' : 'Submit Expense Claim'}
                    </button>
                  </div>
                </form>
              )}

              {(leaveRequests.some((l) => l.userId === currentUser.id) ||
                expenseRequests.some((ex) => ex.userId === currentUser.id)) && (
                <div className="pt-3 border-t border-slate-900/[0.06] space-y-2">
                  <div className="text-[11px] font-mono text-[#64748b] uppercase">
                    My Submitted Requests
                  </div>
                  {leaveRequests
                    .filter((l) => l.userId === currentUser.id)
                    .slice(0, 4)
                    .map((l) => (
                      <div
                        key={l.id}
                        className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.06] flex items-center justify-between text-xs gap-2"
                      >
                        <div>
                          <span className="font-bold text-[#0f172a] uppercase">
                            {l.leaveType} Leave
                          </span>
                          <span className="text-[#475569] ml-2">
                            {l.startDate} → {l.endDate} · {l.reason}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                            l.status === 'approved'
                              ? 'badge-emerald'
                              : l.status === 'rejected'
                              ? 'badge-rose'
                              : 'badge-amber'
                          }`}
                        >
                          {l.status}
                        </span>
                      </div>
                    ))}
                  {expenseRequests
                    .filter((ex) => ex.userId === currentUser.id)
                    .slice(0, 4)
                    .map((ex) => (
                      <div
                        key={ex.id}
                        className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.06] flex items-center justify-between text-xs gap-2"
                      >
                        <div>
                          <span className="font-bold text-[#0f172a] tabular-nums">
                            {ex.amount}
                          </span>
                          <span className="text-[#475569] ml-2">
                            {ex.category.replace('_', ' ')} · {ex.description}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                            ex.status === 'approved'
                              ? 'badge-emerald'
                              : ex.status === 'rejected'
                              ? 'badge-rose'
                              : 'badge-amber'
                          }`}
                        >
                          {ex.status}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Own Attendance History */}
            {attendanceRecords.length > 0 && (
              <div className="bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 shadow-sm space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-900/[0.06]">
                  <Clock className="w-4 h-4 text-[#0f172a]" />
                  <h2 className="font-extrabold text-sm text-[#0f172a]">
                    My Attendance Log ({attendanceRecords.length})
                  </h2>
                </div>
                <div className="space-y-2">
                  {attendanceRecords.slice(0, 5).map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.06] flex items-center justify-between text-xs font-mono"
                    >
                      <span className="font-bold text-[#0f172a]">{rec.date}</span>
                      <span className="text-[#475569]">
                        In: {formatUtcTime(rec.clockIn)} · Out: {formatUtcTime(rec.clockOut)}
                      </span>
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                          rec.status === 'on_duty' ? 'badge-emerald' : 'soft-pill-badge'
                        }`}
                      >
                        {rec.status === 'on_duty'
                          ? 'On Duty'
                          : `${rec.workSessionMinutes ?? 0}m`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Ceramic Staff Chat Space */}
          <div className="lg:col-span-5 bg-[#ffffff] text-[#0f172a] rounded-[28px] p-6 border border-slate-900/[0.08] shadow-sm flex flex-col justify-between min-h-[580px]">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-900/[0.08] gap-2 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#0f172a] text-white flex items-center justify-center">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-[#0f172a]">
                      Staff &amp; Supervision Chat
                    </h3>
                    <span className="text-[11px] text-[#64748b] font-mono">
                      Mention @astrixx for shift guidance
                    </span>
                  </div>
                </div>

                <div className="flex items-center p-0.5 rounded-full bg-[#f1f5f9] border border-slate-900/[0.08] text-[11px]">
                  <button
                    type="button"
                    onClick={() => setChatChannel('interns-marketing')}
                    className={`px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
                      chatChannel === 'interns-marketing'
                        ? 'bg-[#0f172a] text-white'
                        : 'text-[#475569]'
                    }`}
                  >
                    #interns
                  </button>
                  <button
                    type="button"
                    onClick={() => setChatChannel('general-strategy')}
                    className={`px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
                      chatChannel === 'general-strategy'
                        ? 'bg-[#0f172a] text-white'
                        : 'text-[#475569]'
                    }`}
                  >
                    #general
                  </button>
                </div>
              </div>

              <div className="space-y-3 my-4 max-h-[420px] overflow-y-auto no-scrollbar pr-1">
                {channelMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-bold text-[#0f172a] truncate">{msg.senderName}</span>
                        {msg.isAi && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full badge-blue font-bold">
                            AI
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[#64748b] shrink-0">
                        {formatUtcTimestamp(msg.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">{msg.text}</p>
                    {msg.postType === 'pending_approval' && (
                      <div className="flex items-center justify-between pt-1">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                            msg.approvalStatus === 'approved'
                              ? 'badge-emerald'
                              : msg.approvalStatus === 'revision_requested'
                              ? 'badge-rose'
                              : 'badge-amber'
                          }`}
                        >
                          {msg.approvalStatus || 'pending'}
                        </span>
                        {isFounder && msg.approvalStatus !== 'approved' && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void updateChatMessageApproval(msg.id, 'approved')}
                              className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#0f172a] text-white cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void updateChatMessageApproval(msg.id, 'revision_requested')
                              }
                              className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#ffffff] border border-slate-900/[0.1] text-[#475569] cursor-pointer"
                            >
                              Revise
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                {channelMessages.length === 0 && (
                  <div className="text-xs text-[#64748b] text-center py-8">
                    No messages in #{chatChannel} yet.
                  </div>
                )}
                {isAiThinking && (
                  <div className="text-xs font-mono text-[#1e40af] px-3 py-2 rounded-xl badge-blue">
                    @astrixx is synthesizing response...
                  </div>
                )}
              </div>
            </div>

            <form onSubmit={handleSendChat} className="space-y-2 pt-3 border-t border-slate-900/[0.08]">
              <div className="flex items-center justify-between text-[11px] text-[#64748b]">
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={chatPostType === 'pending_approval'}
                    onChange={(e) =>
                      setChatPostType(e.target.checked ? 'pending_approval' : 'standard')
                    }
                    className="rounded border-slate-300"
                  />
                  <span>Flag for Founder Approval</span>
                </label>
                <span className="font-mono">#{chatChannel}</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Message #${chatChannel} as ${currentUser.name}...`}
                  className="flex-1 px-3.5 py-2.5 rounded-full bg-[#f8fafc] border border-slate-900/[0.1] text-xs text-[#0f172a] placeholder-[#64748b] focus:outline-none focus:border-[#0f172a]"
                />
                <button
                  type="submit"
                  disabled={isSendingChat || !chatInput.trim()}
                  className="btn-black-pill px-4 py-2.5 text-xs shrink-0 cursor-pointer disabled:opacity-50"
                >
                  Send
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE B: FOUNDER SUPERVISION & DYNAMIC ROSTER MANAGEMENT
         ===================================================================== */}
      {effectiveSubTab === 'supervision' && isFounder && (
        <div className="space-y-6">
          {/* 1. Dynamic Team Roster */}
          <div className="bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-900/[0.06]">
              <div>
                <h2 className="font-extrabold text-base text-[#0f172a]">
                  Team Hierarchy &amp; Member Management ({users.length} Members)
                </h2>
                <p className="text-xs text-[#64748b] mt-0.5">
                  Create staff credentials (e.g., AST-004), assign supervisors, or revoke access in D1
                </p>
              </div>

              <button
                type="button"
                onClick={openAddModal}
                className="btn-black-pill flex items-center gap-1.5 text-xs cursor-pointer self-start sm:self-auto"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add Team Member</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-extrabold text-sm text-[#0f172a]">{u.name}</div>
                        <div className="text-xs text-[#475569]">{u.designation}</div>
                        <div
                          className={`text-[10px] font-mono mt-0.5 font-semibold ${
                            u.clockedIn ? 'text-[#065f46]' : 'text-[#64748b]'
                          }`}
                        >
                          {u.clockedIn
                            ? `On Duty (${formatUtcTime(u.clockInTime)})`
                            : 'Clocked Out'}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#ffffff] border border-slate-900/[0.1] text-[#0f172a]">
                        {u.employeeId}
                      </span>
                    </div>

                    <div className="text-[11px] font-mono text-[#64748b] truncate">{u.email}</div>

                    <div className="flex items-center gap-2 flex-wrap pt-1">
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#0f172a] text-white">
                        {ROLE_LABELS[u.role] || u.role}
                      </span>
                      <span className="text-[10px] font-mono text-[#64748b]">
                        Reports to: {getSupervisorName(u.supervisorId)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-900/[0.06]">
                    <button
                      type="button"
                      onClick={() => openEditModal(u)}
                      className="px-3 py-1 rounded-full bg-[#ffffff] hover:bg-[#f1f5f9] border border-slate-900/[0.1] text-xs font-semibold text-[#0f172a] flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    {u.id !== currentUser.id && (
                      <button
                        type="button"
                        disabled={busyActionId === `del-${u.id}`}
                        onClick={() => void handleDeleteMember(u)}
                        className="px-3 py-1 rounded-full badge-rose text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Assign Objective & Review Deliverables */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Assign Objective */}
            <div className="lg:col-span-5 bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-900/[0.06]">
                <Target className="w-4 h-4 text-[#0f172a]" />
                <h3 className="font-extrabold text-base text-[#0f172a]">
                  Assign Objective to Staff
                </h3>
              </div>

              <form onSubmit={handleAssignObjective} className="space-y-3 text-xs">
                <div>
                  <label className="text-[#64748b] font-mono block mb-1">Assignee</label>
                  <select
                    value={selectedObjAssigneeId}
                    onChange={(e) => setObjAssigneeId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                  >
                    {(staffCandidates.length > 0 ? staffCandidates : users).map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.employeeId}) · {ROLE_LABELS[u.role]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[#64748b] font-mono block mb-1">Objective Title *</label>
                  <input
                    type="text"
                    required
                    value={objTitle}
                    onChange={(e) => setObjTitle(e.target.value)}
                    placeholder="e.g., Audit 20 local clinic leads for DDCC Clinic"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                  />
                </div>

                <div>
                  <label className="text-[#64748b] font-mono block mb-1">
                    Brief &amp; Target KPI
                  </label>
                  <textarea
                    rows={2}
                    value={objDesc}
                    onChange={(e) => setObjDesc(e.target.value)}
                    placeholder="Expected deliverables and deadline notes..."
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a] resize-none"
                  />
                </div>

                <div>
                  <label className="text-[#64748b] font-mono block mb-1">Due Date</label>
                  <input
                    type="date"
                    value={objDueDate}
                    onChange={(e) => setObjDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isAssigningObj}
                  className="btn-black-pill w-full py-2.5 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {isAssigningObj ? 'Assigning...' : 'Assign Objective'}
                </button>
              </form>
            </div>

            {/* Submissions Review Queue */}
            <div className="lg:col-span-7 bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-900/[0.06]">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-[#0f172a]" />
                  <h3 className="font-extrabold text-base text-[#0f172a]">
                    Deliverables Review Queue ({submissions.length})
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-[#64748b]">Founder Sign-off</span>
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm text-[#0f172a]">{sub.title}</div>
                        <div className="text-[11px] text-[#64748b] font-mono">
                          By <strong className="text-[#0f172a]">{sub.submitterName}</strong> ·{' '}
                          {formatUtcTimestamp(sub.submittedAt)}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                          sub.status === 'approved'
                            ? 'badge-emerald'
                            : sub.status === 'revision_needed'
                            ? 'badge-rose'
                            : 'badge-amber'
                        }`}
                      >
                        {sub.status.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-[#475569]">{sub.notes}</p>
                    {safeHref(sub.deliverableUrl) && (
                      <a
                        href={safeHref(sub.deliverableUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#1e40af] hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{sub.deliverableUrl}</span>
                      </a>
                    )}

                    {sub.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-900/[0.06]">
                        <button
                          type="button"
                          disabled={busyActionId === `sub-${sub.id}`}
                          onClick={async () => {
                            setBusyActionId(`sub-${sub.id}`);
                            try {
                              const res = await reviewWorkSubmission(
                                sub.id,
                                'approved',
                                'Approved by Founder.'
                              );
                              if (!res.ok) {
                                flashError(res.error || 'Failed to approve deliverable.');
                              } else {
                                flashNotice(`Approved submission: ${sub.title}`);
                              }
                            } finally {
                              setBusyActionId(null);
                            }
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-bold cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busyActionId === `sub-${sub.id}`}
                          onClick={async () => {
                            setBusyActionId(`sub-${sub.id}`);
                            try {
                              const res = await reviewWorkSubmission(
                                sub.id,
                                'revision_needed',
                                'Please refine and resubmit.'
                              );
                              if (!res.ok) {
                                flashError(res.error || 'Failed to request revision.');
                              } else {
                                flashNotice(`Requested revision on: ${sub.title}`);
                              }
                            } finally {
                              setBusyActionId(null);
                            }
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#ffffff] hover:bg-[#f1f5f9] border border-slate-900/[0.1] text-[#0f172a] text-xs font-semibold cursor-pointer"
                        >
                          Request Revision
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {submissions.length === 0 && (
                  <div className="text-xs text-[#64748b] py-6 text-center">
                    No deliverables submitted yet.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 3. Daily Reports Review Queue */}
          <div className="bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-900/[0.06]">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#0f172a]" />
                <h3 className="font-extrabold text-base text-[#0f172a]">
                  Daily Reports Review ({dailyDrops.length})
                </h3>
              </div>
              <span className="text-[11px] font-mono text-[#64748b]">UTC EOD Verification</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dailyDrops.slice(0, 8).map((drop) => (
                <div
                  key={drop.id}
                  className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-xs text-[#0f172a]">{drop.userName}</div>
                      <div className="text-[11px] font-mono text-[#64748b]">
                        {formatUtcTimestamp(drop.timestamp)} · {drop.department}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                        drop.reviewStatus === 'approved'
                          ? 'badge-emerald'
                          : drop.reviewStatus === 'revision_needed'
                          ? 'badge-rose'
                          : 'badge-amber'
                      }`}
                    >
                      {drop.reviewStatus || 'submitted'}
                    </span>
                  </div>
                  <div className="text-xs text-[#475569] space-y-1">
                    <div>
                      <strong className="text-[#0f172a]">Wins:</strong> {drop.wins}
                    </div>
                    <div>
                      <strong className="text-[#0f172a]">Blockers:</strong> {drop.blockers}
                    </div>
                    <div>
                      <strong className="text-[#0f172a]">Next:</strong> {drop.planTomorrow}
                    </div>
                  </div>
                  {drop.reviewStatus !== 'approved' && (
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-900/[0.06]">
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await reviewDailyDrop(drop.id, 'approved', 'Verified by Founder');
                          if (!res.ok) flashError(res.error || 'Failed to approve report.');
                          else flashNotice(`Approved daily report from ${drop.userName}.`);
                        }}
                        className="px-3 py-1 rounded-full bg-[#0f172a] text-white text-xs font-bold cursor-pointer"
                      >
                        Approve Report
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await reviewDailyDrop(
                            drop.id,
                            'revision_needed',
                            'Please add deliverable details.'
                          );
                          if (!res.ok) flashError(res.error || 'Failed to flag report.');
                          else flashNotice(`Requested revision on daily report.`);
                        }}
                        className="px-3 py-1 rounded-full bg-[#ffffff] border border-slate-900/[0.1] text-[#0f172a] text-xs font-semibold cursor-pointer"
                      >
                        Request Revision
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 4. Leave, Expense & Early Clock-Out Approvals */}
          <div className="bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-900/[0.06]">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#0f172a]" />
                <h3 className="font-extrabold text-base text-[#0f172a]">
                  Leave, Expense &amp; Early Clock-Out Approvals (
                  {leaveRequests.length + expenseRequests.length + earlyClockOutRequests.length})
                </h3>
              </div>
              <span className="text-[11px] font-mono text-[#64748b]">
                Romy &amp; Akshay Authorization
              </span>
            </div>

            {leaveRequests.length === 0 &&
            expenseRequests.length === 0 &&
            earlyClockOutRequests.length === 0 ? (
              <div className="text-xs text-[#64748b] py-4 text-center">
                No leave, expense, or early clock-out requests submitted yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {leaveRequests.map((l) => (
                  <div
                    key={l.id}
                    className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-xs text-[#0f172a]">
                          {l.userName} · <span className="uppercase">{l.leaveType} Leave</span>
                        </div>
                        <div className="text-[11px] font-mono text-[#64748b]">
                          {l.startDate} to {l.endDate}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                          l.status === 'approved'
                            ? 'badge-emerald'
                            : l.status === 'rejected'
                            ? 'badge-rose'
                            : 'badge-amber'
                        }`}
                      >
                        {l.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569]">{l.reason}</p>
                    {l.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-900/[0.06]">
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await approveLeaveRequest(l.id);
                            if (!res.ok) flashError(res.error || 'Failed to approve leave.');
                            else flashNotice(`Approved leave for ${l.userName}.`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-bold cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await rejectLeaveRequest(l.id);
                            if (!res.ok) flashError(res.error || 'Failed to reject leave.');
                            else flashNotice(`Declined leave for ${l.userName}.`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#ffffff] hover:bg-[#f1f5f9] border border-slate-900/[0.1] text-[#0f172a] text-xs font-semibold cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {expenseRequests.map((ex) => (
                  <div
                    key={ex.id}
                    className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-xs text-[#0f172a] tabular-nums">
                          {ex.userName} · {ex.amount}
                        </div>
                        <div className="text-[11px] font-mono text-[#64748b]">
                          {ex.category.replace('_', ' ')} · {ex.date}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                          ex.status === 'approved'
                            ? 'badge-emerald'
                            : ex.status === 'rejected'
                            ? 'badge-rose'
                            : 'badge-amber'
                        }`}
                      >
                        {ex.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569]">{ex.description}</p>
                    {ex.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-900/[0.06]">
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await approveExpenseRequest(ex.id);
                            if (!res.ok) flashError(res.error || 'Failed to approve expense.');
                            else flashNotice(`Approved expense (${ex.amount}) for ${ex.userName}.`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-bold cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await rejectExpenseRequest(ex.id);
                            if (!res.ok) flashError(res.error || 'Failed to reject expense.');
                            else flashNotice(`Declined expense (${ex.amount}) for ${ex.userName}.`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#ffffff] hover:bg-[#f1f5f9] border border-slate-900/[0.1] text-[#0f172a] text-xs font-semibold cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {earlyClockOutRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-xs text-[#0f172a]">
                          {req.userName} · Early Clock-Out
                        </div>
                        <div className="text-[11px] font-mono text-[#64748b]">
                          {formatUtcTimestamp(req.requestedAt)} · Target: {req.targetManager}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                          req.status === 'approved'
                            ? 'badge-emerald'
                            : req.status === 'rejected'
                            ? 'badge-rose'
                            : 'badge-amber'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569]">{req.reason}</p>
                    {req.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-900/[0.06]">
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await respondToEarlyClockOut(req.id, 'approved');
                            if (!res.ok) flashError(res.error || 'Failed to approve request.');
                            else flashNotice(`Approved early clock-out for ${req.userName}.`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-bold cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await respondToEarlyClockOut(req.id, 'rejected');
                            if (!res.ok) flashError(res.error || 'Failed to reject request.');
                            else flashNotice(`Rejected early clock-out for ${req.userName}.`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#ffffff] hover:bg-[#f1f5f9] border border-slate-900/[0.1] text-[#0f172a] text-xs font-semibold cursor-pointer"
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

          {/* 5. Team Attendance Monitor */}
          <div className="bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-900/[0.06]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0f172a]" />
                <h3 className="font-extrabold text-base text-[#0f172a]">
                  D1 Attendance Ledger ({attendanceRecords.length})
                </h3>
              </div>
              <span className="text-[11px] font-mono text-[#64748b]">UTC Timestamps</span>
            </div>

            {attendanceRecords.length === 0 ? (
              <div className="text-xs text-[#64748b] py-4 text-center">
                No attendance records logged yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-900/[0.08] text-[11px] font-mono text-[#64748b] uppercase">
                      <th className="py-2 pr-4">Member</th>
                      <th className="py-2 pr-4">Date</th>
                      <th className="py-2 pr-4">Clock In</th>
                      <th className="py-2 pr-4">Clock Out</th>
                      <th className="py-2 pr-4">Duration</th>
                      <th className="py-2 text-right">Status / Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/[0.06]">
                    {attendanceRecords.slice(0, 12).map((rec) => (
                      <tr key={rec.id}>
                        <td className="py-2.5 pr-4 font-bold text-[#0f172a]">{rec.userName}</td>
                        <td className="py-2.5 pr-4 font-mono text-[#475569]">{rec.date}</td>
                        <td className="py-2.5 pr-4 font-mono text-[#475569]">
                          {formatUtcTime(rec.clockIn)}
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-[#475569]">
                          {formatUtcTime(rec.clockOut)}
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-[#475569] tabular-nums">
                          {rec.workSessionMinutes ?? 0} min
                        </td>
                        <td className="py-2.5 text-right">
                          {rec.status === 'on_duty' ? (
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await clockOut(rec.userId, true);
                                if (!res.ok) flashError(res.error || 'Clock-out failed.');
                                else flashNotice(`Force clocked out ${rec.userName}.`);
                              }}
                              className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full badge-emerald hover:opacity-80 cursor-pointer"
                              title="Click to force clock out"
                            >
                              On Duty · Force Out
                            </button>
                          ) : (
                            <span className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full soft-pill-badge">
                              Clocked Out
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE C: AUDIT TRAIL (FOUNDER ONLY)
         ===================================================================== */}
      {effectiveSubTab === 'audit' && isFounder && <AuditLogPanel />}

      {/* Add / Edit Member Modal (Founder) */}
      {isAddMemberOpen && isFounder && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-900/[0.06]">
              <h3 className="font-extrabold text-base text-[#0f172a]">
                {editingMember ? `Edit ${editingMember.name}` : 'Add New Team Member'}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddMemberOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#f1f5f9] text-[#64748b] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMember} className="space-y-3 text-xs">
              {!editingMember && (
                <div>
                  <label className="text-[#64748b] font-mono block mb-1">
                    Employee ID (optional, auto-assigns AST-004+)
                  </label>
                  <input
                    type="text"
                    value={memberEmpId}
                    onChange={(e) => setMemberEmpId(e.target.value)}
                    placeholder="e.g., AST-004"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                  />
                </div>
              )}

              <div>
                <label className="text-[#64748b] font-mono block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="e.g., Priya Nair"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                />
              </div>

              <div>
                <label className="text-[#64748b] font-mono block mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="priya@astrivix.in"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[#64748b] font-mono block mb-1">Role</label>
                  <select
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value as Role)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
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
                  <label className="text-[#64748b] font-mono block mb-1">Supervisor</label>
                  <select
                    value={memberSupervisor}
                    onChange={(e) => setMemberSupervisor(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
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
                <label className="text-[#64748b] font-mono block mb-1">Designation *</label>
                <input
                  type="text"
                  required
                  value={memberDesignation}
                  onChange={(e) => setMemberDesignation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                />
              </div>

              <div>
                <label className="text-[#64748b] font-mono block mb-1">Department *</label>
                <input
                  type="text"
                  required
                  value={memberDept}
                  onChange={(e) => setMemberDept(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                />
              </div>

              <div>
                <label className="text-[#64748b] font-mono block mb-1">
                  {editingMember ? 'Rotate Password (optional)' : 'Initial Password (min 6 chars)'}
                </label>
                <input
                  type="password"
                  minLength={6}
                  value={memberPassword}
                  onChange={(e) => setMemberPassword(e.target.value)}
                  placeholder={
                    editingMember
                      ? 'Leave blank to keep existing password'
                      : 'Leave blank for server default or set custom password'
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddMemberOpen(false)}
                  className="px-4 py-2 rounded-full bg-[#f1f5f9] text-[#475569] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingMember}
                  className="btn-black-pill text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {isSavingMember
                    ? 'Saving...'
                    : editingMember
                    ? 'Save Changes'
                    : 'Create Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Daily Report Modal */}
      {showDailyReportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#ffffff] border border-slate-900/[0.08] rounded-[28px] p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-900/[0.06]">
              <div>
                <h3 className="font-extrabold text-base text-[#0f172a]">
                  Daily Report — Common Format
                </h3>
                <p className="text-xs text-[#64748b]">
                  Submitted for UTC Date {new Date().toISOString().slice(0, 10)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDailyReportModal(false)}
                className="p-1.5 rounded-full hover:bg-[#f1f5f9] text-[#64748b] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!drWins.trim()) return;
                setIsSubmittingReport(true);
                try {
                  const res = await submitDailyDrop({
                    department: currentUser.department || 'Marketing',
                    wins: drWins.trim(),
                    blockers: drBlockers.trim() || 'None',
                    planTomorrow: drTomorrow.trim() || 'Continue scheduled deliverables',
                    leadCount: Number(drLeads) || 0,
                    workingHours: '09:30 AM – 04:00 PM',
                    tags: ['Common Format', 'Daily Report'],
                  });
                  if (!res.ok) {
                    flashError(res.error || 'Failed to submit daily report.');
                    return;
                  }
                  setDrWins('');
                  setDrBlockers('');
                  setDrTomorrow('');
                  setShowDailyReportModal(false);
                  flashNotice('Daily Report saved to D1. Clock-out unlocked for today.');
                } finally {
                  setIsSubmittingReport(false);
                }
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="text-[#64748b] font-mono block mb-1">
                  1. Tasks &amp; Deliverables Completed Today *
                </label>
                <textarea
                  required
                  minLength={2}
                  rows={2}
                  value={drWins}
                  onChange={(e) => setDrWins(e.target.value)}
                  placeholder="List completed tasks for DDCC Clinic, D4 Princess Tower, Peekaboo, or lead gen..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[#64748b] font-mono block mb-1">
                    2. Leads / Deliverables Count
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={drLeads}
                    onChange={(e) => setDrLeads(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                  />
                </div>
                <div>
                  <label className="text-[#64748b] font-mono block mb-1">Shift Hours</label>
                  <input
                    type="text"
                    readOnly
                    value="09:30 AM – 04:00 PM"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f1f5f9] border border-slate-900/[0.08] text-[#475569] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[#64748b] font-mono block mb-1">
                  3. Blockers / Support Needed
                </label>
                <input
                  type="text"
                  value={drBlockers}
                  onChange={(e) => setDrBlockers(e.target.value)}
                  placeholder="None, or specify blocker"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                />
              </div>

              <div>
                <label className="text-[#64748b] font-mono block mb-1">
                  4. Plan for Tomorrow
                </label>
                <input
                  type="text"
                  value={drTomorrow}
                  onChange={(e) => setDrTomorrow(e.target.value)}
                  placeholder="Next day priorities..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.1] text-[#0f172a]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDailyReportModal(false)}
                  className="px-4 py-2 rounded-full bg-[#f1f5f9] text-[#475569] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReport}
                  className="btn-black-pill text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingReport ? 'Saving...' : 'Submit Daily Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Clock-Out Authorization Modal */}
      <ClockOutModal
        isOpen={isClockOutModalOpen}
        onClose={() => setIsClockOutModalOpen(false)}
        onOpenReport={() => setShowDailyReportModal(true)}
      />
    </div>
  );
};
