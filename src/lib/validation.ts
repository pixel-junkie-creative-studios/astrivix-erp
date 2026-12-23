import type {
  Role,
  UserStatus,
  ObjectiveStatus,
  TaskStatus,
  MemoCategory,
  MemoPriority,
  MemoStatus,
  ClientHunterLead,
  CustomerRecord,
  InvoiceRecord,
  VaultAsset,
  AdCampaign,
  ExpenseRequest,
  LeaveRequest,
} from '../types';

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const VALID_ROLES: readonly Role[] = [
  'founder',
  'bdm',
  'operations',
  'marketer',
  'developer',
  'sales',
  'intern',
  'marketing_exec',
  'guest',
] as const;

export const VALID_USER_STATUSES: readonly UserStatus[] = [
  'approved',
  'pending_approval',
  'rejected',
] as const;

export const ALLOWED_DELIVERABLE_MIMES = new Set<string>([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain',
  'text/csv',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

export const MAX_DELIVERABLE_BYTES = 1_572_864; // 1.5 MB

export function safeHref(url?: string | null): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/api/deliverables/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function asSafeHttpOrDeliverableUrl(
  val: unknown,
  field: string,
  required = false
): ValidationResult<string | undefined> {
  if (val === undefined || val === null || val === '') {
    return required ? { ok: false, error: `${field} is required.` } : { ok: true, data: undefined };
  }
  if (typeof val !== 'string') return { ok: false, error: `${field} must be a string.` };
  const trimmed = val.trim();
  if (trimmed.length > 500) return { ok: false, error: `${field} must be at most 500 characters.` };
  if (!trimmed) {
    return required ? { ok: false, error: `${field} is required.` } : { ok: true, data: undefined };
  }
  const safe = safeHref(trimmed);
  if (!safe) {
    return {
      ok: false,
      error: `${field} must be an http(s):// URL or a relative /api/deliverables/ path.`,
    };
  }
  return { ok: true, data: safe };
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  if (val === null || typeof val !== 'object' || Array.isArray(val)) {
    return false;
  }
  const proto = Object.getPrototypeOf(val);
  if (proto !== Object.prototype && proto !== null) {
    return false;
  }
  for (const key of Object.keys(val)) {
    if (FORBIDDEN_KEYS.has(key)) return false;
  }
  return true;
}

function asString(
  val: unknown,
  field: string,
  opts: { required?: boolean; min?: number; max?: number; pattern?: RegExp } = {}
): ValidationResult<string | undefined> {
  const { required = false, min = 0, max = 2000, pattern } = opts;
  if (val === undefined || val === null) {
    if (required) return { ok: false, error: `${field} is required.` };
    return { ok: true, data: undefined };
  }
  if (typeof val !== 'string') {
    return { ok: false, error: `${field} must be a string.` };
  }
  if (val.includes('\0')) {
    return { ok: false, error: `${field} contains invalid null byte.` };
  }
  const trimmed = val.trim();
  if (required && trimmed.length === 0) {
    return { ok: false, error: `${field} cannot be empty.` };
  }
  if (trimmed.length > 0 && trimmed.length < min) {
    return { ok: false, error: `${field} must be at least ${min} characters.` };
  }
  if (trimmed.length > max) {
    return { ok: false, error: `${field} must be at most ${max} characters.` };
  }
  if (trimmed.length > 0 && pattern && !pattern.test(trimmed)) {
    return { ok: false, error: `${field} has invalid format.` };
  }
  return { ok: true, data: trimmed };
}

function asRequiredString(
  val: unknown,
  field: string,
  opts: { min?: number; max?: number; pattern?: RegExp } = {}
): ValidationResult<string> {
  const res = asString(val, field, { ...opts, required: true });
  if (!res.ok) return res;
  if (res.data === undefined) return { ok: false, error: `${field} is required.` };
  return { ok: true, data: res.data };
}

function asEnum<T extends string>(
  val: unknown,
  field: string,
  allowed: readonly T[],
  required = true
): ValidationResult<T | undefined> {
  if (val === undefined || val === null) {
    if (required) return { ok: false, error: `${field} is required.` };
    return { ok: true, data: undefined };
  }
  if (typeof val !== 'string' || !allowed.includes(val as T)) {
    return { ok: false, error: `${field} must be one of: ${allowed.join(', ')}.` };
  }
  return { ok: true, data: val as T };
}

function asBoolean(val: unknown, field: string): ValidationResult<boolean | undefined> {
  if (val === undefined || val === null) return { ok: true, data: undefined };
  if (typeof val !== 'boolean') {
    return { ok: false, error: `${field} must be a boolean.` };
  }
  return { ok: true, data: val };
}

function asNumber(
  val: unknown,
  field: string,
  opts: { min?: number; max?: number; required?: boolean } = {}
): ValidationResult<number | undefined> {
  if (val === undefined || val === null) {
    if (opts.required) return { ok: false, error: `${field} is required.` };
    return { ok: true, data: undefined };
  }
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    return { ok: false, error: `${field} must be a finite number.` };
  }
  if (opts.min !== undefined && val < opts.min) {
    return { ok: false, error: `${field} must be >= ${opts.min}.` };
  }
  if (opts.max !== undefined && val > opts.max) {
    return { ok: false, error: `${field} must be <= ${opts.max}.` };
  }
  return { ok: true, data: val };
}

function asStringArray(
  val: unknown,
  field: string,
  maxItems = 25,
  maxItemLen = 120
): ValidationResult<string[] | undefined> {
  if (val === undefined || val === null) return { ok: true, data: undefined };
  if (!Array.isArray(val)) return { ok: false, error: `${field} must be an array.` };
  if (val.length > maxItems) {
    return { ok: false, error: `${field} exceeds maximum ${maxItems} items.` };
  }
  const out: string[] = [];
  for (let i = 0; i < val.length; i++) {
    const s = asRequiredString(val[i], `${field}[${i}]`, { max: maxItemLen });
    if (!s.ok) return s;
    out.push(s.data);
  }
  return { ok: true, data: out };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_YYYY_MM_DD = /^\d{4}-\d{2}-\d{2}$/;

export function validateLoginInput(body: unknown): ValidationResult<{
  identifier: string;
  password: string;
  deviceId?: string;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const identifier = asRequiredString(body.identifier, 'identifier', { min: 1, max: 160 });
  if (!identifier.ok) return identifier;
  const password = asRequiredString(body.password, 'password', { min: 1, max: 200 });
  if (!password.ok) return password;
  const deviceId = asString(body.deviceId, 'deviceId', { max: 128 });
  if (!deviceId.ok) return deviceId;
  return {
    ok: true,
    data: {
      identifier: identifier.data,
      password: password.data,
      deviceId: deviceId.data,
    },
  };
}

export function validateCreateUserInput(body: unknown): ValidationResult<{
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
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const name = asRequiredString(body.name, 'name', { min: 2, max: 120 });
  if (!name.ok) return name;
  const email = asRequiredString(body.email, 'email', { max: 160, pattern: EMAIL_REGEX });
  if (!email.ok) return email;
  const customEmail = asString(body.customEmail, 'customEmail', { max: 160, pattern: EMAIL_REGEX });
  if (!customEmail.ok) return customEmail;
  const employeeId = asString(body.employeeId, 'employeeId', { min: 2, max: 32, pattern: /^[A-Za-z0-9_-]+$/ });
  if (!employeeId.ok) return employeeId;
  const phone = asString(body.phone, 'phone', { max: 40 });
  if (!phone.ok) return phone;
  const role = asEnum(body.role, 'role', VALID_ROLES, true);
  if (!role.ok) return role;
  const designation = asRequiredString(body.designation, 'designation', { min: 2, max: 120 });
  if (!designation.ok) return designation;
  const department = asRequiredString(body.department, 'department', { min: 2, max: 120 });
  if (!department.ok) return department;
  const avatarIcon = asString(body.avatarIcon, 'avatarIcon', { max: 40 });
  if (!avatarIcon.ok) return avatarIcon;
  const supervisorId = asString(body.supervisorId, 'supervisorId', { max: 64 });
  if (!supervisorId.ok) return supervisorId;
  const password = asString(body.password, 'password', { min: 6, max: 200 });
  if (!password.ok) return password;

  return {
    ok: true,
    data: {
      employeeId: employeeId.data,
      name: name.data,
      email: email.data.toLowerCase(),
      customEmail: customEmail.data?.toLowerCase(),
      phone: phone.data,
      role: role.data!,
      designation: designation.data,
      department: department.data,
      avatarIcon: avatarIcon.data,
      supervisorId: supervisorId.data,
      password: password.data,
    },
  };
}

export function validateUpdateUserInput(body: unknown): ValidationResult<{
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
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const name = asString(body.name, 'name', { min: 2, max: 120 });
  if (!name.ok) return name;
  const email = asString(body.email, 'email', { max: 160, pattern: EMAIL_REGEX });
  if (!email.ok) return email;
  const customEmail = asString(body.customEmail, 'customEmail', { max: 160, pattern: EMAIL_REGEX });
  if (!customEmail.ok) return customEmail;
  const phone = asString(body.phone, 'phone', { max: 40 });
  if (!phone.ok) return phone;
  const role = asEnum(body.role, 'role', VALID_ROLES, false);
  if (!role.ok) return role;
  const designation = asString(body.designation, 'designation', { min: 2, max: 120 });
  if (!designation.ok) return designation;
  const department = asString(body.department, 'department', { min: 2, max: 120 });
  if (!department.ok) return department;
  const avatarIcon = asString(body.avatarIcon, 'avatarIcon', { max: 40 });
  if (!avatarIcon.ok) return avatarIcon;
  const status = asEnum(body.status, 'status', VALID_USER_STATUSES, false);
  if (!status.ok) return status;
  const password = asString(body.password, 'password', { min: 6, max: 200 });
  if (!password.ok) return password;

  let supervisorId: string | null | undefined = undefined;
  if (body.supervisorId === null) {
    supervisorId = null;
  } else {
    const sup = asString(body.supervisorId, 'supervisorId', { max: 64 });
    if (!sup.ok) return sup;
    supervisorId = sup.data;
  }

  return {
    ok: true,
    data: {
      ...(name.data !== undefined ? { name: name.data } : {}),
      ...(email.data !== undefined ? { email: email.data.toLowerCase() } : {}),
      ...(customEmail.data !== undefined ? { customEmail: customEmail.data.toLowerCase() } : {}),
      ...(phone.data !== undefined ? { phone: phone.data } : {}),
      ...(role.data !== undefined ? { role: role.data } : {}),
      ...(designation.data !== undefined ? { designation: designation.data } : {}),
      ...(department.data !== undefined ? { department: department.data } : {}),
      ...(avatarIcon.data !== undefined ? { avatarIcon: avatarIcon.data } : {}),
      ...(status.data !== undefined ? { status: status.data } : {}),
      ...(supervisorId !== undefined ? { supervisorId } : {}),
      ...(password.data !== undefined ? { password: password.data } : {}),
    },
  };
}

export function validateCreateInviteInput(body: unknown): ValidationResult<{
  name: string;
  email: string;
  employeeId?: string;
  role: Role;
  designation: string;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const name = asRequiredString(body.name, 'name', { min: 2, max: 120 });
  if (!name.ok) return name;
  const email = asRequiredString(body.email, 'email', { max: 160, pattern: EMAIL_REGEX });
  if (!email.ok) return email;
  const employeeId = asString(body.employeeId, 'employeeId', { min: 2, max: 32 });
  if (!employeeId.ok) return employeeId;
  const role = asEnum(body.role, 'role', VALID_ROLES, true);
  if (!role.ok) return role;
  const designation = asRequiredString(body.designation, 'designation', { min: 2, max: 120 });
  if (!designation.ok) return designation;

  return {
    ok: true,
    data: {
      name: name.data,
      email: email.data.toLowerCase(),
      employeeId: employeeId.data,
      role: role.data!,
      designation: designation.data,
    },
  };
}

export function validateApprovalReviewInput(body: unknown): ValidationResult<{
  status: 'approved' | 'rejected';
  reassignRole?: Role;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const status = asEnum(body.status, 'status', ['approved', 'rejected'] as const, true);
  if (!status.ok) return status;
  const reassignRole = asEnum(body.reassignRole, 'reassignRole', VALID_ROLES, false);
  if (!reassignRole.ok) return reassignRole;
  return {
    ok: true,
    data: {
      status: status.data!,
      ...(reassignRole.data ? { reassignRole: reassignRole.data } : {}),
    },
  };
}

const TIERS = ['Enterprise', 'Mid-market', 'SMB'] as const;

export function validateCustomerInput(body: unknown, isPartial = false): ValidationResult<Partial<CustomerRecord>> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const name = isPartial
    ? asString(body.name, 'name', { min: 1, max: 160 })
    : asRequiredString(body.name, 'name', { min: 1, max: 160 });
  if (!name.ok) return name;
  const contactPerson = isPartial
    ? asString(body.contactPerson, 'contactPerson', { min: 1, max: 160 })
    : asRequiredString(body.contactPerson, 'contactPerson', { min: 1, max: 160 });
  if (!contactPerson.ok) return contactPerson;
  const role = asString(body.role, 'role', { max: 120 });
  if (!role.ok) return role;
  const company = asString(body.company, 'company', { max: 160 });
  if (!company.ok) return company;
  const initials = asString(body.initials, 'initials', { max: 8 });
  if (!initials.ok) return initials;
  const openPipeline = asString(body.openPipeline, 'openPipeline', { max: 64 });
  if (!openPipeline.ok) return openPipeline;
  const workScope = asString(body.workScope, 'workScope', { max: 500 });
  if (!workScope.ok) return workScope;
  const lastContact = asString(body.lastContact, 'lastContact', { max: 80 });
  if (!lastContact.ok) return lastContact;
  const tier = asEnum(body.tier, 'tier', TIERS, !isPartial);
  if (!tier.ok) return tier;
  const score = asNumber(body.score, 'score', { min: 0, max: 100 });
  if (!score.ok) return score;
  const email = asString(body.email, 'email', { max: 160 });
  if (!email.ok) return email;
  const phone = asString(body.phone, 'phone', { max: 40 });
  if (!phone.ok) return phone;
  const starred = asBoolean(body.starred, 'starred');
  if (!starred.ok) return starred;
  const joinedMonth = asString(body.joinedMonth, 'joinedMonth', { max: 40 });
  if (!joinedMonth.ok) return joinedMonth;

  return {
    ok: true,
    data: {
      ...(name.data !== undefined ? { name: name.data } : {}),
      ...(contactPerson.data !== undefined ? { contactPerson: contactPerson.data } : {}),
      ...(role.data !== undefined ? { role: role.data } : {}),
      ...(company.data !== undefined ? { company: company.data } : {}),
      ...(initials.data !== undefined ? { initials: initials.data } : {}),
      ...(openPipeline.data !== undefined ? { openPipeline: openPipeline.data } : {}),
      ...(workScope.data !== undefined ? { workScope: workScope.data } : {}),
      ...(lastContact.data !== undefined ? { lastContact: lastContact.data } : {}),
      ...(tier.data !== undefined ? { tier: tier.data } : {}),
      ...(score.data !== undefined ? { score: score.data } : {}),
      ...(email.data !== undefined ? { email: email.data } : {}),
      ...(phone.data !== undefined ? { phone: phone.data } : {}),
      ...(starred.data !== undefined ? { starred: starred.data } : {}),
      ...(joinedMonth.data !== undefined ? { joinedMonth: joinedMonth.data } : {}),
    },
  };
}

const OUTBOUND_STATUSES: readonly ClientHunterLead['outboundStatus'][] = [
  'Drafted',
  'Dispatched',
  'Replied',
  'Deal Active',
];
const CRM_STAGES: readonly NonNullable<ClientHunterLead['crmStage']>[] = [
  'prospect',
  'walkthrough',
  'proposal_sent',
  'won',
  'lost',
];
const SKEPTIC_VERDICTS: readonly NonNullable<ClientHunterLead['seat12SkepticVerdict']>[] = [
  'Passed Veto',
  'Flagged: Tire-Kicker',
  'Evaluating',
];

export function validateLeadInput(body: unknown, isPartial = false): ValidationResult<Partial<ClientHunterLead>> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const companyName = isPartial
    ? asString(body.companyName, 'companyName', { min: 1, max: 160 })
    : asRequiredString(body.companyName, 'companyName', { min: 1, max: 160 });
  if (!companyName.ok) return companyName;
  const signalSource = asString(body.signalSource, 'signalSource', { max: 160 });
  if (!signalSource.ok) return signalSource;
  const detectedFriction = asString(body.detectedFriction, 'detectedFriction', { max: 1000 });
  if (!detectedFriction.ok) return detectedFriction;
  const decisionMaker = asString(body.decisionMaker, 'decisionMaker', { max: 160 });
  if (!decisionMaker.ok) return decisionMaker;
  const contactEmail = asString(body.contactEmail, 'contactEmail', { max: 160 });
  if (!contactEmail.ok) return contactEmail;
  const contactPhone = asString(body.contactPhone, 'contactPhone', { max: 40 });
  if (!contactPhone.ok) return contactPhone;
  const estimatedBudget = asString(body.estimatedBudget, 'estimatedBudget', { max: 64 });
  if (!estimatedBudget.ok) return estimatedBudget;
  const seat12SkepticVerdict = asEnum(body.seat12SkepticVerdict, 'seat12SkepticVerdict', SKEPTIC_VERDICTS, false);
  if (!seat12SkepticVerdict.ok) return seat12SkepticVerdict;
  const outboundCircle = asString(body.outboundCircle, 'outboundCircle', { max: 120 });
  if (!outboundCircle.ok) return outboundCircle;
  const outboundStatus = asEnum(body.outboundStatus, 'outboundStatus', OUTBOUND_STATUSES, false);
  if (!outboundStatus.ok) return outboundStatus;
  const crmStage = asEnum(body.crmStage, 'crmStage', CRM_STAGES, false);
  if (!crmStage.ok) return crmStage;
  const dealReadinessScore = asNumber(body.dealReadinessScore, 'dealReadinessScore', { min: 0, max: 100 });
  if (!dealReadinessScore.ok) return dealReadinessScore;
  const qualificationNotes = asString(body.qualificationNotes, 'qualificationNotes', { max: 1000 });
  if (!qualificationNotes.ok) return qualificationNotes;
  const recommendedAction = asString(body.recommendedAction, 'recommendedAction', { max: 400 });
  if (!recommendedAction.ok) return recommendedAction;

  return {
    ok: true,
    data: {
      ...(companyName.data !== undefined ? { companyName: companyName.data } : {}),
      ...(signalSource.data !== undefined ? { signalSource: signalSource.data } : {}),
      ...(detectedFriction.data !== undefined ? { detectedFriction: detectedFriction.data } : {}),
      ...(decisionMaker.data !== undefined ? { decisionMaker: decisionMaker.data } : {}),
      ...(contactEmail.data !== undefined ? { contactEmail: contactEmail.data } : {}),
      ...(contactPhone.data !== undefined ? { contactPhone: contactPhone.data } : {}),
      ...(estimatedBudget.data !== undefined ? { estimatedBudget: estimatedBudget.data } : {}),
      ...(seat12SkepticVerdict.data !== undefined ? { seat12SkepticVerdict: seat12SkepticVerdict.data } : {}),
      ...(outboundCircle.data !== undefined ? { outboundCircle: outboundCircle.data } : {}),
      ...(outboundStatus.data !== undefined ? { outboundStatus: outboundStatus.data } : {}),
      ...(crmStage.data !== undefined ? { crmStage: crmStage.data } : {}),
      ...(dealReadinessScore.data !== undefined ? { dealReadinessScore: dealReadinessScore.data } : {}),
      ...(qualificationNotes.data !== undefined ? { qualificationNotes: qualificationNotes.data } : {}),
      ...(recommendedAction.data !== undefined ? { recommendedAction: recommendedAction.data } : {}),
    },
  };
}

