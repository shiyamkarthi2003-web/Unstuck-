import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_ATTENDANCE,
  INITIAL_AUTOMATIONS,
  INITIAL_COMPANIES,
  INITIAL_CONTACTS,
  INITIAL_CORRECTIONS,
  INITIAL_DEALS,
  INITIAL_DEPARTMENTS,
  INITIAL_DESIGNATIONS,
  INITIAL_DOCUMENTS,
  INITIAL_EMPLOYEES,
  INITIAL_EXECUTIONS,
  INITIAL_HOLIDAYS,
  INITIAL_LEADS,
  INITIAL_LEAVE_BALANCES,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORG_SETTINGS,
  INITIAL_ROLE_PERMISSIONS,
  INITIAL_SHIFTS,
  INITIAL_TASKS,
} from '../data/seedData';
import {
  AttendanceCorrection,
  AttendanceRecord,
  AutomationExecution,
  AutomationRule,
  Company,
  Contact,
  CRMActivity,
  Deal,
  DealStage,
  Department,
  Designation,
  Employee,
  EmployeeDocument,
  Holiday,
  Lead,
  LeaveBalance,
  LeaveRequest,
  ModuleKey,
  NavSection,
  NotificationItem,
  OrganizationSettings,
  PermissionAction,
  RoleKey,
  RolePermissionsMap,
  Shift,
  TaskItem,
  TaskStatus,
  ThemeMode,
} from '../types';
import { TODAY_ISO } from '../utils/formatters';
import { triggerWinConfetti } from '../components/ui/MotionPrimitives';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

interface AppState {
  activePage: NavSection;
  selectedId: string | null;
  currentRole: RoleKey;
  currentEmployeeId: string;
  mobilePreview: boolean;
  employees: Employee[];
  departments: Department[];
  designations: Designation[];
  documents: EmployeeDocument[];
  shifts: Shift[];
  holidays: Holiday[];
  attendance: AttendanceRecord[];
  corrections: AttendanceCorrection[];
  leaveBalances: LeaveBalance[];
  leaveRequests: LeaveRequest[];
  leads: Lead[];
  contacts: Contact[];
  companies: Company[];
  deals: Deal[];
  activities: CRMActivity[];
  tasks: TaskItem[];
  automations: AutomationRule[];
  executions: AutomationExecution[];
  rolePermissions: RolePermissionsMap;
  notifications: NotificationItem[];
  orgSettings: OrganizationSettings;
  themeMode: ThemeMode;
  isNewOrg: boolean;
}

const STORAGE_KEY = 'unstuck_saas_state_v2';

const DEFAULT_STATE: AppState = {
  activePage: 'dashboard',
  selectedId: null,
  currentRole: 'super_admin',
  currentEmployeeId: 'emp-1',
  mobilePreview: false,
  employees: INITIAL_EMPLOYEES,
  departments: INITIAL_DEPARTMENTS,
  designations: INITIAL_DESIGNATIONS,
  documents: INITIAL_DOCUMENTS,
  shifts: INITIAL_SHIFTS,
  holidays: INITIAL_HOLIDAYS,
  attendance: INITIAL_ATTENDANCE,
  corrections: INITIAL_CORRECTIONS,
  leaveBalances: INITIAL_LEAVE_BALANCES,
  leaveRequests: INITIAL_LEAVE_REQUESTS,
  leads: INITIAL_LEADS,
  contacts: INITIAL_CONTACTS,
  companies: INITIAL_COMPANIES,
  deals: INITIAL_DEALS,
  activities: INITIAL_ACTIVITIES,
  tasks: INITIAL_TASKS,
  automations: INITIAL_AUTOMATIONS,
  executions: INITIAL_EXECUTIONS,
  rolePermissions: INITIAL_ROLE_PERMISSIONS,
  notifications: INITIAL_NOTIFICATIONS,
  orgSettings: INITIAL_ORG_SETTINGS,
  themeMode: 'light',
  isNewOrg: false,
};

