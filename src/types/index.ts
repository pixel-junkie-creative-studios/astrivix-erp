export type Role =
  | 'founder'
  | 'bdm'
  | 'operations'
  | 'marketer'
  | 'developer'
  | 'sales'
  | 'intern'
  | 'marketing_exec'
  | 'guest';

export type UserStatus = 'approved' | 'pending_approval' | 'rejected';

export interface UserProfile {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  customEmail?: string;
  role: Role;
  designation: string;
  avatarIcon: string;
  status: UserStatus;
  joinedAt: string;
  clockedIn: boolean;
  clockInTime?: string;
  department: string;
  isVerified?: boolean;
  isCoFounder?: boolean;
  supervisorId?: string;
  phone?: string;
}

export interface StaffDirectoryEntry {
  id: string;
  employeeId: string;
  name: string;
  role: Role;
  designation: string;
  department: string;
  avatarIcon: string;
  supervisorId?: string;
  clockedIn: boolean;
}

export interface TeamInvite {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  role: Role;
  designation: string;
  inviteCode: string;
  inviteLink: string;
  status: 'pending' | 'sent' | 'verified';
  createdAt: string;
}

export interface ApprovalRequest {
  id: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  requestedRole: Role;
  applicantIcon: string;
  requestedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  reassignedRole?: Role;
  notifiedFounderEmail: string;
  founderName: string;
  emailSentTimestamp: string;
  appSecVerified: boolean;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  role: Role;
  date: string;
  clockIn: string;
  clockOut?: string;
  status: 'on_duty' | 'clocked_out' | 'break';
  workSessionMinutes?: number;
  lateEntry?: boolean;
  earlyExit?: boolean;
}

export interface DailyDropReport {
  id: string;
  userId: string;
  userName: string;
  role: Role;
  department: string;
  timestamp: string;
  wins: string;
  blockers: string;
  planTomorrow: string;
  metrics?: string;
  attachments?: string[];
  mediaAttachments?: { name: string; url: string; type: string; size?: string }[];
  tags: string[];
  leadCount?: number;
  workingHours?: string;
  reviewStatus?: 'submitted' | 'approved' | 'revision_needed';
  reviewedBy?: string;
  reviewNote?: string;
  reviewedAt?: string;
}

export interface TeamDeliverableAttachment {
  name: string;
  size: string;
  type: string;
  url?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: Role;
  senderIcon: string;
  timestamp: string;
  text: string;
  isAi?: boolean;
  channelId: string;
  attachments?: string[];
  postType?: 'standard' | 'pending_approval' | 'for_discussion';
  approvalStatus?: 'pending' | 'approved' | 'revision_requested';
  approvedBy?: string;
  deliverableFile?: TeamDeliverableAttachment;
}

export type MemoPriority = 'low' | 'medium' | 'high' | 'urgent';
export type MemoCategory = 'budget_approval' | 'client_escalation' | 'hiring' | 'strategic_decision' | 'sop_revision';
export type MemoStatus = 'pending' | 'approved' | 'rejected' | 'in_review';

export interface DirectMemo {
  id: string;
  submitterId: string;
  submitterName: string;
  submitterRole: Role;
  submitterEmail: string;
  category: MemoCategory;
  priority: MemoPriority;
  subject: string;
  details: string;
  attachments?: string[];
  status: MemoStatus;
  founderResponse?: string;
  createdAt: string;
  resolvedAt?: string;
}

export type TaskStatus = 'backlog' | 'in_progress' | 'review' | 'delivered';

export interface KanbanTask {
  id: string;
  client: string;
  title: string;
  description: string;
  department: string;
  assignee: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  deadline: string;
  status: TaskStatus;
  budget?: string;
}

export interface VaultAsset {
  id: string;
  title: string;
  category: 'Branding' | 'Software Repos' | 'Marketing' | 'Client Deliverables' | 'Legal & SOP';
  type: string;
  url: string;
  size?: string;
  uploadedBy: string;
  uploadedAt: string;
  tags: string[];
}