const INVOICE_STATUSES: readonly InvoiceRecord['status'][] = [
  'Unsent',
  'Viewed',
  'Active Review',
  'Partial',
  'Paid',
  'Draft',
];

export function validateInvoiceInput(body: unknown, isPartial = false): ValidationResult<Partial<InvoiceRecord>> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const num = isPartial
    ? asString(body.num, 'num', { min: 1, max: 64 })
    : asRequiredString(body.num, 'num', { min: 1, max: 64 });
  if (!num.ok) return num;
  const due = asString(body.due, 'due', { max: 80 });
  if (!due.ok) return due;
  const status = asEnum(body.status, 'status', INVOICE_STATUSES, !isPartial);
  if (!status.ok) return status;
  const amount = isPartial
    ? asString(body.amount, 'amount', { min: 1, max: 64 })
    : asRequiredString(body.amount, 'amount', { min: 1, max: 64 });
  if (!amount.ok) return amount;
  const paidAmount = asString(body.paidAmount, 'paidAmount', { max: 64 });
  if (!paidAmount.ok) return paidAmount;
  const company = isPartial
    ? asString(body.company, 'company', { min: 1, max: 160 })
    : asRequiredString(body.company, 'company', { min: 1, max: 160 });
  if (!company.ok) return company;
  const client = asString(body.client, 'client', { max: 160 });
  if (!client.ok) return client;
  const role = asString(body.role, 'role', { max: 120 });
  if (!role.ok) return role;

  let items: InvoiceRecord['items'] | undefined = undefined;
  if (body.items !== undefined) {
    if (!Array.isArray(body.items) || body.items.length > 50) {
      return { ok: false, error: 'items must be an array of at most 50 line items.' };
    }
    items = [];
    for (let i = 0; i < body.items.length; i++) {
      const it = body.items[i];
      if (!isPlainObject(it)) return { ok: false, error: `items[${i}] must be an object.` };
      const desc = asRequiredString(it.desc, `items[${i}].desc`, { max: 300 });
      if (!desc.ok) return desc;
      const itemAmt = asRequiredString(it.amount, `items[${i}].amount`, { max: 64 });
      if (!itemAmt.ok) return itemAmt;
      items.push({ desc: desc.data, amount: itemAmt.data });
    }
  } else if (!isPartial) {
    items = [];
  }

  return {
    ok: true,
    data: {
      ...(num.data !== undefined ? { num: num.data } : {}),
      ...(due.data !== undefined ? { due: due.data } : {}),
      ...(status.data !== undefined ? { status: status.data } : {}),
      ...(amount.data !== undefined ? { amount: amount.data } : {}),
      ...(paidAmount.data !== undefined ? { paidAmount: paidAmount.data } : {}),
      ...(company.data !== undefined ? { company: company.data } : {}),
      ...(client.data !== undefined ? { client: client.data } : {}),
      ...(role.data !== undefined ? { role: role.data } : {}),
      ...(items !== undefined ? { items } : {}),
    },
  };
}

