import React from 'react';
import { MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { PageTransition } from './components/ui/MotionPrimitives';
import { Button, Card } from './components/ui/Primitives';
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

class PageErrorBoundary extends React.Component<
  { activePage: string; onBack: () => void; children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { activePage: string; onBack: () => void; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  componentDidUpdate(prevProps: { activePage: string }) {
    if (prevProps.activePage !== this.props.activePage && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <Card className="max-w-lg mx-auto my-10 text-center space-y-3">
          <h2 className="text-[18px] font-bold text-[#202224]">Unable to display this view</h2>
          <p className="text-[13px] text-[#6B7280]">{this.state.message}</p>
          <Button
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              this.props.onBack();
            }}
          >
            Return to Dashboard
          </Button>
        </Card>
      );
    }
    return this.props.children;
  }
}

const PageRouter: React.FC = () => {
  const { activePage, navigate } = useApp();

  const renderPage = () => {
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

  return (
    <PageErrorBoundary activePage={activePage} onBack={() => navigate('dashboard')}>
      {renderPage()}
    </PageErrorBoundary>
  );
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