export interface LeaveRequest {
  id: string;
  userId: string;
  userName: string;
  role: Role;
  leaveType: 'sick' | 'pto' | 'emergency';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  approvedBy?: string;
}

// Client Hunter Lead Model with Shared Acquisition Data
export interface ClientHunterLead {
  id: string;
  companyName: string;
  signalSource: string;
  detectedFriction: string;
  decisionMaker: string;
  contactEmail?: string;
  contactPhone?: string;
  estimatedBudget: string;
  seat12SkepticVerdict?: 'Passed Veto' | 'Flagged: Tire-Kicker' | 'Evaluating';
  outboundCircle?: string;
  outboundStatus: 'Drafted' | 'Dispatched' | 'Replied' | 'Deal Active';
  lastActivity: string;
  enteredBy?: string;
  crmStage?: 'prospect' | 'walkthrough' | 'proposal_sent' | 'won' | 'lost';
  dealReadinessScore?: number;
  qualificationNotes?: string;
  recommendedAction?: string;
}

export interface EarlyClockOutRequest {
  id: string;
  userId: string;
  userName: string;
  userRole: Role;
  requestedAt: string;
  reason: string;
  targetManager: 'romy' | 'akshay' | 'any';
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface AdCampaign {
  id: string;
  name: string;
  platform: 'Meta' | 'Google' | 'LinkedIn' | 'X';
  dailySpend: string;
  totalSpend: string;
  roas: number;
  conversions: number;
  ctr: string;
  status: 'active' | 'paused' | 'optimizing';
}

export type ObjectiveStatus = 'assigned' | 'in_progress' | 'submitted' | 'approved' | 'revision_needed';

export interface TeamObjective {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  assigneeName: string;
  supervisorId: string;
  supervisorName: string;
  dueDate: string;
  status: ObjectiveStatus;
  createdAt: string;
}

export interface WorkSubmission {
  id: string;
  objectiveId?: string;
  submitterId: string;
  submitterName: string;
  submitterRole: Role;
  supervisorId: string;
  title: string;
  deliverableUrl?: string;
  notes: string;
  status: 'pending' | 'approved' | 'revision_needed';
  reviewNote?: string;
  reviewedBy?: string;
  submittedAt: string;
  reviewedAt?: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  contactPerson: string;
  role: string;
  company: string;
  initials: string;
  openPipeline: string;
  workScope: string;
  lastContact: string;
  tier: 'Enterprise' | 'Mid-market' | 'SMB';
  score: number;
  email: string;
  phone: string;
  starred: boolean;
  joinedMonth: string;
}

export interface InvoiceLineItem {
  desc: string;
  amount: string;
}

export interface InvoiceRecord {
  id: string;
  num: string;
  due: string;
  status: 'Unsent' | 'Viewed' | 'Active Review' | 'Partial' | 'Paid' | 'Draft';
  amount: string;
  paidAmount?: string;
  company: string;
  client: string;
  role: string;
  items: InvoiceLineItem[];
}

export type AuditEntityType =
  | 'invoice'
  | 'customer'
  | 'deal'
  | 'member'
  | 'submission'
  | 'clock'
  | 'leave_expense';

export type AuditActionType =
  | 'created'
  | 'updated'
  | 'deleted'
  | 'approved'
  | 'rejected'
  | 'paid'
  | 'submitted'
  | 'clock_in'
  | 'clock_out';

export interface AuditFieldChange {
  field: string;
  from?: string;
  to?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  entityType: AuditEntityType;
  entityId: string;
  entityLabel: string;
  action: AuditActionType;
  summary: string;
  changes?: AuditFieldChange[];
}

export interface ExpenseRequest {
  id: string;
  userId: string;
  userName: string;
  role: Role;
  category: 'travel' | 'software' | 'client_meeting' | 'equipment' | 'other';
  amount: string;
  date: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  approvedBy?: string;
}
