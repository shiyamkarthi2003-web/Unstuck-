export type RoleKey =
  | 'super_admin'
  | 'hr_admin'
  | 'hr_manager'
  | 'sales_manager'
  | 'sales_executive'
  | 'team_manager'
  | 'employee';

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'approve'
  | 'export'
  | 'manage';

export type ModuleKey =
  | 'dashboard'
  | 'employees'
  | 'salary'
  | 'attendance'
  | 'leave'
  | 'shifts'
  | 'documents'
  | 'crm_leads'
  | 'crm_contacts'
  | 'crm_companies'
  | 'crm_deals'
  | 'crm_activities'
  | 'reports'
  | 'automation'
  | 'roles'
  | 'settings';

export type RolePermissionsMap = Record<RoleKey, Record<ModuleKey, PermissionAction[]>>;

export type NavSection =
  | 'dashboard'
  | 'employees'
  | 'employee-profile'
  | 'add-employee'
  | 'departments'
  | 'designations'
  | 'org-chart'
  | 'performance'
  | 'documents'
  | 'holidays'
  | 'attendance'
  | 'my-attendance'
  | 'attendance-history'
  | 'attendance-corrections'
  | 'attendance-policies'
  | 'shifts'
  | 'leave'
  | 'apply-leave'
  | 'leave-approvals'
  | 'leave-calendar'
  | 'leave-settings'
  | 'crm-overview'
  | 'leads'
  | 'lead-detail'
  | 'contacts'
  | 'contact-detail'
  | 'companies'
  | 'company-detail'
  | 'deals'
  | 'deal-detail'
  | 'activities'
  | 'tasks'
  | 'crm-calendar'
  | 'reports'
  | 'automation'
  | 'automation-builder'
  | 'roles'
  | 'users'
  | 'notifications'
  | 'integrations'
  | 'settings'
  | 'design-system'
  | 'mobile-preview';

export type EmploymentStatus = 'Active' | 'On Leave' | 'Probation' | 'Inactive';
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Intern';

export interface Employee {
  id: string;
  empCode: string;
  name: string;
  email: string;
  workEmail: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  address: string;
  avatarColor: string;
  initials: string;
  departmentId: string;
  department: string;
  designation: string;
  managerId: string | null;
  managerName: string;
  joiningDate: string;
  status: EmploymentStatus;
  employmentType: EmploymentType;
  workLocation: string;
  shiftId: string;
  shiftName: string;
  probationMonths: number;
  monthlySalaryINR: number;
  role: RoleKey;
  performanceRating: number;
  lastReviewDate: string;
  goalsCompleted: number;
  goalsTotal: number;
}

export interface Department {
  id: string;
  name: string;
  headId: string;
  headName: string;
  description: string;
  budgetINR: number;
}

export interface Designation {
  id: string;
  title: string;
  departmentId: string;
  departmentName: string;
  level: string;
  reportsTo: string;
}

export interface EmployeeDocument {
  id: string;
  employeeId: string;
  employeeName: string;
  name: string;
  category: 'Resume' | 'Identity' | 'Certificate' | 'Contract' | 'Other';
  uploadDate: string;
  expiryDate?: string;
  status: 'Verified' | 'Pending' | 'Expiring Soon' | 'Expired';
  size: string;
}

export type AttendanceStatus =
  | 'Present'
  | 'Absent'
  | 'Late'
  | 'Half Day'
  | 'On Leave'
  | 'Holiday'
  | 'Weekly Off'
  | 'Not Checked In';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  shiftName: string;
  date: string; // YYYY-MM-DD
  checkIn?: string; // HH:mm
  checkOut?: string; // HH:mm
  breakMinutes: number;
  workingMinutes: number;
  status: AttendanceStatus;
  locationVerified?: boolean;
  locationLabel?: string;
  onBreak?: boolean;
  breakStartedAt?: string;
}

export interface AttendanceCorrection {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  originalCheckIn: string;
  originalCheckOut: string;
  requestedCheckIn: string;
  requestedCheckOut: string;
  reason: string;
  attachmentName?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  submittedAt: string;
  reviewedBy?: string;
  auditNote?: string;
}

export interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  graceMinutes: number;
  workDays: string[];
  assignedEmployeeIds: string[];
}

export type LeaveType =
  | 'Casual Leave'
  | 'Sick Leave'
  | 'Earned Leave'
  | 'Paid Leave'
  | 'Unpaid Leave';

export interface LeaveBalance {
  employeeId: string;
  balances: Record<LeaveType, { total: number; used: number; pending: number }>;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  halfDay: boolean;
  reason: string;
  attachment?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Clarification Requested';
  submittedAt: string;
  reviewerNote?: string;
  reviewedBy?: string;
}

export interface Holiday {
  id: string;
  name: string;
  date: string;
  type: 'National' | 'Regional' | 'Company';
}

export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Unqualified' | 'Converted';
export type LeadSource =
  | 'Website'
  | 'Referral'
  | 'Social Media'
  | 'Advertisement'
  | 'Email Campaign'
  | 'Direct'
  | 'Other';
export type Priority = 'Low' | 'Medium' | 'High';

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: LeadSource;
  ownerId: string;
  ownerName: string;
  status: LeadStatus;
  priority: Priority;
  createdDate: string;
  lastActivity: string;
  estimatedValueINR: number;
  interestedService: string;
  description: string;
  tags: string[];
}

export interface Contact {
  id: string;
  name: string;
  jobTitle: string;
  companyId: string;
  companyName: string;
  email: string;
  phone: string;
  ownerId: string;
  ownerName: string;
  lastInteraction: string;
  city: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  website: string;
  email: string;
  phone: string;
  ownerId: string;
  ownerName: string;
  city: string;
  size: string;
  notes: string;
}

export type DealStage = 'New' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost';

export interface Deal {
  id: string;
  name: string;
  companyId: string;
  companyName: string;
  contactIds: string[];
  valueINR: number;
  stage: DealStage;
  probability: number;
  ownerId: string;
  ownerName: string;
  expectedCloseDate: string;
  priority: Priority;
  lastActivity: string;
  description: string;
}

export type ActivityType = 'Call' | 'Email' | 'Meeting' | 'Task' | 'Note' | 'Follow-up';

export interface CRMActivity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  relatedType: 'Lead' | 'Contact' | 'Company' | 'Deal';
  relatedId: string;
  relatedName: string;
  companyName?: string;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  dueDate: string;
  dueTime?: string;
  status: 'Upcoming' | 'Completed' | 'Overdue';
  createdAt: string;
}

export type TaskStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Overdue';

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  relatedType?: 'Lead' | 'Contact' | 'Deal' | 'Internal';
  relatedId?: string;
  relatedName?: string;
  priority: Priority;
  dueDate: string;
  status: TaskStatus;
}

export interface AutomationRule {
  id: string;
  name: string;
  category: 'HRMS' | 'CRM' | 'Operations';
  trigger: string;
  condition: string;
  delay: string;
  action: string;
  enabled: boolean;
  runsCount: number;
  lastRun?: string;
}

export interface AutomationExecution {
  id: string;
  ruleId: string;
  ruleName: string;
  timestamp: string;
  target: string;
  status: 'Success' | 'Failed';
  message: string;
}

export interface NotificationItem {
  id: string;
  category: 'HR' | 'Attendance' | 'Leave' | 'CRM' | 'Tasks' | 'System';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetPage: NavSection;
  targetId?: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface OrganizationSettings {
  name: string;
  tagline: string;
  address: string;
  gstin: string;
  timezone: string;
  currency: 'INR';
  dateFormat: 'DD MMM YYYY';
  workingDays: string[];
  workStart: string;
  workEnd: string;
  graceMinutes: number;
  halfDayHours: number;
  overtimeEnabled: boolean;
  locationVerificationEnabled: boolean;
  customFields: { entity: 'Employee' | 'Lead' | 'Deal'; label: string; type: string }[];
  integrations: {
    id: string;
    name: string;
    category: string;
    description: string;
    connected: boolean;
    lastSync?: string;
  }[];
}