export function validateCampaignInput(body: unknown): ValidationResult<Omit<AdCampaign, 'id'>> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const name = asRequiredString(body.name, 'name', { min: 2, max: 160 });
  if (!name.ok) return name;
  const platform = asEnum(body.platform, 'platform', ['Meta', 'Google', 'LinkedIn', 'X'] as const, true);
  if (!platform.ok) return platform;
  const dailySpend = asRequiredString(body.dailySpend, 'dailySpend', { max: 40 });
  if (!dailySpend.ok) return dailySpend;
  const totalSpend = asRequiredString(body.totalSpend, 'totalSpend', { max: 40 });
  if (!totalSpend.ok) return totalSpend;
  const roas = asNumber(body.roas, 'roas', { min: 0, max: 1000, required: true });
  if (!roas.ok) return roas;
  const conversions = asNumber(body.conversions, 'conversions', { min: 0, max: 1000000, required: true });
  if (!conversions.ok) return conversions;
  const ctr = asRequiredString(body.ctr, 'ctr', { max: 20 });
  if (!ctr.ok) return ctr;
  const status = asEnum(body.status, 'status', ['active', 'paused', 'optimizing'] as const, false);
  if (!status.ok) return status;

  return {
    ok: true,
    data: {
      name: name.data,
      platform: platform.data!,
      dailySpend: dailySpend.data,
      totalSpend: totalSpend.data,
      roas: roas.data!,
      conversions: conversions.data!,
      ctr: ctr.data,
      status: status.data || 'active',
    },
  };
}