interface AppContextValue extends AppState {
  currentUser: Employee;
  resolvedTheme: 'light' | 'dark';
  setThemeMode: (mode: ThemeMode) => void;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  navigate: (page: NavSection, id?: string | null) => void;
  setMobilePreview: (enabled: boolean) => void;
  switchRole: (role: RoleKey) => void;
  hasPermission: (module: ModuleKey, action?: PermissionAction) => boolean;
  resetDemoData: (silent?: boolean) => void;
  createNewOrganization: (params: {
    ownerName: string;
    ownerEmail: string;
    orgName: string;
    timezone: string;
    inviteCount: number;
  }) => void;

  // HRMS
  addEmployee: (emp: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;
  addDepartment: (dept: Omit<Department, 'id'>) => void;
  updateDepartment: (id: string, patch: Partial<Department>) => void;
  addDesignation: (des: Omit<Designation, 'id'>) => void;
  addHoliday: (holiday: Omit<Holiday, 'id'>) => void;
  deleteHoliday: (id: string) => void;
  uploadDocument: (doc: Omit<EmployeeDocument, 'id'>) => void;
  verifyDocument: (id: string) => void;

  // Attendance & Shifts
  checkInToday: (employeeId: string, locationLabel?: string) => void;
  startBreakToday: (employeeId: string) => void;
  endBreakToday: (employeeId: string) => void;
  checkOutToday: (employeeId: string) => void;
  submitCorrection: (corr: Omit<AttendanceCorrection, 'id' | 'status' | 'submittedAt'>) => void;
  reviewCorrection: (id: string, decision: 'Approved' | 'Rejected', auditNote: string) => void;
  addShift: (shift: Omit<Shift, 'id'>) => void;

  // Leave
  applyLeave: (req: Omit<LeaveRequest, 'id' | 'status' | 'submittedAt'>) => void;
  reviewLeave: (
    id: string,
    decision: 'Approved' | 'Rejected' | 'Clarification Requested',
    note: string
  ) => void;

  // CRM
  addLead: (lead: Omit<Lead, 'id' | 'createdDate' | 'lastActivity'>) => void;
  updateLead: (id: string, patch: Partial<Lead>) => void;
  convertLead: (leadId: string) => void;
  addContact: (contact: Omit<Contact, 'id' | 'lastInteraction'>) => void;
  addCompany: (company: Omit<Company, 'id'>) => void;
  addDeal: (deal: Omit<Deal, 'id' | 'lastActivity'>) => void;
  moveDealStage: (dealId: string, stage: DealStage) => void;
  updateDeal: (dealId: string, patch: Partial<Deal>) => void;
  addActivity: (act: Omit<CRMActivity, 'id' | 'createdAt'>) => void;
  toggleActivityComplete: (actId: string) => void;
  addTask: (task: Omit<TaskItem, 'id'>) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;

  // Automation, Roles, Settings, Notifications
  toggleAutomation: (id: string) => void;
  addAutomation: (rule: Omit<AutomationRule, 'id' | 'runsCount'>) => void;
  togglePermission: (role: RoleKey, module: ModuleKey, action: PermissionAction) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateOrgSettings: (patch: Partial<OrganizationSettings>) => void;
  toggleIntegration: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const ROLE_DEFAULT_EMPLOYEE: Record<RoleKey, string> = {
  super_admin: 'emp-1',
  hr_admin: 'emp-11',
  hr_manager: 'emp-6',
  sales_manager: 'emp-4',
  sales_executive: 'emp-8',
  team_manager: 'emp-2',
  employee: 'emp-3',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_STATE, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_STATE;
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    state.themeMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : state.themeMode;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.setAttribute('data-theme', resolvedTheme);
  }, [resolvedTheme]);

