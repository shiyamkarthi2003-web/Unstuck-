import React from 'react';
import { MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { PageTransition } from './components/ui/MotionPrimitives';
import { DesignSystemPage } from './pages/DesignSystemPage';
import { DashboardPage } from './pages/DashboardPage';
import {
  AddEmployeeWizardPage,
  DepartmentsPage,
  DocumentsPage,
  EmployeeDirectoryPage,
  EmployeeProfilePage,
  HolidaysPage,
  OrgChartPage,
  PerformancePage,
} from './pages/HrmsModule';
import { AttendanceModulePage } from './pages/AttendanceModule';
import { LeaveModulePage } from './pages/LeaveModule';
import {
  ActivitiesPage,
  CompaniesPage,
  CompanyDetailPage,
  ContactDetailPage,
  ContactsPage,
  CrmCalendarPage,
  CrmOverviewPage,
  DealDetailPage,
  DealsPipelinePage,
  LeadDetailPage,
  LeadsPage,
  TasksPage,
} from './pages/CrmModule';
import {
  AutomationPage,
  IntegrationsPage,
  NotificationsPage,
  OrganizationSettingsPage,
  ReportsPage,
  RolesPermissionsPage,
} from './pages/OperationsAdminModule';
import { MobileWorkspacePage } from './pages/MobileWorkspace';

const PageRouter: React.FC = () => {
  const { activePage } = useApp();

  switch (activePage) {
    case 'dashboard':
      return <DashboardPage />;
    case 'design-system':
      return <DesignSystemPage />;
    case 'mobile-preview':
      return <MobileWorkspacePage />;

    // HRMS
    case 'employees':
      return <EmployeeDirectoryPage />;
    case 'add-employee':
      return <AddEmployeeWizardPage />;
    case 'employee-profile':
      return <EmployeeProfilePage />;
    case 'departments':
    case 'designations':
      return <DepartmentsPage />;
    case 'org-chart':
      return <OrgChartPage />;
    case 'documents':
      return <DocumentsPage />;
    case 'performance':
      return <PerformancePage />;
    case 'holidays':
      return <HolidaysPage />;

    // Attendance & Shifts
    case 'attendance':
    case 'my-attendance':
    case 'attendance-history':
    case 'attendance-corrections':
    case 'attendance-policies':
    case 'shifts':
      return <AttendanceModulePage />;

    // Leave
    case 'leave':
    case 'apply-leave':
    case 'leave-approvals':
    case 'leave-calendar':
    case 'leave-settings':
      return <LeaveModulePage />;

    // CRM
    case 'crm-overview':
      return <CrmOverviewPage />;
    case 'leads':
      return <LeadsPage />;
    case 'lead-detail':
      return <LeadDetailPage />;
    case 'contacts':
      return <ContactsPage />;
    case 'contact-detail':
      return <ContactDetailPage />;
    case 'companies':
      return <CompaniesPage />;
    case 'company-detail':
      return <CompanyDetailPage />;
    case 'deals':
      return <DealsPipelinePage />;
    case 'deal-detail':
      return <DealDetailPage />;
    case 'activities':
      return <ActivitiesPage />;
    case 'tasks':
      return <TasksPage />;
    case 'crm-calendar':
      return <CrmCalendarPage />;

    // Operations, Insights & Admin
    case 'reports':
      return <ReportsPage />;
    case 'automation':
    case 'automation-builder':
      return <AutomationPage />;
    case 'roles':
    case 'users':
      return <RolesPermissionsPage />;
    case 'notifications':
      return <NotificationsPage />;
    case 'integrations':
      return <IntegrationsPage />;
    case 'settings':
      return <OrganizationSettingsPage />;

    default:
      return <DashboardPage />;
  }
};

const RoutedContent: React.FC = () => {
  const { activePage, selectedId } = useApp();
  return (
    <PageTransition pageKey={`${activePage}-${selectedId ?? 'root'}`}>
      <PageRouter />
    </PageTransition>
  );
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <AppShell>
          <RoutedContent />
        </AppShell>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