export function validateObjectiveInput(body: unknown): ValidationResult<{
  title: string;
  description: string;
  assigneeId: string;
  dueDate: string;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const title = asRequiredString(body.title, 'title', { min: 2, max: 200 });
  if (!title.ok) return title;
  const description = asRequiredString(body.description, 'description', { min: 2, max: 2000 });
  if (!description.ok) return description;
  const assigneeId = asRequiredString(body.assigneeId, 'assigneeId', { min: 1, max: 64 });
  if (!assigneeId.ok) return assigneeId;
  const dueDate = asRequiredString(body.dueDate, 'dueDate', { min: 4, max: 40 });
  if (!dueDate.ok) return dueDate;
  return {
    ok: true,
    data: {
      title: title.data,
      description: description.data,
      assigneeId: assigneeId.data,
      dueDate: dueDate.data,
    },
  };
}

const OBJECTIVE_STATUSES: readonly ObjectiveStatus[] = [
  'assigned',
  'in_progress',
  'submitted',
  'approved',
  'revision_needed',
];

export function validateObjectiveStatusInput(body: unknown): ValidationResult<{ status: ObjectiveStatus }> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const status = asEnum(body.status, 'status', OBJECTIVE_STATUSES, true);
  if (!status.ok) return status;
  return { ok: true, data: { status: status.data! } };
}

