import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { UNSTUCK_EASE, UNSTUCK_SPRING } from '../ui/MotionPrimitives';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  Calendar,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Clock,
  Contact2,
  FileText,
  FolderOpen,
  HelpCircle,
  Kanban,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Network,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  Plug,
  Plus,
  Search,
  Settings,
  Shield,
  Smartphone,
  Sparkles,
  Sun,
  Target,
  UserCheck,
  UserPlus,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ROLE_LABELS } from '../../data/seedData';
import { NavSection, RoleKey } from '../../types';
import { formatINR, getInitials } from '../../utils/formatters';
import { Avatar, Button, Drawer, Modal, StatusBadge } from '../ui/Primitives';
import { UnstuckLogo } from '../ui/UnstuckLogo';
import { OnboardingFlow } from '../../pages/OnboardingFlow';

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  roles?: RoleKey[];
}

interface NavGroupConfig {
  title: string;
  items: NavItemConfig[];
}

const BREADCRUMB_MAP: Record<NavSection, { group: string; title: string }> = {
  dashboard: { group: 'Overview', title: 'Dashboard' },
  employees: { group: 'People', title: 'Employees' },
  'employee-profile': { group: 'People', title: 'Employee Profile' },
  'add-employee': { group: 'People', title: 'Add Employee' },
  departments: { group: 'People', title: 'Departments' },
  designations: { group: 'People', title: 'Designations' },
  'org-chart': { group: 'People', title: 'Organization Chart' },
  performance: { group: 'People', title: 'Performance' },
  documents: { group: 'People', title: 'Documents' },
  holidays: { group: 'People', title: 'Holidays' },
  attendance: { group: 'People', title: 'Attendance' },
  'my-attendance': { group: 'People', title: 'My Check-In' },
  'attendance-history': { group: 'People', title: 'Attendance History' },
  'attendance-corrections': { group: 'People', title: 'Attendance Corrections' },
  'attendance-policies': { group: 'People', title: 'Attendance Policies' },
  shifts: { group: 'People', title: 'Shifts & Schedules' },
  leave: { group: 'People', title: 'Leave Management' },
  'apply-leave': { group: 'People', title: 'Apply for Leave' },
  'leave-approvals': { group: 'People', title: 'Leave Approvals' },
  'leave-calendar': { group: 'People', title: 'Leave Calendar' },
  'leave-settings': { group: 'People', title: 'Leave Settings' },
  'crm-overview': { group: 'CRM', title: 'CRM Overview' },
  leads: { group: 'CRM', title: 'Leads' },
  'lead-detail': { group: 'CRM', title: 'Lead Detail' },
  contacts: { group: 'CRM', title: 'Contacts' },
  'contact-detail': { group: 'CRM', title: 'Contact Detail' },
  companies: { group: 'CRM', title: 'Companies' },
  'company-detail': { group: 'CRM', title: 'Company Detail' },
  deals: { group: 'CRM', title: 'Deals & Pipeline' },
  'deal-detail': { group: 'CRM', title: 'Deal Detail' },
  activities: { group: 'CRM', title: 'Activities' },
  tasks: { group: 'CRM', title: 'Tasks' },
  'crm-calendar': { group: 'CRM', title: 'Calendar' },
  reports: { group: 'Insights', title: 'Reports & Analytics' },
  automation: { group: 'Automation', title: 'Workflow Automation' },
  'automation-builder': { group: 'Automation', title: 'Automation Builder' },
  roles: { group: 'Administration', title: 'Roles & Permissions' },
  users: { group: 'Administration', title: 'User Management' },
  notifications: { group: 'Administration', title: 'Notifications' },
  integrations: { group: 'Administration', title: 'Integrations' },
  settings: { group: 'Administration', title: 'Organization Settings' },
  'design-system': { group: 'Foundation', title: 'Design System & UI Kit' },
  'mobile-preview': { group: 'Mobile', title: 'Mobile Employee Workspace' },
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    navigate,
    currentUser,
    currentRole,
    switchRole,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    orgSettings,
    themeMode,
    resolvedTheme,
    setThemeMode,
    employees,
    leads,
    contacts,
    companies,
    deals,
    tasks,
    activities,
    leaveRequests,
    corrections,
    toasts,
    dismissToast,
    mobilePreview,
    setMobilePreview,
    pushToast,
    resetDemoData,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<string>('All');
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [loggedOut, setLoggedOut] = useState<boolean>(() => {
    try {
      return localStorage.getItem('unstuck_logged_out_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const updateLoggedOut = (val: boolean) => {
    setLoggedOut(val);
    try {
      if (val) localStorage.setItem('unstuck_logged_out_v1', 'true');
      else localStorage.removeItem('unstuck_logged_out_v1');
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    if (loggedOut) {
      setLoginEmail(currentUser.workEmail);
    }
  }, [loggedOut, currentUser.workEmail]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const pendingLeavesCount = leaveRequests.filter((l) => l.status === 'Pending').length;
  const pendingCorrectionsCount = corrections.filter((c) => c.status === 'Pending').length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navGroups: NavGroupConfig[] = useMemo(
    () => [
      {
        title: 'OVERVIEW',
        items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
      },
      {
        title: 'PEOPLE',
        items: [
          {
            id: 'employees',
            label: 'Employees',
            icon: Users,
            roles: ['super_admin', 'hr_admin', 'hr_manager', 'team_manager', 'sales_manager'],
          },
          {
            id: currentRole === 'employee' || currentRole === 'sales_executive' ? 'my-attendance' : 'attendance',
            label: 'Attendance',
            icon: UserCheck,
            badge:
              currentRole === 'super_admin' || currentRole === 'hr_admin' || currentRole === 'hr_manager'
                ? pendingCorrectionsCount
                : undefined,
          },
          {
            id: 'leave',
            label: 'Leave Management',
            icon: CalendarDays,
            badge:
              currentRole === 'super_admin' || currentRole === 'hr_admin' || currentRole === 'hr_manager'
                ? pendingLeavesCount
                : undefined,
          },
          { id: 'shifts', label: 'Shifts & Schedules', icon: Clock },
          {
            id: 'departments',
            label: 'Departments',
            icon: Network,
            roles: ['super_admin', 'hr_admin', 'hr_manager', 'team_manager'],
          },
          { id: 'performance', label: 'Performance', icon: Award },
          { id: 'documents', label: 'Documents', icon: FolderOpen },
          { id: 'holidays', label: 'Holidays', icon: Calendar },
        ],
      },
      {
        title: 'CRM',
        items: [
          {
            id: 'crm-overview',
            label: 'CRM Overview',
            icon: Target,
            roles: ['super_admin', 'sales_manager', 'sales_executive', 'team_manager'],
          },
          {
            id: 'leads',
            label: 'Leads',
            icon: Sparkles,
            roles: ['super_admin', 'sales_manager', 'sales_executive'],
          },
          {
            id: 'contacts',
            label: 'Contacts',
            icon: Contact2,
            roles: ['super_admin', 'sales_manager', 'sales_executive'],
          },
          {
            id: 'companies',
            label: 'Companies',
            icon: Building2,
            roles: ['super_admin', 'sales_manager', 'sales_executive'],
          },
          {
            id: 'deals',
            label: 'Deals & Pipeline',
            icon: Kanban,
            roles: ['super_admin', 'sales_manager', 'sales_executive', 'team_manager'],
          },
          {
            id: 'activities',
            label: 'Activities',
            icon: Activity,
            roles: ['super_admin', 'sales_manager', 'sales_executive', 'team_manager'],
          },
          { id: 'tasks', label: 'Tasks', icon: CheckSquare },
          { id: 'crm-calendar', label: 'Calendar', icon: CalendarDays },
        ],
      },
      {
        title: 'INSIGHTS',
        items: [
          {
            id: 'reports',
            label: 'Reports & Analytics',
            icon: BarChart3,
            roles: ['super_admin', 'hr_admin', 'hr_manager', 'sales_manager'],
          },
        ],
      },
      {
        title: 'AUTOMATION',
        items: [
          {
            id: 'automation',
            label: 'Workflow Automation',
            icon: Workflow,
            roles: ['super_admin', 'hr_admin', 'sales_manager'],
          },
        ],
      },
      {
        title: 'ADMINISTRATION',
        items: [
          {
            id: 'roles',
            label: 'Roles & Permissions',
            icon: Shield,
            roles: ['super_admin', 'hr_admin'],
          },
          { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount || undefined },
          {
            id: 'integrations',
            label: 'Integrations',
            icon: Plug,
            roles: ['super_admin', 'hr_admin'],
          },
          {
            id: 'settings',
            label: 'Organization Settings',
            icon: Settings,
            roles: ['super_admin', 'hr_admin'],
          },
          { id: 'design-system', label: 'Design System & UI Kit', icon: Palette },
        ],
      },
    ],
    [currentRole, pendingCorrectionsCount, pendingLeavesCount, unreadCount]
  );

  const isNavActive = (id: NavSection) => {
    if (activePage === id) return true;
    if (id === 'employees' && ['employee-profile', 'add-employee', 'org-chart'].includes(activePage)) return true;
    if (id === 'departments' && ['designations'].includes(activePage)) return true;
    if (
      (id === 'attendance' || id === 'my-attendance') &&
      ['attendance', 'my-attendance', 'attendance-history', 'attendance-corrections', 'attendance-policies'].includes(
        activePage
      )
    )
      return true;
    if (id === 'leave' && ['apply-leave', 'leave-approvals', 'leave-calendar', 'leave-settings'].includes(activePage))
      return true;
    if (id === 'leads' && activePage === 'lead-detail') return true;
    if (id === 'contacts' && activePage === 'contact-detail') return true;
    if (id === 'companies' && activePage === 'company-detail') return true;
    if (id === 'deals' && activePage === 'deal-detail') return true;
    if (id === 'automation' && activePage === 'automation-builder') return true;
    if (id === 'roles' && activePage === 'users') return true;
    return false;
  };

  // Global search results grouped by entity
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        employees: employees.slice(0, 3),
        leads: leads.slice(0, 2),
        contacts: contacts.slice(0, 2),
        companies: companies.slice(0, 2),
        deals: deals.slice(0, 3),
        tasks: tasks.slice(0, 2),
        activities: activities.slice(0, 2),
      };
    }
    return {
      employees: employees.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.designation.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q) ||
          e.empCode.toLowerCase().includes(q)
      ),
      leads: leads.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.company.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q)
      ),
      contacts: contacts.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.companyName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
      ),
      companies: companies.filter(
        (c) => c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q)
      ),
      deals: deals.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.companyName.toLowerCase().includes(q) ||
          d.stage.toLowerCase().includes(q)
      ),
      tasks: tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(q) || t.assignedEmployeeName.toLowerCase().includes(q)
      ),
      activities: activities.filter(
        (a) =>
          a.title.toLowerCase().includes(q) || a.relatedName.toLowerCase().includes(q)
      ),
    };
  }, [searchQuery, employees, leads, contacts, companies, deals, tasks, activities]);

  const breadcrumb = BREADCRUMB_MAP[activePage] ?? { group: 'Workspace', title: 'Dashboard' };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[var(--color-bg-sidebar)] border-r border-[var(--color-border)]">
      {/* Brand + Collapse */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--color-border)] shrink-0">
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="flex items-center cursor-pointer focus-ring rounded-[6px]"
        >
          <UnstuckLogo showWordmark={!collapsed} showSubtitle={!collapsed} size="sm" />
        </button>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:flex w-7 h-7 rounded-[6px] items-center justify-center text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#202224] cursor-pointer"
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      {/* Organization Switcher */}
      {!collapsed && (
        <div className="px-3 py-3 border-b border-[#E5E7EB] relative">
          <button
            type="button"
            onClick={() => setOrgMenuOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB] hover:border-[#D1D5DB] transition-colors cursor-pointer text-left"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-[6px] bg-[#EEF0FF] text-[#1157CB] flex items-center justify-center text-[11px] font-semibold shrink-0">
                {getInitials(orgSettings.name)}
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-semibold text-[#202224] truncate">{orgSettings.name}</div>
                <div className="text-[10.5px] text-[#6B7280] truncate">
                  {(() => {
                    const raw = (orgSettings.address || '').trim();
                    const parts = raw
                      .split(',')
                      .map((p) => p.replace(/\d+/g, '').trim())
                      .filter(Boolean);
                    const city = !raw
                      ? 'Head Office'
                      : parts.length >= 3
                      ? parts[parts.length - 2]
                      : parts[parts.length - 1] ?? raw;
                    const tz = orgSettings.timezone === 'Asia/Kolkata' ? 'IST' : orgSettings.timezone;
                    return `${city} · ${tz} · ${orgSettings.currency}`;
                  })()}
                </div>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
          </button>
          {orgMenuOpen && (
            <div className="absolute left-3 right-3 top-[58px] z-30 bg-white border border-[#E5E7EB] rounded-[8px] shadow-lg p-1.5 text-[12.5px]">
              <div className="px-2.5 py-1.5 rounded-[6px] bg-[#EEF4FF] text-[#4379EE] font-semibold flex items-center justify-between">
                <span>{orgSettings.name}</span>
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <button
                type="button"
                onClick={() => {
                  setOrgMenuOpen(false);
                  navigate('settings');
                }}
                className="w-full text-left px-2.5 py-1.5 mt-1 rounded-[6px] text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#202224] cursor-pointer"
              >
                Organization Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setOrgMenuOpen(false);
                  setOnboardingOpen(true);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-[6px] text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#202224] cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-[#4379EE]" />
                New Organization Setup
              </button>
            </div>
          )}
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5" aria-label="Main navigation">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.roles || item.roles.includes(currentRole)
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title}>
              {!collapsed && (
                <div className="px-2.5 mb-1.5 text-[10.5px] font-bold tracking-[0.06em] text-[#9CA3AF] uppercase">
                  {group.title}
                </div>
              )}
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = isNavActive(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        navigate(item.id);
                        setMobileMenuOpen(false);
                      }}
                      title={collapsed ? item.label : undefined}
                      className={`relative w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-[8px] text-[13px] transition-colors cursor-pointer ${
                        active
                          ? 'text-[var(--color-on-primary-soft)] font-semibold'
                          : 'text-[#6B7280] font-normal hover:bg-[var(--color-surface-secondary)] hover:text-[#202224]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="sidebar-active-pill"
                          transition={UNSTUCK_SPRING}
                          className="absolute inset-0 rounded-[8px] bg-[var(--color-primary-soft)] -z-0"
                        />
                      )}
                      <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-[17px] h-[17px] shrink-0 ${
                            active ? 'text-[var(--color-primary)]' : 'text-[#6B7280]'
                          }`}
                        />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </div>
                      {!collapsed && item.badge !== undefined && item.badge > 0 && (
                        <span
                          className={`relative z-10 px-1.5 py-0.2 rounded-full text-[10.5px] font-semibold ${
                            active
                              ? 'bg-[#2D60D3] text-white'
                              : 'bg-[#F8FAFC] border border-[#E5E7EB] text-[#4B5563]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom Role Switcher Pill */}
      {!collapsed && (
        <div className="p-3 border-t border-[#E5E7EB] bg-[#F8FAFC]">
          <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5">
            Active Role Experience
          </div>
          <div className="relative flex items-center">
            <select
              aria-label="Switch user role"
              value={currentRole}
              onChange={(e) => switchRole(e.target.value as RoleKey)}
              className="w-full h-8 pl-2.5 pr-8 appearance-none text-[12px] font-semibold bg-white border border-[#E5E7EB] rounded-[6px] text-[#202224] focus:outline-none focus:border-[#4379EE] cursor-pointer"
            >
              {(Object.keys(ROLE_LABELS) as RoleKey[]).map((rk) => (
                <option key={rk} value={rk}>
                  {ROLE_LABELS[rk]}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="w-3.5 h-3.5 text-[#6B7280] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 shrink-0"
            />
          </div>
        </div>
      )}
    </div>
  );

  if (onboardingOpen) {
    return (
      <OnboardingFlow
        onComplete={() => {
          setOnboardingOpen(false);
          updateLoggedOut(false);
        }}
        onExit={() => setOnboardingOpen(false)}
        onSignInInstead={() => {
          setOnboardingOpen(false);
          updateLoggedOut(true);
        }}
      />
    );
  }

  if (loggedOut) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-app)] text-[var(--color-text-primary)] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[14px] shadow-[var(--shadow-popover)] p-7 space-y-5">
          <div className="flex flex-col gap-1.5">
            <UnstuckLogo size="md" />
            <div className="text-[12px] font-semibold text-[var(--color-text-secondary)]">
              {orgSettings.name} · Workspace Sign In
            </div>
          </div>

          <div className="p-3.5 rounded-[10px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center gap-3">
            <Avatar name={currentUser.name} gender={currentUser.gender} initials={currentUser.initials} color={currentUser.avatarColor} size="md" />
            <div className="min-w-0">
              <div className="text-[13.5px] font-bold text-[var(--color-text-primary)] truncate">{currentUser.name}</div>
              <div className="text-[12px] text-[var(--color-text-secondary)] truncate">{currentUser.workEmail}</div>
            </div>
            <StatusBadge label={ROLE_LABELS[currentRole]} tone="info" showIcon={false} className="ml-auto shrink-0" />
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[12px] font-semibold text-[var(--color-text-secondary)] mb-1">Work Email</label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full h-9 px-3 text-[13px] bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[7px] border border-[var(--color-border-input)] focus:outline-none focus:border-[var(--color-brand-blue)]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--color-text-secondary)] mb-1">Password</label>
              <input
                type="password"
                defaultValue="••••••••••••"
                className="w-full h-9 px-3 text-[13px] bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[7px] border border-[var(--color-border-input)] focus:outline-none focus:border-[var(--color-brand-blue)]"
              />
            </div>
          </div>

          <Button
            className="w-full"
            onClick={() => {
              updateLoggedOut(false);
              pushToast({ type: 'success', title: `Signed in as ${currentUser.name}`, message: ROLE_LABELS[currentRole] });
            }}
          >
            Sign In to Workspace
          </Button>
          <p className="text-center text-[12.5px] text-[var(--color-text-secondary)]">
            New to UNSTUCK?{' '}
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="text-[var(--color-primary)] font-semibold hover:underline cursor-pointer"
            >
              Create an organization
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F5F6FA] text-[#202224]">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 sticky top-0 h-screen z-20 ${
          collapsed ? 'w-[72px]' : 'w-[240px]'
        }`}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#202224]/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-[260px] max-w-[85vw] h-full z-10">{SidebarContent}</div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="h-16 bg-[var(--color-bg-topbar)] border-b border-[var(--color-border)] px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-9 h-9 rounded-[8px] border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:bg-[#F8FAFC] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Breadcrumb */}
            <div className="hidden sm:flex items-center gap-1.5 text-[13px] text-[#6B7280] whitespace-nowrap">
              <span className="font-normal">{orgSettings.name}</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span className="font-semibold text-[#202224]">{breadcrumb.title}</span>
            </div>
          </div>

          {/* Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden md:flex items-center justify-between gap-3 flex-1 min-w-[180px] max-w-md h-9 px-3 rounded-[8px] bg-[var(--color-bg-input)] border border-[var(--color-border)] hover:border-[var(--color-border-strong)] text-[13px] text-[#6F737C] cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
              <span className="truncate">Search employees, leads, deals, tasks...</span>
            </span>
            <kbd className="font-mono-code px-1.5 py-0.5 text-[11px] font-medium bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] text-[#6B7280] shrink-0">
              ⌘K
            </kbd>
          </button>

          {/* Right Utilities */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Global search"
              className="md:hidden w-9 h-9 rounded-[7px] border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:bg-[#F8FAFC]"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Mobile Employee View Toggle */}
            <Button
              variant={mobilePreview ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => {
                const next = !mobilePreview;
                setMobilePreview(next);
                if (next) navigate('mobile-preview');
                else navigate('dashboard');
              }}
              iconLeft={<Smartphone className="w-3.5 h-3.5" />}
              className="hidden sm:inline-flex whitespace-nowrap"
            >
              {mobilePreview ? 'Exit Mobile View' : 'Mobile App'}
            </Button>

            {/* Quick Create */}
            <div className="relative">
              <Button
                variant="primary"
                size="sm"
                onClick={() => setQuickCreateOpen((o) => !o)}
                iconLeft={<Plus className="w-3.5 h-3.5" />}
                className="whitespace-nowrap"
              >
                <span className="hidden sm:inline">Quick Create</span>
              </Button>
              {quickCreateOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setQuickCreateOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[10px] shadow-xl z-40 py-1.5 text-[13px]">
                    <div className="px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                      Create New
                    </div>
                    {[
                      { label: 'Add Employee', icon: UserPlus, page: 'add-employee' as NavSection },
                      { label: 'Create Lead', icon: Sparkles, page: 'leads' as NavSection },
                      { label: 'Add Contact', icon: Contact2, page: 'contacts' as NavSection },
                      { label: 'Create Deal', icon: Briefcase, page: 'deals' as NavSection },
                      { label: 'Create Task', icon: CheckSquare, page: 'tasks' as NavSection },
                      { label: 'Schedule Meeting', icon: Calendar, page: 'crm-calendar' as NavSection },
                    ].map((action) => {
                      const AIcon = action.icon;
                      return (
                        <button
                          key={action.label}
                          type="button"
                          onClick={() => {
                            setQuickCreateOpen(false);
                            navigate(action.page);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-[#202224] hover:bg-[#F8FAFC] hover:text-[#4379EE] font-medium cursor-pointer"
                        >
                          <AIcon className="w-4 h-4 text-[#6B7280]" />
                          {action.label}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Notifications */}
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-[8px] border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#202224] cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C93B3B] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Theme Quick Indicator / Toggle */}
            <button
              type="button"
              onClick={() => setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark')}
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Theme: ${themeMode === 'system' ? `System (${resolvedTheme})` : themeMode} — click to toggle`}
              className="w-9 h-9 rounded-[8px] border border-[var(--color-border)] flex items-center justify-center text-[#6B7280] hover:bg-[var(--color-surface-hover)] hover:text-[#202224] cursor-pointer transition-colors"
            >
              {resolvedTheme === 'dark' ? (
                <Moon className="w-4 h-4 text-[#91B4FF]" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>

            {/* Help */}
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Help & Keyboard Shortcuts"
              className="hidden sm:flex w-9 h-9 rounded-[7px] border border-[#E5E7EB] items-center justify-center text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#202224] cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* User Profile Dropdown */}
            <div className="relative pl-1">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((o) => !o)}
                className="flex items-center gap-2.5 p-1 pr-2 rounded-[8px] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <Avatar name={currentUser.name} gender={currentUser.gender} initials={currentUser.initials} color={currentUser.avatarColor} size="sm" />
                <div className="hidden md:block text-left">
                  <div className="text-[12.5px] font-bold text-[#202224] leading-tight">
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] text-[#6B7280] leading-tight">
                    {ROLE_LABELS[currentRole]}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] hidden md:block" />
              </button>

              {profileMenuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setProfileMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-64 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[10px] shadow-xl z-40 py-2 text-[13px]">
                    <div className="px-3.5 py-2 border-b border-[#E5E7EB]">
                      <div className="font-bold text-[#202224]">{currentUser.name}</div>
                      <div className="text-[11.5px] text-[#6B7280]">{currentUser.workEmail}</div>
                      <div className="mt-1.5">
                        <StatusBadge label={ROLE_LABELS[currentRole]} tone="info" />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('employee-profile', currentUser.id);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-[#F8FAFC] flex items-center gap-2 text-[#202224] cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-[#6B7280]" />
                      My Employee Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('my-attendance');
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-[#F8FAFC] flex items-center gap-2 text-[#202224] cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4 text-[#6B7280]" />
                      My Check-In / Attendance
                    </button>
                    <div className="border-t border-[#E5E7EB] my-1" />
                    <div className="px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                      {ROLE_LABELS[currentRole]} Shortcuts
                    </div>
                    {(
                      (
                        {
                          super_admin: [
                            { label: 'Organization Settings', page: 'settings' as NavSection, icon: Settings },
                            { label: 'Roles & Permissions', page: 'roles' as NavSection, icon: Shield },
                            { label: 'Reports & Analytics', page: 'reports' as NavSection, icon: BarChart3 },
                          ],
                          hr_admin: [
                            { label: 'Employee Directory', page: 'employees' as NavSection, icon: Users },
                            { label: 'Leave Approvals', page: 'leave-approvals' as NavSection, icon: CalendarDays },
                            { label: 'Attendance Policies', page: 'attendance-policies' as NavSection, icon: Shield },
                          ],
                          hr_manager: [
                            { label: 'Leave Approvals', page: 'leave-approvals' as NavSection, icon: CalendarDays },
                            { label: 'Employee Directory', page: 'employees' as NavSection, icon: Users },
                            { label: 'Attendance Dashboard', page: 'attendance' as NavSection, icon: Clock },
                          ],
                          sales_manager: [
                            { label: 'Sales Pipeline', page: 'deals' as NavSection, icon: Kanban },
                            { label: 'Lead Directory', page: 'leads' as NavSection, icon: Sparkles },
                            { label: 'CRM Reports', page: 'reports' as NavSection, icon: BarChart3 },
                          ],
                          sales_executive: [
                            { label: 'My Leads', page: 'leads' as NavSection, icon: Sparkles },
                            { label: 'Deals & Pipeline', page: 'deals' as NavSection, icon: Kanban },
                            { label: 'Tasks & Follow-ups', page: 'tasks' as NavSection, icon: CheckSquare },
                          ],
                          team_manager: [
                            { label: 'Team Attendance', page: 'attendance' as NavSection, icon: Clock },
                            { label: 'Leave Approvals', page: 'leave-approvals' as NavSection, icon: CalendarDays },
                            { label: 'Team Tasks', page: 'tasks' as NavSection, icon: CheckSquare },
                          ],
                          employee: [
                            { label: 'Apply for Leave', page: 'apply-leave' as NavSection, icon: CalendarDays },
                            { label: 'My Tasks', page: 'tasks' as NavSection, icon: CheckSquare },
                            { label: 'Company Holidays', page: 'holidays' as NavSection, icon: Calendar },
                          ],
                        } satisfies Record<
                          RoleKey,
                          { label: string; page: NavSection; icon: React.ComponentType<{ className?: string }> }[]
                        >
                      )[currentRole]
                    ).map((shortcut) => {
                      const SIcon = shortcut.icon;
                      return (
                        <button
                          key={shortcut.label}
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            navigate(shortcut.page);
                          }}
                          className="w-full text-left px-3.5 py-2 hover:bg-[#F8FAFC] flex items-center gap-2 text-[#202224] cursor-pointer"
                        >
                          <SIcon className="w-4 h-4 text-[#6B7280]" />
                          {shortcut.label}
                        </button>
                      );
                    })}
                    <div className="border-t border-[#E5E7EB] my-1" />
                    <div className="px-3.5 py-1.5 flex items-center justify-between">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                        Appearance
                      </span>
                      <span className="text-[10.5px] font-semibold text-[#6B7280] flex items-center gap-1">
                        {resolvedTheme === 'dark' ? <Moon className="w-3 h-3 text-[#91B4FF]" /> : <Sun className="w-3 h-3" />}
                        {resolvedTheme === 'dark' ? 'Dark' : 'Light'}
                      </span>
                    </div>
                    <div className="px-2.5 pb-1.5 grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: 'light', label: 'Light', Icon: Sun },
                          { id: 'dark', label: 'Dark', Icon: Moon },
                          { id: 'system', label: 'System', Icon: Monitor },
                        ] as const
                      ).map(({ id, label, Icon }) => {
                        const active = themeMode === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setThemeMode(id)}
                            className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-[6px] text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[var(--color-primary-soft)] text-[var(--color-on-primary-soft)] border-[var(--color-primary-border)]'
                                : 'border-transparent text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#202224]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="border-t border-[#E5E7EB] mt-1 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          resetDemoData(true);
                          updateLoggedOut(true);
                          pushToast({ type: 'info', title: 'Logged out', message: 'Signed out. Ready to sign in to Northstar Creative Studio.' });
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-[#FEF2F2] text-[#DC5252] flex items-center gap-2 font-semibold cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">{children}</main>

        {/* Compact Mobile Bottom Nav when viewport < md */}
        <nav className="md:hidden sticky bottom-0 z-20 bg-white border-t border-[#E5E7EB] flex items-center justify-around h-14 px-2">
          {[
            { id: 'dashboard' as NavSection, label: 'Home', icon: LayoutDashboard },
            { id: 'my-attendance' as NavSection, label: 'Check-In', icon: UserCheck },
            { id: 'leave' as NavSection, label: 'Leave', icon: CalendarDays },
            { id: 'tasks' as NavSection, label: 'Tasks', icon: CheckSquare },
            { id: 'mobile-preview' as NavSection, label: 'Mobile', icon: Smartphone },
          ].map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 text-[10.5px] font-semibold ${
                  active ? 'text-[#4379EE]' : 'text-[#6B7280]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Global Search Modal */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Global Search"
        subtitle="Search across Employees, Leads, Contacts, Companies, Deals, Tasks & Activities"
        size="lg"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type a name, company, deal, or code (e.g., Vayu, Ananya, EMP-014)..."
              className="w-full h-10 pl-9 pr-4 text-[13.5px] bg-[#F8FAFC] border border-[#E5E7EB] rounded-[8px] focus:outline-none focus:border-[#4379EE] focus:bg-white"
            />
          </div>

          <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-1">
            {searchResults.employees.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1.5">
                  Employees ({searchResults.employees.length})
                </div>
                <div className="divide-y divide-[#F1F5F9] border border-[#E5E7EB] rounded-[8px]">
                  {searchResults.employees.map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('employee-profile', e.id);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-[#F8FAFC] text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar name={e.name} gender={e.gender} initials={e.initials} color={e.avatarColor} size="sm" />
                        <div>
                          <div className="text-[13px] font-semibold text-[#202224]">{e.name}</div>
                          <div className="text-[11.5px] text-[#6B7280]">
                            {e.empCode} · {e.designation} · {e.department}
                          </div>
                        </div>
                      </div>
                      <StatusBadge label={e.status} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.leads.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1.5">
                  Leads ({searchResults.leads.length})
                </div>
                <div className="divide-y divide-[#F1F5F9] border border-[#E5E7EB] rounded-[8px]">
                  {searchResults.leads.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('lead-detail', l.id);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-[#F8FAFC] text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar name={l.name} size="sm" />
                        <div>
                          <div className="text-[13px] font-semibold text-[#202224]">{l.name}</div>
                          <div className="text-[11.5px] text-[#6B7280]">
                            {l.company} · {formatINR(l.estimatedValueINR)}
                          </div>
                        </div>
                      </div>
                      <StatusBadge label={l.status} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.deals.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1.5">
                  Deals ({searchResults.deals.length})
                </div>
                <div className="divide-y divide-[#F1F5F9] border border-[#E5E7EB] rounded-[8px]">
                  {searchResults.deals.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('deal-detail', d.id);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-[#F8FAFC] text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar name={d.companyName} kind="company" size="sm" />
                        <div>
                          <div className="text-[13px] font-semibold text-[#202224]">{d.name}</div>
                          <div className="text-[11.5px] text-[#6B7280]">
                            {d.companyName} · {formatINR(d.valueINR)}
                          </div>
                        </div>
                      </div>
                      <StatusBadge label={d.stage} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.contacts.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1.5">
                  Contacts ({searchResults.contacts.length})
                </div>
                <div className="divide-y divide-[#F1F5F9] border border-[#E5E7EB] rounded-[8px]">
                  {searchResults.contacts.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('contact-detail', c.id);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-[#F8FAFC] text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar name={c.name} size="sm" />
                        <div>
                          <div className="text-[13px] font-semibold text-[#202224]">{c.name}</div>
                          <div className="text-[11.5px] text-[#6B7280]">
                            {c.jobTitle} · {c.companyName}
                          </div>
                        </div>
                      </div>
                      <Phone className="w-3.5 h-3.5 text-[#9CA3AF]" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.companies.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1.5">
                  Companies ({searchResults.companies.length})
                </div>
                <div className="divide-y divide-[#F1F5F9] border border-[#E5E7EB] rounded-[8px]">
                  {searchResults.companies.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('company-detail', c.id);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-[#F8FAFC] text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar name={c.name} kind="company" size="sm" />
                        <div>
                          <div className="text-[13px] font-semibold text-[#202224]">{c.name}</div>
                          <div className="text-[11.5px] text-[#6B7280]">
                            {c.industry} · {c.city}
                          </div>
                        </div>
                      </div>
                      <Building2 className="w-3.5 h-3.5 text-[#9CA3AF]" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.tasks.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1.5">
                  Tasks ({searchResults.tasks.length})
                </div>
                <div className="divide-y divide-[#F1F5F9] border border-[#E5E7EB] rounded-[8px]">
                  {searchResults.tasks.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('tasks');
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-[#F8FAFC] text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar name={t.assignedEmployeeName} size="sm" />
                        <div>
                          <div className="text-[13px] font-semibold text-[#202224]">{t.title}</div>
                          <div className="text-[11.5px] text-[#6B7280]">{t.assignedEmployeeName}</div>
                        </div>
                      </div>
                      <StatusBadge label={t.status} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.activities.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1.5">
                  Activities ({searchResults.activities.length})
                </div>
                <div className="divide-y divide-[#F1F5F9] border border-[#E5E7EB] rounded-[8px]">
                  {searchResults.activities.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('activities');
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-[#F8FAFC] text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar name={a.assignedEmployeeName} size="sm" />
                        <div>
                          <div className="text-[13px] font-semibold text-[#202224]">{a.title}</div>
                          <div className="text-[11.5px] text-[#6B7280]">
                            {a.type} · {a.relatedName}
                          </div>
                        </div>
                      </div>
                      <StatusBadge label={a.status} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Notification Drawer */}
      <Drawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notification Center"
        subtitle={`${unreadCount} unread notifications across HRMS & CRM`}
        footer={
          <div className="flex items-center justify-between w-full">
            <Button variant="tertiary" size="sm" onClick={markAllNotificationsRead}>
              Mark all as read
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setNotifOpen(false);
                navigate('notifications');
              }}
            >
              View All
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {['All', 'Leave', 'Attendance', 'CRM', 'HR', 'Tasks'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setNotifFilter(cat)}
                className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer ${
                  notifFilter === cat
                    ? 'bg-[#4379EE] text-white'
                    : 'bg-[#F8FAFC] text-[#6B7280] border border-[#E5E7EB]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {notifications
              .filter((n) => notifFilter === 'All' || n.category === notifFilter)
              .map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    markNotificationRead(n.id);
                    setNotifOpen(false);
                    navigate(n.targetPage);
                  }}
                  className={`p-3.5 rounded-[9px] border cursor-pointer transition-colors ${
                    n.read
                      ? 'bg-[var(--color-surface)] border-[var(--color-border)] hover:bg-[var(--color-surface-hover)]'
                      : 'bg-[var(--color-info-soft)] border-[var(--color-info-border)] hover:opacity-95'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge label={n.category} tone={n.read ? 'neutral' : 'info'} showIcon={false} />
                    <span className="text-[11px] text-[#6B7280]">{n.timestamp}</span>
                  </div>
                  <div className="text-[13px] font-bold text-[#202224] mt-1.5 flex items-center gap-1.5">
                    {!n.read && <span className="w-2 h-2 rounded-full bg-[#4379EE] shrink-0" />}
                    {n.title}
                  </div>
                  <p className="text-[12.5px] text-[#4B5563] mt-0.5">{n.message}</p>
                </div>
              ))}
          </div>
        </div>
      </Drawer>

      {/* Help Modal */}
      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="UNSTUCK Workspace Guide"
        subtitle="Connected HRMS, Attendance, Leave & CRM Operations"
      >
        <div className="space-y-3 text-[13px] text-[#4B5563]">
          <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
            <div className="font-bold text-[#202224] mb-1 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#4379EE]" />
              Explore Role Experiences
            </div>
            Use the role selector at the bottom-left of the sidebar or top-right profile menu to preview how{' '}
            <strong>Super Admin</strong>, <strong>HR Manager</strong>, <strong>Sales Manager</strong>,{' '}
            <strong>Sales Executive</strong>, and <strong>Employee</strong> views adapt automatically.
          </div>
          <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
            <div className="font-bold text-[#202224] mb-1 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#16A36A]" />
              Connected Operations
            </div>
            Employees marked <strong>On Leave</strong> are flagged automatically in CRM Tasks & Calendar so managers never assign client deliverables into scheduling conflicts.
          </div>
          <div className="flex items-center justify-between text-[12px] text-[#6B7280] pt-1">
            <span>Global Search shortcut:</span>
            <kbd className="px-2 py-0.5 bg-[#F8FAFC] border border-[#E5E7EB] rounded font-semibold">Ctrl / Cmd + K</kbd>
          </div>
        </div>
      </Modal>

      {/* Toast Stack */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 30, scale: 0.95 }}
              transition={{ duration: 0.2, ease: UNSTUCK_EASE }}
              className="pointer-events-auto bg-white border border-[#E5E7EB] rounded-[10px] shadow-xl p-3.5 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    t.type === 'success'
                      ? 'bg-[#16A36A]'
                      : t.type === 'error'
                      ? 'bg-[#DC5252]'
                      : t.type === 'warning'
                      ? 'bg-[#E9A23B]'
                      : 'bg-[#4379EE]'
                  }`}
                />
                <div>
                  <div className="text-[13px] font-bold text-[#202224]">{t.title}</div>
                  {t.message && <div className="text-[12px] text-[#6B7280] mt-0.5">{t.message}</div>}
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="text-[#9CA3AF] hover:text-[#202224] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