  const setThemeMode = (mode: ThemeMode) => {
    setState((prev) => ({ ...prev, themeMode: mode }));
    pushToast({
      type: 'info',
      title: `Appearance set to ${mode === 'system' ? 'System' : mode === 'dark' ? 'Dark' : 'Light'}`,
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const pushToast = (toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const currentUser = useMemo(
    () => state.employees.find((e) => e.id === state.currentEmployeeId) ?? state.employees[0],
    [state.employees, state.currentEmployeeId]
  );

  const navigate = (page: NavSection, id: string | null = null) => {
    setState((prev) => ({
      ...prev,
      activePage: page,
      selectedId: id,
      mobilePreview: page === 'mobile-preview',
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setMobilePreview = (enabled: boolean) => {
    setState((prev) => ({ ...prev, mobilePreview: enabled }));
  };

  const switchRole = (role: RoleKey) => {
    const mappedId = ROLE_DEFAULT_EMPLOYEE[role] ?? 'emp-1';
    const matchedEmp = state.employees.find((e) => e.id === mappedId) ?? state.employees[0];
    const targetEmpId = matchedEmp?.id ?? mappedId;
    setState((prev) => ({
      ...prev,
      currentRole: role,
      currentEmployeeId: targetEmpId,
      activePage: 'dashboard',
      selectedId: null,
    }));
    pushToast({
      type: 'info',
      title: `Switched workspace view`,
      message: `Signed in as ${matchedEmp?.name ?? 'User'} (${role.replace('_', ' ').toUpperCase()})`,
    });
  };

  const hasPermission = (module: ModuleKey, action: PermissionAction = 'view') => {
    const perms = state.rolePermissions[state.currentRole]?.[module] ?? [];
    return perms.includes(action) || perms.includes('manage');
  };

  const resetDemoData = (silent = false) => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    if (!silent) {
      pushToast({ type: 'info', title: 'Demo data restored', message: 'Northstar Creative Studio workspace reset.' });
    }
  };

  const createNewOrganization: AppContextValue['createNewOrganization'] = ({
    ownerName,
    ownerEmail,
    orgName,
    timezone,
    inviteCount,
  }) => {
    const cleanName = ownerName.trim() || 'Workspace Owner';
    const cleanEmail = ownerEmail.trim() || 'admin@company.in';
    const cleanOrg = orgName.trim() || 'New Organization';
    const parts = cleanName.split(/\s+/).filter(Boolean);
    const initials =
      parts.length >= 2
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : cleanName.slice(0, 2).toUpperCase();

    const ownerEmployee: Employee = {
      id: 'emp-owner-1',
      empCode: 'EMP-001',
      name: cleanName,
      initials,
      avatarColor: '#4379EE',
      email: cleanEmail,
      workEmail: cleanEmail,
      phone: '',
      gender: 'Other',
      dob: '',
      address: '',
      departmentId: '',
      department: 'Executive',
      designation: 'Founder & Admin',
      managerId: null,
      managerName: '—',
      employmentType: 'Full-time',
      joiningDate: TODAY_ISO,
      workLocation: 'Head Office',
      status: 'Active',
      shiftId: '',
      shiftName: 'General Shift',
      probationMonths: 0,
      monthlySalaryINR: 0,
      role: 'super_admin',
      performanceRating: 0,
      goalsCompleted: 0,
      goalsTotal: 0,
      lastReviewDate: TODAY_ISO,
    };

    const freshState: AppState = {
      activePage: 'dashboard',
      selectedId: null,
      currentRole: 'super_admin',
      currentEmployeeId: ownerEmployee.id,
      mobilePreview: false,
      employees: [ownerEmployee],
      departments: INITIAL_DEPARTMENTS.map((d) => ({
        ...d,
        headId: ownerEmployee.id,
        headName: ownerEmployee.name,
      })),
      designations: INITIAL_DESIGNATIONS,
      documents: [],
      shifts: INITIAL_SHIFTS,
      holidays: INITIAL_HOLIDAYS,
      attendance: [],
      corrections: [],
      leaveBalances: [
        {
          employeeId: ownerEmployee.id,
          balances: {
            'Casual Leave': { total: 12, used: 0, pending: 0 },
            'Sick Leave': { total: 8, used: 0, pending: 0 },
            'Earned Leave': { total: 15, used: 0, pending: 0 },
            'Paid Leave': { total: 5, used: 0, pending: 0 },
            'Unpaid Leave': { total: 0, used: 0, pending: 0 },
          },
        },
      ],
      leaveRequests: [],
      leads: [],
      contacts: [],
      companies: [],
      deals: [],
      activities: [],
      tasks: [],
      automations: INITIAL_AUTOMATIONS.map((a) => ({ ...a, runsCount: 0, lastRun: undefined })),
      executions: [],
      rolePermissions: INITIAL_ROLE_PERMISSIONS,
      notifications: [
        {
          id: `notif-welcome-${Date.now()}`,
          category: 'System',
          title: `Welcome to ${cleanOrg}`,
          message:
            inviteCount > 0
              ? `Your fresh workspace is ready and ${inviteCount} team invitation(s) have been queued.`
              : 'Your fresh workspace is ready. Start adding employees, attendance rules, and CRM leads.',
          timestamp: 'Just now',
          read: false,
          targetPage: 'dashboard',
        },
      ],
      orgSettings: {
        ...INITIAL_ORG_SETTINGS,
        name: cleanOrg,
        tagline: 'Connected HRMS + CRM Workspace',
        address: '',
        gstin: '',
        timezone: timezone || INITIAL_ORG_SETTINGS.timezone,
        customFields: [],
        integrations: INITIAL_ORG_SETTINGS.integrations.map((i) => ({
          ...i,
          connected: false,
          lastSync: undefined,
        })),
      },
      themeMode: state.themeMode,
      isNewOrg: true,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(freshState));
    setState(freshState);
    pushToast({
      type: 'success',
      title: `${cleanOrg} created`,
      message: 'Fresh empty workspace initialized.',
    });
  };

  // HRMS Actions
  const addEmployee = (emp: Omit<Employee, 'id'>) => {
    const newEmp: Employee = { ...emp, id: `emp-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      employees: [newEmp, ...prev.employees],
      attendance: [
        ...prev.attendance,
        {
          id: `att-new-${Date.now()}`,
          employeeId: newEmp.id,
          employeeName: newEmp.name,
          department: newEmp.department,
          shiftName: newEmp.shiftName,
          date: TODAY_ISO,
          breakMinutes: 0,
          workingMinutes: 0,
          status: 'Not Checked In',
        },
      ],
    }));
    pushToast({ type: 'success', title: 'Employee onboarded', message: `${newEmp.name} added to ${newEmp.department}.` });
  };

  const updateEmployee = (id: string, patch: Partial<Employee>) => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
    pushToast({ type: 'success', title: 'Employee record updated' });
  };

  const addDepartment = (dept: Omit<Department, 'id'>) => {
    setState((prev) => ({
      ...prev,
      departments: [...prev.departments, { ...dept, id: `dept-${Date.now()}` }],
    }));
    pushToast({ type: 'success', title: 'Department created', message: dept.name });
  };

  const updateDepartment = (id: string, patch: Partial<Department>) => {
    setState((prev) => ({
      ...prev,
      departments: prev.departments.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
    pushToast({ type: 'success', title: 'Department updated' });
  };

  const addDesignation = (des: Omit<Designation, 'id'>) => {
    setState((prev) => ({
      ...prev,
      designations: [...prev.designations, { ...des, id: `des-${Date.now()}` }],
    }));
    pushToast({ type: 'success', title: 'Designation added', message: des.title });
  };

  const addHoliday = (holiday: Omit<Holiday, 'id'>) => {
    setState((prev) => ({
      ...prev,
      holidays: [...prev.holidays, { ...holiday, id: `hol-${Date.now()}` }].sort((a, b) =>
        a.date.localeCompare(b.date)
      ),
    }));
    pushToast({ type: 'success', title: 'Holiday added', message: holiday.name });
  };

  const deleteHoliday = (id: string) => {
    setState((prev) => ({
      ...prev,
      holidays: prev.holidays.filter((h) => h.id !== id),
    }));
    pushToast({ type: 'info', title: 'Holiday removed' });
  };

  const uploadDocument = (doc: Omit<EmployeeDocument, 'id'>) => {
    setState((prev) => ({
      ...prev,
      documents: [{ ...doc, id: `doc-${Date.now()}` }, ...prev.documents],
    }));
    pushToast({ type: 'success', title: 'Document uploaded', message: doc.name });
  };

  const verifyDocument = (id: string) => {
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) => (d.id === id ? { ...d, status: 'Verified' } : d)),
    }));
    pushToast({ type: 'success', title: 'Document verified' });
  };

  // Attendance Actions
  const nowHHMM = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const checkInToday = (employeeId: string, locationLabel?: string) => {
    const emp = state.employees.find((e) => e.id === employeeId);
    if (!emp) return;
    const time = nowHHMM();
    setState((prev) => {
      const existing = prev.attendance.find((a) => a.employeeId === employeeId && a.date === TODAY_ISO);
      const updatedRecord: AttendanceRecord = existing
        ? {
            ...existing,
            checkIn: time,
            status: 'Present',
            workingMinutes: existing.workingMinutes || 1,
            locationVerified: prev.orgSettings.locationVerificationEnabled ? true : existing.locationVerified,
            locationLabel: locationLabel ?? emp.workLocation,
          }
        : {
            id: `att-${Date.now()}`,
            employeeId,
            employeeName: emp.name,
            department: emp.department,
            shiftName: emp.shiftName,
            date: TODAY_ISO,
            checkIn: time,
            breakMinutes: 0,
            workingMinutes: 1,
            status: 'Present',
            locationVerified: prev.orgSettings.locationVerificationEnabled,
            locationLabel: locationLabel ?? emp.workLocation,
          };

      const nextAttendance = existing
        ? prev.attendance.map((a) => (a.id === existing.id ? updatedRecord : a))
        : [updatedRecord, ...prev.attendance];

      return { ...prev, attendance: nextAttendance };
    });
    pushToast({ type: 'success', title: 'Checked in successfully', message: `Recorded at ${time} IST` });
  };

  const startBreakToday = (employeeId: string) => {
    const time = nowHHMM();
    setState((prev) => ({
      ...prev,
      attendance: prev.attendance.map((a) =>
        a.employeeId === employeeId && a.date === TODAY_ISO
          ? { ...a, onBreak: true, breakStartedAt: time }
          : a
      ),
    }));
    pushToast({ type: 'info', title: 'Break started', message: `Break started at ${time}` });
  };

  const endBreakToday = (employeeId: string) => {
    setState((prev) => ({
      ...prev,
      attendance: prev.attendance.map((a) =>
        a.employeeId === employeeId && a.date === TODAY_ISO
          ? {
              ...a,
              onBreak: false,
              breakStartedAt: undefined,
              breakMinutes: a.breakMinutes + 15,
            }
          : a
      ),
    }));
    pushToast({ type: 'success', title: 'Break ended', message: 'Resumed working hours.' });
  };

  const checkOutToday = (employeeId: string) => {
    const time = nowHHMM();
    const toMins = (hhmm?: string) => {
      if (!hhmm || !hhmm.includes(':')) return 0;
      const [h, m] = hhmm.split(':').map(Number);
      return (h || 0) * 60 + (m || 0);
    };
    setState((prev) => ({
      ...prev,
      attendance: prev.attendance.map((a) => {
        if (a.employeeId !== employeeId || a.date !== TODAY_ISO) return a;
        const elapsed = Math.max(1, toMins(time) - toMins(a.checkIn) - a.breakMinutes);
        return {
          ...a,
          checkOut: time,
          onBreak: false,
          workingMinutes: a.checkIn ? elapsed : a.workingMinutes,
        };
      }),
    }));
    pushToast({ type: 'success', title: 'Checked out for the day', message: `Completed at ${time} IST` });
  };

  const submitCorrection = (corr: Omit<AttendanceCorrection, 'id' | 'status' | 'submittedAt'>) => {
    const newCorr: AttendanceCorrection = {
      ...corr,
      id: `corr-${Date.now()}`,
      status: 'Pending',
      submittedAt: TODAY_ISO,
    };
    setState((prev) => ({ ...prev, corrections: [newCorr, ...prev.corrections] }));
    pushToast({ type: 'success', title: 'Correction request submitted', message: 'Sent to HR for audit review.' });
  };

  const reviewCorrection = (id: string, decision: 'Approved' | 'Rejected', auditNote: string) => {
    setState((prev) => {
      const target = prev.corrections.find((c) => c.id === id);
      const nextCorrections = prev.corrections.map((c) =>
        c.id === id
          ? { ...c, status: decision, reviewedBy: currentUser.name, auditNote }
          : c
      );
      let nextAttendance = prev.attendance;
      if (decision === 'Approved' && target) {
        nextAttendance = prev.attendance.map((a) =>
          a.employeeId === target.employeeId && a.date === target.date
            ? {
                ...a,
                checkIn: target.requestedCheckIn,
                checkOut: target.requestedCheckOut,
                status: 'Present',
              }
            : a
        );
      }
      return { ...prev, corrections: nextCorrections, attendance: nextAttendance };
    });
    pushToast({
      type: decision === 'Approved' ? 'success' : 'warning',
      title: `Attendance correction ${decision.toLowerCase()}`,
      message: 'Audit log updated.',
    });
  };

  const addShift = (shift: Omit<Shift, 'id'>) => {
    setState((prev) => ({ ...prev, shifts: [...prev.shifts, { ...shift, id: `shift-${Date.now()}` }] }));
    pushToast({ type: 'success', title: 'Shift created', message: shift.name });
  };

  // Leave Actions
  const applyLeave = (req: Omit<LeaveRequest, 'id' | 'status' | 'submittedAt'>) => {
    const newReq: LeaveRequest = {
      ...req,
      id: `lv-${Date.now()}`,
      status: 'Pending',
      submittedAt: TODAY_ISO,
    };
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      category: 'Leave',
      title: 'New leave request submitted',
      message: `${req.employeeName} requested ${req.days} day(s) of ${req.leaveType}.`,
      timestamp: 'Just now',
      read: false,
      targetPage: 'leave-approvals',
    };
    setState((prev) => ({
      ...prev,
      leaveRequests: [newReq, ...prev.leaveRequests],
      notifications: [notif, ...prev.notifications],
    }));
    pushToast({ type: 'success', title: 'Leave request submitted', message: `${req.days} day(s) sent for approval.` });
  };

  const reviewLeave = (
    id: string,
    decision: 'Approved' | 'Rejected' | 'Clarification Requested',
    note: string
  ) => {
    setState((prev) => {
      const target = prev.leaveRequests.find((l) => l.id === id);
      const nextRequests = prev.leaveRequests.map((l) =>
        l.id === id
          ? { ...l, status: decision, reviewedBy: currentUser.name, reviewerNote: note }
          : l
      );
      let nextEmployees = prev.employees;
      if (decision === 'Approved' && target && target.startDate <= TODAY_ISO && target.endDate >= TODAY_ISO) {
        nextEmployees = prev.employees.map((e) =>
          e.id === target.employeeId ? { ...e, status: 'On Leave' } : e
        );
      }
      return { ...prev, leaveRequests: nextRequests, employees: nextEmployees };
    });
    pushToast({
      type: decision === 'Approved' ? 'success' : 'info',
      title: `Leave request ${decision.toLowerCase()}`,
    });
  };

  // CRM Actions
  const addLead = (lead: Omit<Lead, 'id' | 'createdDate' | 'lastActivity'>) => {
    const newLead: Lead = {
      ...lead,
      id: `lead-${Date.now()}`,
      createdDate: TODAY_ISO,
      lastActivity: TODAY_ISO,
    };
    setState((prev) => ({ ...prev, leads: [newLead, ...prev.leads] }));
    pushToast({ type: 'success', title: 'Lead created', message: `${lead.name} (${lead.company})` });
  };

  const updateLead = (id: string, patch: Partial<Lead>) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === id ? { ...l, ...patch, lastActivity: TODAY_ISO } : l)),
    }));
  };

  const convertLead = (leadId: string) => {
    const lead = state.leads.find((l) => l.id === leadId);
    if (!lead || lead.status === 'Converted') return;

    const existingCompany = state.companies.find(
      (c) => c.name.toLowerCase() === lead.company.toLowerCase()
    );
    const companyId = existingCompany?.id ?? `comp-${Date.now()}`;
    const newCompany: Company | null = existingCompany
      ? null
      : {
          id: companyId,
          name: lead.company,
          industry: 'Digital & Services',
          website: '',
          email: lead.email,
          phone: lead.phone,
          ownerId: lead.ownerId,
          ownerName: lead.ownerName,
          city: 'India',
          size: '10–50 employees',
          notes: lead.description,
        };

    const contactId = `cont-${Date.now()}`;
    const newContact: Contact = {
      id: contactId,
      name: lead.name,
      jobTitle: 'Decision Maker',
      companyId,
      companyName: lead.company,
      email: lead.email,
      phone: lead.phone,
      ownerId: lead.ownerId,
      ownerName: lead.ownerName,
      lastInteraction: TODAY_ISO,
      city: 'India',
    };

    const dealId = `deal-${Date.now()}`;
    const newDeal: Deal = {
      id: dealId,
      name: `${lead.company} — ${lead.interestedService || 'Engagement'}`,
      companyId,
      companyName: lead.company,
      contactIds: [contactId],
      valueINR: lead.estimatedValueINR || 350000,
      stage: 'Qualified',
      probability: 40,
      ownerId: lead.ownerId,
      ownerName: lead.ownerName,
      expectedCloseDate: '2027-01-15',
      priority: lead.priority,
      lastActivity: TODAY_ISO,
      description: lead.description,
    };

    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) =>
        l.id === leadId ? { ...l, status: 'Converted', lastActivity: TODAY_ISO } : l
      ),
      companies: newCompany ? [newCompany, ...prev.companies] : prev.companies,
      contacts: [newContact, ...prev.contacts],
      deals: [newDeal, ...prev.deals],
    }));

    triggerWinConfetti();
    pushToast({
      type: 'success',
      title: 'Lead converted to Deal',
      message: `Created Contact (${lead.name}) and Deal in Qualified stage.`,
    });
  };

  const addContact = (contact: Omit<Contact, 'id' | 'lastInteraction'>) => {
    setState((prev) => ({
      ...prev,
      contacts: [{ ...contact, id: `cont-${Date.now()}`, lastInteraction: TODAY_ISO }, ...prev.contacts],
    }));
    pushToast({ type: 'success', title: 'Contact added', message: contact.name });
  };

  const addCompany = (company: Omit<Company, 'id'>) => {
    setState((prev) => ({
      ...prev,
      companies: [{ ...company, id: `comp-${Date.now()}` }, ...prev.companies],
    }));
    pushToast({ type: 'success', title: 'Company added', message: company.name });
  };

  const addDeal = (deal: Omit<Deal, 'id' | 'lastActivity'>) => {
    setState((prev) => ({
      ...prev,
      deals: [{ ...deal, id: `deal-${Date.now()}`, lastActivity: TODAY_ISO }, ...prev.deals],
    }));
    pushToast({ type: 'success', title: 'Deal added to pipeline', message: deal.name });
  };

  const moveDealStage = (dealId: string, stage: DealStage) => {
    const probMap: Record<DealStage, number> = {
      New: 20,
      Qualified: 45,
      Proposal: 60,
      Negotiation: 80,
      Won: 100,
      Lost: 0,
    };
    const deal = state.deals.find((d) => d.id === dealId);
    if (!deal || deal.stage === stage) return;

    const activity: CRMActivity = {
      id: `act-${Date.now()}`,
      type: 'Note',
      title: `Deal moved from ${deal.stage} to ${stage}`,
      description: `Pipeline stage updated by ${currentUser.name}.`,
      relatedType: 'Deal',
      relatedId: dealId,
      relatedName: deal.name,
      companyName: deal.companyName,
      assignedEmployeeId: deal.ownerId,
      assignedEmployeeName: deal.ownerName,
      dueDate: TODAY_ISO,
      status: 'Completed',
      createdAt: TODAY_ISO,
    };

    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId
          ? { ...d, stage, probability: probMap[stage], lastActivity: TODAY_ISO }
          : d
      ),
      activities: [activity, ...prev.activities],
    }));
    if (stage === 'Won') triggerWinConfetti();
    pushToast({ type: 'success', title: `Deal moved to ${stage}`, message: deal.name });
  };

  const updateDeal = (dealId: string, patch: Partial<Deal>) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId ? { ...d, ...patch, lastActivity: TODAY_ISO } : d
      ),
    }));
    pushToast({ type: 'success', title: 'Deal updated' });
  };

  const addActivity = (act: Omit<CRMActivity, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      activities: [{ ...act, id: `act-${Date.now()}`, createdAt: TODAY_ISO }, ...prev.activities],
    }));
    pushToast({ type: 'success', title: `${act.type} logged`, message: act.title });
  };

  const toggleActivityComplete = (actId: string) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) =>
        a.id === actId
          ? { ...a, status: a.status === 'Completed' ? 'Upcoming' : 'Completed' }
          : a
      ),
    }));
  };

  const addTask = (task: Omit<TaskItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      tasks: [{ ...task, id: `task-${Date.now()}` }, ...prev.tasks],
    }));
    pushToast({ type: 'success', title: 'Task created', message: task.title });
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    }));
    pushToast({ type: 'success', title: `Task marked ${status}` });
  };

  const toggleAutomation = (id: string) => {
    setState((prev) => ({
      ...prev,
      automations: prev.automations.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    }));
  };

  const addAutomation = (rule: Omit<AutomationRule, 'id' | 'runsCount'>) => {
    setState((prev) => ({
      ...prev,
      automations: [{ ...rule, id: `auto-${Date.now()}`, runsCount: 0 }, ...prev.automations],
    }));
    pushToast({ type: 'success', title: 'Workflow automation saved', message: rule.name });
  };

  const togglePermission = (role: RoleKey, module: ModuleKey, action: PermissionAction) => {
    setState((prev) => {
      const current = prev.rolePermissions[role][module] ?? [];
      const next = current.includes(action)
        ? current.filter((a) => a !== action)
        : [...current, action];
      return {
        ...prev,
        rolePermissions: {
          ...prev.rolePermissions,
          [role]: {
            ...prev.rolePermissions[role],
            [module]: next,
          },
        },
      };
    });
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    pushToast({ type: 'info', title: 'All notifications marked as read' });
  };

  const updateOrgSettings = (patch: Partial<OrganizationSettings>) => {
    setState((prev) => ({
      ...prev,
      orgSettings: { ...prev.orgSettings, ...patch },
    }));
    pushToast({ type: 'success', title: 'Settings saved' });
  };

  const toggleIntegration = (id: string) => {
    setState((prev) => ({
      ...prev,
      orgSettings: {
        ...prev.orgSettings,
        integrations: prev.orgSettings.integrations.map((i) =>
          i.id === id
            ? { ...i, connected: !i.connected, lastSync: !i.connected ? 'Just now' : undefined }
            : i
        ),
      },
    }));
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        currentUser,
        resolvedTheme,
        setThemeMode,
        toasts,
        dismissToast,
        pushToast,
        navigate,
        setMobilePreview,
        switchRole,
        hasPermission,
        resetDemoData,
        createNewOrganization,
        addEmployee,
        updateEmployee,
        addDepartment,
        updateDepartment,
        addDesignation,
        addHoliday,
        deleteHoliday,
        uploadDocument,
        verifyDocument,
        checkInToday,
        startBreakToday,
        endBreakToday,
        checkOutToday,
        submitCorrection,
        reviewCorrection,
        addShift,
        applyLeave,
        reviewLeave,
        addLead,
        updateLead,
        convertLead,
        addContact,
        addCompany,
        addDeal,
        moveDealStage,
        updateDeal,
        addActivity,
        toggleActivityComplete,
        addTask,
        updateTaskStatus,
        toggleAutomation,
        addAutomation,
        togglePermission,
        markNotificationRead,
        markAllNotificationsRead,
        updateOrgSettings,
        toggleIntegration,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