export function validateSubmissionInput(body: unknown): ValidationResult<{
  objectiveId?: string;
  title: string;
  deliverableUrl?: string;
  notes: string;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const objectiveId = asString(body.objectiveId, 'objectiveId', { max: 64 });
  if (!objectiveId.ok) return objectiveId;
  const title = asRequiredString(body.title, 'title', { min: 2, max: 200 });
  if (!title.ok) return title;
  const deliverableUrl = asSafeHttpOrDeliverableUrl(body.deliverableUrl, 'deliverableUrl', false);
  if (!deliverableUrl.ok) return deliverableUrl;
  const notes = asRequiredString(body.notes, 'notes', { min: 1, max: 4000 });
  if (!notes.ok) return notes;
  return {
    ok: true,
    data: {
      objectiveId: objectiveId.data,
      title: title.data,
      deliverableUrl: deliverableUrl.data,
      notes: notes.data,
    },
  };
}

export function validateReviewDecisionInput(body: unknown): ValidationResult<{
  status: 'approved' | 'revision_needed';
  reviewNote?: string;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const status = asEnum(body.status, 'status', ['approved', 'revision_needed'] as const, true);
  if (!status.ok) return status;
  const reviewNote = asString(body.reviewNote ?? body.note, 'reviewNote', { max: 1000 });
  if (!reviewNote.ok) return reviewNote;
  return {
    ok: true,
    data: {
      status: status.data!,
      reviewNote: reviewNote.data,
    },
  };
}

export function validateDailyReportInput(body: unknown): ValidationResult<{
  department?: string;
  wins: string;
  blockers: string;
  planTomorrow: string;
  metrics?: string;
  tags?: string[];
  workingHours?: string;
  leadCount?: number;
  attachments?: string[];
  mediaAttachments?: { name: string; url: string; type: string; size?: string }[];
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const department = asString(body.department, 'department', { max: 120 });
  if (!department.ok) return department;
  const wins = asRequiredString(body.wins, 'wins', { min: 2, max: 4000 });
  if (!wins.ok) return wins;
  const blockers = asRequiredString(body.blockers, 'blockers', { min: 1, max: 2000 });
  if (!blockers.ok) return blockers;
  const planTomorrow = asRequiredString(body.planTomorrow, 'planTomorrow', { min: 2, max: 2000 });
  if (!planTomorrow.ok) return planTomorrow;
  const metrics = asString(body.metrics, 'metrics', { max: 400 });
  if (!metrics.ok) return metrics;
  const workingHours = asString(body.workingHours, 'workingHours', { max: 80 });
  if (!workingHours.ok) return workingHours;
  const leadCount = asNumber(body.leadCount, 'leadCount', { min: 0, max: 100000 });
  if (!leadCount.ok) return leadCount;
  const tags = asStringArray(body.tags, 'tags', 15, 60);
  if (!tags.ok) return tags;
  const attachments = asStringArray(body.attachments, 'attachments', 20, 500);
  if (!attachments.ok) return attachments;

  let mediaAttachments: { name: string; url: string; type: string; size?: string }[] | undefined;
  if (body.mediaAttachments !== undefined) {
    if (!Array.isArray(body.mediaAttachments) || body.mediaAttachments.length > 10) {
      return { ok: false, error: 'mediaAttachments must be an array of at most 10 items.' };
    }
    mediaAttachments = [];
    for (let i = 0; i < body.mediaAttachments.length; i++) {
      const m = body.mediaAttachments[i];
      if (!isPlainObject(m)) return { ok: false, error: `mediaAttachments[${i}] must be an object.` };
      const name = asRequiredString(m.name, `mediaAttachments[${i}].name`, { max: 200 });
      if (!name.ok) return name;
      const url = asSafeHttpOrDeliverableUrl(m.url, `mediaAttachments[${i}].url`, true);
      if (!url.ok) return url;
      const type = asRequiredString(m.type, `mediaAttachments[${i}].type`, { max: 120 });
      if (!type.ok) return type;
      const size = asString(m.size, `mediaAttachments[${i}].size`, { max: 40 });
      if (!size.ok) return size;
      mediaAttachments.push({ name: name.data, url: url.data!, type: type.data, size: size.data });
    }
  }

  return {
    ok: true,
    data: {
      department: department.data,
      wins: wins.data,
      blockers: blockers.data,
      planTomorrow: planTomorrow.data,
      metrics: metrics.data,
      tags: tags.data,
      workingHours: workingHours.data,
      leadCount: leadCount.data,
      attachments: attachments.data,
      mediaAttachments,
    },
  };
}

export function validateLeaveInput(body: unknown): ValidationResult<{
  leaveType: LeaveRequest['leaveType'];
  startDate: string;
  endDate: string;
  reason: string;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const leaveType = asEnum(body.leaveType, 'leaveType', ['sick', 'pto', 'emergency'] as const, true);
  if (!leaveType.ok) return leaveType;
  const startDate = asRequiredString(body.startDate, 'startDate', { pattern: DATE_YYYY_MM_DD });
  if (!startDate.ok) return startDate;
  const endDate = asRequiredString(body.endDate, 'endDate', { pattern: DATE_YYYY_MM_DD });
  if (!endDate.ok) return endDate;
  if (endDate.data < startDate.data) {
    return { ok: false, error: 'endDate cannot be earlier than startDate.' };
  }
  const reason = asRequiredString(body.reason, 'reason', { min: 2, max: 1000 });
  if (!reason.ok) return reason;
  return {
    ok: true,
    data: {
      leaveType: leaveType.data!,
      startDate: startDate.data,
      endDate: endDate.data,
      reason: reason.data,
    },
  };
}

export function validateExpenseInput(body: unknown): ValidationResult<{
  category: ExpenseRequest['category'];
  amount: string;
  date: string;
  description: string;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const category = asEnum(
    body.category,
    'category',
    ['travel', 'software', 'client_meeting', 'equipment', 'other'] as const,
    true
  );
  if (!category.ok) return category;
  const amount = asRequiredString(body.amount, 'amount', { min: 1, max: 64 });
  if (!amount.ok) return amount;
  const date = asRequiredString(body.date, 'date', { pattern: DATE_YYYY_MM_DD });
  if (!date.ok) return date;
  const description = asRequiredString(body.description, 'description', { min: 2, max: 1000 });
  if (!description.ok) return description;
  return {
    ok: true,
    data: {
      category: category.data!,
      amount: amount.data,
      date: date.data,
      description: description.data,
    },
  };
}

export function validateEarlyClockOutInput(body: unknown): ValidationResult<{
  reason: string;
  targetManager: 'romy' | 'akshay' | 'any';
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const reason = asRequiredString(body.reason, 'reason', { min: 3, max: 1000 });
  if (!reason.ok) return reason;
  const targetManager = asEnum(body.targetManager, 'targetManager', ['romy', 'akshay', 'any'] as const, false);
  if (!targetManager.ok) return targetManager;
  return {
    ok: true,
    data: {
      reason: reason.data,
      targetManager: targetManager.data || 'any',
    },
  };
}

export function validateApproveRejectInput(body: unknown): ValidationResult<{
  status: 'approved' | 'rejected';
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const status = asEnum(body.status, 'status', ['approved', 'rejected'] as const, true);
  if (!status.ok) return status;
  return { ok: true, data: { status: status.data! } };
}

export function validateChatMessageInput(body: unknown): ValidationResult<{
  text: string;
  channelId: string;
  postType: 'standard' | 'pending_approval' | 'for_discussion';
  attachments?: string[];
  deliverableFile?: { name: string; size: string; type: string; url?: string };
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const text = asRequiredString(body.text, 'text', { min: 1, max: 4000 });
  if (!text.ok) return text;
  const channelId = asString(body.channelId, 'channelId', { max: 80, pattern: /^[a-z0-9-]+$/ });
  if (!channelId.ok) return channelId;
  const postType = asEnum(
    body.postType,
    'postType',
    ['standard', 'pending_approval', 'for_discussion'] as const,
    false
  );
  if (!postType.ok) return postType;
  const attachments = asStringArray(body.attachments, 'attachments', 10, 500);
  if (!attachments.ok) return attachments;

  let deliverableFile: { name: string; size: string; type: string; url?: string } | undefined;
  if (body.deliverableFile !== undefined && body.deliverableFile !== null) {
    if (!isPlainObject(body.deliverableFile)) {
      return { ok: false, error: 'deliverableFile must be an object.' };
    }
    const name = asRequiredString(body.deliverableFile.name, 'deliverableFile.name', { max: 200 });
    if (!name.ok) return name;
    const size = asRequiredString(body.deliverableFile.size, 'deliverableFile.size', { max: 40 });
    if (!size.ok) return size;
    const type = asRequiredString(body.deliverableFile.type, 'deliverableFile.type', { max: 120 });
    if (!type.ok) return type;
    const url = asSafeHttpOrDeliverableUrl(body.deliverableFile.url, 'deliverableFile.url', false);
    if (!url.ok) return url;
    deliverableFile = {
      name: name.data,
      size: size.data,
      type: type.data,
      ...(url.data ? { url: url.data } : {}),
    };
  }

  return {
    ok: true,
    data: {
      text: text.data,
      channelId: channelId.data || 'general-strategy',
      postType: postType.data || 'standard',
      attachments: attachments.data,
      deliverableFile,
    },
  };
}

export function validateChatApprovalInput(body: unknown): ValidationResult<{
  status: 'approved' | 'revision_requested';
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const status = asEnum(body.status, 'status', ['approved', 'revision_requested'] as const, true);
  if (!status.ok) return status;
  return { ok: true, data: { status: status.data! } };
}

const MEMO_CATEGORIES: readonly MemoCategory[] = [
  'budget_approval',
  'client_escalation',
  'hiring',
  'strategic_decision',
  'sop_revision',
];
const MEMO_PRIORITIES: readonly MemoPriority[] = ['low', 'medium', 'high', 'urgent'];
const MEMO_STATUSES: readonly MemoStatus[] = ['pending', 'approved', 'rejected', 'in_review'];

export function validateMemoInput(body: unknown): ValidationResult<{
  category: MemoCategory;
  priority: MemoPriority;
  subject: string;
  details: string;
  attachments?: string[];
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const category = asEnum(body.category, 'category', MEMO_CATEGORIES, true);
  if (!category.ok) return category;
  const priority = asEnum(body.priority, 'priority', MEMO_PRIORITIES, true);
  if (!priority.ok) return priority;
  const subject = asRequiredString(body.subject, 'subject', { min: 2, max: 200 });
  if (!subject.ok) return subject;
  const details = asRequiredString(body.details, 'details', { min: 2, max: 4000 });
  if (!details.ok) return details;
  const attachments = asStringArray(body.attachments, 'attachments', 10, 500);
  if (!attachments.ok) return attachments;

  return {
    ok: true,
    data: {
      category: category.data!,
      priority: priority.data!,
      subject: subject.data,
      details: details.data,
      attachments: attachments.data,
    },
  };
}

export function validateMemoRespondInput(body: unknown): ValidationResult<{
  status: MemoStatus;
  founderResponse?: string;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const status = asEnum(body.status, 'status', MEMO_STATUSES, true);
  if (!status.ok) return status;
  const founderResponse = asString(body.founderResponse ?? body.notes, 'founderResponse', { max: 2000 });
  if (!founderResponse.ok) return founderResponse;
  return {
    ok: true,
    data: {
      status: status.data!,
      founderResponse: founderResponse.data,
    },
  };
}

const TASK_STATUSES: readonly TaskStatus[] = ['backlog', 'in_progress', 'review', 'delivered'];

export function validateCreateTaskInput(body: unknown): ValidationResult<{
  client: string;
  title: string;
  description: string;
  department: string;
  assignee: string;
  assigneeId?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  deadline: string;
  status: TaskStatus;
  budget?: string;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const client = asRequiredString(body.client, 'client', { min: 1, max: 160 });
  if (!client.ok) return client;
  const title = asRequiredString(body.title, 'title', { min: 2, max: 200 });
  if (!title.ok) return title;
  const description = asRequiredString(body.description, 'description', { min: 1, max: 2000 });
  if (!description.ok) return description;
  const department = asRequiredString(body.department, 'department', { min: 1, max: 120 });
  if (!department.ok) return department;
  const assignee = asRequiredString(body.assignee, 'assignee', { min: 1, max: 120 });
  if (!assignee.ok) return assignee;
  const assigneeId = asString(body.assigneeId, 'assigneeId', { max: 64 });
  if (!assigneeId.ok) return assigneeId;
  const priority = asEnum(body.priority, 'priority', ['low', 'medium', 'high', 'critical'] as const, false);
  if (!priority.ok) return priority;
  const deadline = asRequiredString(body.deadline, 'deadline', { min: 1, max: 64 });
  if (!deadline.ok) return deadline;
  const status = asEnum(body.status, 'status', TASK_STATUSES, false);
  if (!status.ok) return status;
  const budget = asString(body.budget, 'budget', { max: 64 });
  if (!budget.ok) return budget;

  return {
    ok: true,
    data: {
      client: client.data,
      title: title.data,
      description: description.data,
      department: department.data,
      assignee: assignee.data,
      assigneeId: assigneeId.data,
      priority: priority.data || 'medium',
      deadline: deadline.data,
      status: status.data || 'backlog',
      budget: budget.data,
    },
  };
}

export function validateTaskUpdateInput(body: unknown): ValidationResult<{ status: TaskStatus }> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const status = asEnum(body.status, 'status', TASK_STATUSES, true);
  if (!status.ok) return status;
  return { ok: true, data: { status: status.data! } };
}

const VAULT_CATEGORIES: readonly VaultAsset['category'][] = [
  'Branding',
  'Software Repos',
  'Marketing',
  'Client Deliverables',
  'Legal & SOP',
];

export function validateVaultAssetInput(body: unknown): ValidationResult<{
  title: string;
  category: VaultAsset['category'];
  type: string;
  url: string;
  size?: string;
  tags: string[];
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };
  const title = asRequiredString(body.title, 'title', { min: 2, max: 200 });
  if (!title.ok) return title;
  const category = asEnum(body.category, 'category', VAULT_CATEGORIES, true);
  if (!category.ok) return category;
  const type = asRequiredString(body.type, 'type', { min: 1, max: 120 });
  if (!type.ok) return type;
  const url = asSafeHttpOrDeliverableUrl(body.url, 'url', true);
  if (!url.ok) return url;
  const size = asString(body.size, 'size', { max: 40 });
  if (!size.ok) return size;
  const tags = asStringArray(body.tags, 'tags', 15, 60);
  if (!tags.ok) return tags;

  return {
    ok: true,
    data: {
      title: title.data,
      category: category.data!,
      type: type.data,
      url: url.data!,
      size: size.data,
      tags: tags.data || [],
    },
  };
}

export function sanitizeAndValidateDeliverableFile(
  rawFilename: string,
  mimeType: string,
  bytes: Uint8Array
): ValidationResult<{ filename: string; mimeType: string; sizeBytes: number }> {
  if (!rawFilename || rawFilename.includes('\0')) {
    return { ok: false, error: 'Invalid filename.' };
  }
  if (rawFilename.includes('..') || rawFilename.includes('/') || rawFilename.includes('\\')) {
    return { ok: false, error: 'Path traversal characters are not allowed in filename.' };
  }
  const cleanName = rawFilename.trim().replace(/[^a-zA-Z0-9._-]/g, '_');
  if (cleanName.length === 0 || cleanName.length > 180) {
    return { ok: false, error: 'Filename must be 1 to 180 characters.' };
  }
  if (bytes.byteLength === 0) {
    return { ok: false, error: 'Uploaded file is empty.' };
  }
  if (bytes.byteLength > MAX_DELIVERABLE_BYTES) {
    return { ok: false, error: `File exceeds maximum allowed size of ${MAX_DELIVERABLE_BYTES} bytes (1.5 MB).` };
  }

  const normalizedMime = mimeType.split(';')[0].trim().toLowerCase();
  if (!ALLOWED_DELIVERABLE_MIMES.has(normalizedMime)) {
    return {
      ok: false,
      error: 'Unsupported file type. Allowed: PDF, PNG, JPEG, WEBP, TXT, CSV, XLSX.',
    };
  }

  // Magic-bytes verification for binary formats to prevent spoofed Content-Type
  if (normalizedMime === 'application/pdf') {
    if (bytes.byteLength < 4 || bytes[0] !== 0x25 || bytes[1] !== 0x50 || bytes[2] !== 0x44 || bytes[3] !== 0x46) {
      return { ok: false, error: 'File content does not match PDF signature.' };
    }
  } else if (normalizedMime === 'image/png') {
    if (
      bytes.byteLength < 8 ||
      bytes[0] !== 0x89 ||
      bytes[1] !== 0x50 ||
      bytes[2] !== 0x4e ||
      bytes[3] !== 0x47
    ) {
      return { ok: false, error: 'File content does not match PNG signature.' };
    }
  } else if (normalizedMime === 'image/jpeg') {
    if (bytes.byteLength < 3 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
      return { ok: false, error: 'File content does not match JPEG signature.' };
    }
  } else if (normalizedMime === 'image/webp') {
    if (
      bytes.byteLength < 12 ||
      bytes[0] !== 0x52 ||
      bytes[1] !== 0x49 ||
      bytes[2] !== 0x46 ||
      bytes[3] !== 0x46 ||
      bytes[8] !== 0x57 ||
      bytes[9] !== 0x45 ||
      bytes[10] !== 0x42 ||
      bytes[11] !== 0x50
    ) {
      return { ok: false, error: 'File content does not match WEBP signature.' };
    }
  } else if (normalizedMime === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
    // XLSX is a ZIP archive (PK\x03\x04)
    if (bytes.byteLength < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b || bytes[2] !== 0x03 || bytes[3] !== 0x04) {
      return { ok: false, error: 'File content does not match XLSX archive signature.' };
    }
  }

  return {
    ok: true,
    data: {
      filename: cleanName,
      mimeType: normalizedMime,
      sizeBytes: bytes.byteLength,
    },
  };
}
