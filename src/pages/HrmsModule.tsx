import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  FileText,
  FolderOpen,
  Grid,
  List,
  Lock,
  Mail,
  MapPin,
  Network,
  Phone,
  Plus,
  Search,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Employee, EmploymentStatus, EmploymentType } from '../types';
import { exportToCSV, formatDate, formatINR, formatMinutes, getInitials, TODAY_ISO } from '../utils/formatters';
import { SegmentedPillGroup } from '../components/ui/MotionPrimitives';
import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FormField,
  Input,
  Modal,
  PageHeader,
  Pagination,
  Select,
  StatusBadge,
  Tabs,
  Textarea,
} from '../components/ui/Primitives';

/* =========================================================
   1. EMPLOYEE DIRECTORY (TABLE + GRID VIEW)
   ========================================================= */
export const EmployeeDirectoryPage: React.FC = () => {
  const { employees, departments, navigate, updateEmployee, hasPermission, pushToast, isNewOrg, orgSettings } = useApp();
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [managerFilter, setManagerFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [importOpen, setImportOpen] = useState(false);
  const [deactivateTarget, setDeactivateTarget] = useState<Employee | null>(null);
  const [assignTarget, setAssignTarget] = useState<Employee | null>(null);
  const [newManagerId, setNewManagerId] = useState('');

  const canEdit = hasPermission('employees', 'edit');
  const canCreate = hasPermission('employees', 'create');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((e) => {
      if (
        q &&
        !e.name.toLowerCase().includes(q) &&
        !e.empCode.toLowerCase().includes(q) &&
        !e.workEmail.toLowerCase().includes(q) &&
        !e.designation.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (deptFilter !== 'All' && e.department !== deptFilter) return false;
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
      if (managerFilter !== 'All' && e.managerName !== managerFilter) return false;
      return true;
    });
  }, [employees, search, deptFilter, statusFilter, managerFilter]);

  const pageSize = 8;
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const managers = Array.from(new Set(employees.map((e) => e.managerName).filter((m) => m && m !== '—')));

  const handleExport = () => {
    exportToCSV(
      'northstar_employees.csv',
      ['Employee ID', 'Name', 'Email', 'Department', 'Designation', 'Manager', 'Joining Date', 'Status'],
      filtered.map((e) => [
        e.empCode,
        e.name,
        e.workEmail,
        e.department,
        e.designation,
        e.managerName,
        formatDate(e.joiningDate),
        e.status,
      ])
    );
    pushToast({ type: 'success', title: 'Exported CSV', message: `${filtered.length} employee rows downloaded.` });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Employees"
        subtitle={`Manage employee lifecycle, reporting lines, and department structure at ${orgSettings.name}`}
        badge={<StatusBadge label={`${isNewOrg ? employees.length : 128 + Math.max(0, employees.length - 14)} total`} tone="info" showIcon={false} />}
        actions={
          <>
            <Button variant="secondary" iconLeft={<Network className="w-4 h-4" />} onClick={() => navigate('org-chart')}>
              Org Chart
            </Button>
            <Button variant="secondary" iconLeft={<Upload className="w-4 h-4" />} onClick={() => setImportOpen(true)}>
              Import
            </Button>
            <Button variant="secondary" iconLeft={<Download className="w-4 h-4" />} onClick={handleExport}>
              Export
            </Button>
            {canCreate && (
              <Button iconLeft={<UserPlus className="w-4 h-4" />} onClick={() => navigate('add-employee')}>
                Add Employee
              </Button>
            )}
          </>
        }
      />

      {/* Filter Bar */}
      <Card padding="sm">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 flex-1">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search name, ID, role..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-8"
              />
            </div>
            <Select
              value={deptFilter}
              onChange={(e) => {
                setDeptFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">All Departments</option>
              {(departments.length > 0
                ? departments.map((d) => d.name)
                : Array.from(new Set(employees.map((e) => e.department).filter(Boolean)))
              ).map((dName) => (
                <option key={dName} value={dName}>{dName}</option>
              ))}
            </Select>
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Probation">Probation</option>
              <option value="Inactive">Inactive</option>
            </Select>
            <Select
              value={managerFilter}
              onChange={(e) => {
                setManagerFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">All Managers</option>
              {managers.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </Select>
          </div>

          <div className="self-end lg:self-auto">
            <SegmentedPillGroup
              ariaLabel="Employee view mode"
              value={viewMode}
              onChange={setViewMode}
              options={[
                { id: 'table', label: 'Table', icon: <List className="w-3.5 h-3.5" /> },
                { id: 'grid', label: 'Grid', icon: <Grid className="w-3.5 h-3.5" /> },
              ]}
            />
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-5 h-5" />}
          title="No employees match these filters"
          description={`Clear search or department filters to view the full ${orgSettings.name} roster.`}
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setDeptFilter('All');
                setStatusFilter('All');
                setManagerFilter('All');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : viewMode === 'table' ? (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase tracking-wider text-[#6B7280]">
                  <th className="py-3 px-4">Employee ID</th>
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Designation</th>
                  <th className="py-3 px-4">Manager</th>
                  <th className="py-3 px-4">Joining Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-[13px]">
                {paged.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-4 font-mono-code text-[12px] font-medium text-[#6B7280] tabular-nums">{emp.empCode}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => navigate('employee-profile', emp.id)}
                        className="flex items-center gap-2.5 text-left cursor-pointer group"
                      >
                        <Avatar name={emp.name} gender={emp.gender} initials={emp.initials} color={emp.avatarColor} size="sm" />
                        <div>
                          <div className="font-bold text-[#202224] group-hover:text-[#4379EE]">{emp.name}</div>
                          <div className="text-[11.5px] text-[#6B7280]">{emp.workEmail}</div>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-[#202224] font-medium">{emp.department}</td>
                    <td className="py-3 px-4 text-[#4B5563]">{emp.designation}</td>
                    <td className="py-3 px-4 text-[#4B5563]">{emp.managerName}</td>
                    <td className="py-3 px-4 text-[#4B5563] whitespace-nowrap">{formatDate(emp.joiningDate)}</td>
                    <td className="py-3 px-4"><StatusBadge label={emp.status} /></td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="tertiary"
                          size="sm"
                          onClick={() => navigate('employee-profile', emp.id)}
                        >
                          Profile
                        </Button>
                        {canEdit && (
                          <Button
                            variant="icon"
                            size="sm"
                            title="Assign Manager"
                            onClick={() => {
                              setAssignTarget(emp);
                              setNewManagerId(emp.managerId ?? 'emp-1');
                            }}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                        {canEdit && emp.status !== 'Inactive' && (
                          <Button
                            variant="icon"
                            size="sm"
                            title="Deactivate Employee"
                            onClick={() => setDeactivateTarget(emp)}
                          >
                            <Lock className="w-3.5 h-3.5 text-[#DC5252]" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalItems={filtered.length} pageSize={pageSize} onPageChange={setPage} />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((emp) => (
            <Card key={emp.id} className="flex flex-col justify-between gap-4 hover:border-[#4379EE]/40">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Avatar name={emp.name} gender={emp.gender} initials={emp.initials} color={emp.avatarColor} size="lg" />
                  <StatusBadge label={emp.status} />
                </div>
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => navigate('employee-profile', emp.id)}
                    className="text-[15px] font-bold text-[#202224] hover:text-[#4379EE] text-left cursor-pointer"
                  >
                    {emp.name}
                  </button>
                  <div className="text-[12.5px] text-[#6B7280]">{emp.designation}</div>
                  <div className="text-[11.5px] font-semibold text-[#4379EE] mt-0.5">{emp.department} · {emp.empCode}</div>
                </div>
                <div className="mt-3 pt-3 border-t border-[#F1F5F9] space-y-1.5 text-[12px] text-[#4B5563]">
                  <div className="flex items-center gap-2 truncate"><Mail className="w-3.5 h-3.5 text-[#9CA3AF]" /> {emp.workEmail}</div>
                  <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-[#9CA3AF]" /> {emp.phone}</div>
                  <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-[#9CA3AF]" /> {emp.workLocation}</div>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={() => navigate('employee-profile', emp.id)}>
                View Full Profile
              </Button>
            </Card>
          ))}
        </div>
      )}

      {/* Assign Manager Modal */}
      <Modal
        open={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title={`Assign Manager — ${assignTarget?.name ?? ''}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignTarget(null)}>Cancel</Button>
            <Button
              onClick={() => {
                if (assignTarget) {
                  const mgr = employees.find((e) => e.id === newManagerId);
                  updateEmployee(assignTarget.id, {
                    managerId: mgr?.id ?? null,
                    managerName: mgr?.name ?? '—',
                  });
                  setAssignTarget(null);
                }
              }}
            >
              Save Manager
            </Button>
          </>
        }
      >
        <FormField label="Select Reporting Manager">
          <Select value={newManagerId} onChange={(e) => setNewManagerId(e.target.value)}>
            {employees
              .filter((e) => e.id !== assignTarget?.id)
              .map((e) => (
                <option key={e.id} value={e.id}>{e.name} ({e.designation})</option>
              ))}
          </Select>
        </FormField>
      </Modal>

      {/* Deactivate Confirmation */}
      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={() => {
          if (deactivateTarget) {
            updateEmployee(deactivateTarget.id, { status: 'Inactive' });
          }
        }}
        title="Deactivate Employee Record"
        message={`Are you sure you want to mark ${deactivateTarget?.name} as Inactive? Their historical attendance and CRM records will be preserved.`}
        confirmLabel="Deactivate Employee"
        destructive
      />

      {/* Import Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Employees from CSV"
        subtitle={`Upload a CSV matching the ${orgSettings.name} roster template`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setImportOpen(false)}>Close</Button>
            <Button
              onClick={() => {
                setImportOpen(false);
                pushToast({ type: 'info', title: 'CSV validated', message: 'Ready to map 0 new rows.' });
              }}
            >
              Validate File
            </Button>
          </>
        }
      >
        <div className="border-2 border-dashed border-[#D1D5DB] rounded-[10px] p-8 text-center bg-[#F8FAFC]">
          <Upload className="w-8 h-8 text-[#4379EE] mx-auto mb-2" />
          <div className="text-[13.5px] font-bold text-[#202224]">Drop CSV file here or browse</div>
          <p className="text-[12px] text-[#6B7280] mt-1">Supports UTF-8 CSV up to 10 MB with Employee Code & Work Email.</p>
        </div>
      </Modal>
    </div>
  );
};

/* =========================================================
   2. ADD EMPLOYEE 5-STEP WIZARD
   ========================================================= */
export const AddEmployeeWizardPage: React.FC = () => {
  const { employees, departments, shifts, addEmployee, navigate, hasPermission } = useApp();
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: '',
    gender: 'Female' as 'Male' | 'Female' | 'Other',
    dob: '1996-05-15',
    phone: '+91 ',
    email: '',
    address: '',
    empCode: `EMP-0${employees.length + 80}`,
    departmentId: departments[0]?.id ?? 'Design',
    designation: 'UI/UX Designer',
    managerId: employees[0]?.id ?? '',
    employmentType: 'Full-time' as EmploymentType,
    joiningDate: TODAY_ISO,
    workLocation: 'Bengaluru HQ',
    status: 'Active' as EmploymentStatus,
    workEmail: '',
    shiftId: shifts[0]?.id ?? 'General Studio Shift',
    probationMonths: 3,
    monthlySalaryINR: 85000,
    resumeUploaded: true,
    idUploaded: true,
    contractUploaded: false,
  });

  const canViewSalary = hasPermission('salary', 'view');

  const steps = [
    { num: 1, title: 'Personal Info' },
    { num: 2, title: 'Employment' },
    { num: 3, title: 'Work & Pay' },
    { num: 4, title: 'Documents' },
    { num: 5, title: 'Review & Create' },
  ];

  const validateStep = (s: number) => {
    const errs: Record<string, string> = {};
    if (s === 1) {
      if (!form.name.trim()) errs.name = 'Full name is required.';
      if (!form.email.includes('@')) errs.email = 'Valid personal email is required.';
      if (form.phone.trim().length < 8) errs.phone = 'Valid phone number is required.';
    }
    if (s === 2) {
      if (!form.empCode.trim()) errs.empCode = 'Employee ID is required.';
      if (!form.designation.trim()) errs.designation = 'Designation is required.';
    }
    if (s === 3) {
      if (!form.workEmail.includes('@')) errs.workEmail = 'Work email is required.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(5, s + 1));
    }
  };

  const handleCreate = () => {
    const dept = departments.find((d) => d.id === form.departmentId);
    const mgr = employees.find((e) => e.id === form.managerId);
    const shift = shifts.find((s) => s.id === form.shiftId);
    const colors = ['#4379EE', '#7C3AED', '#0D9488', '#D97706', '#16A36A'];

    addEmployee({
      empCode: form.empCode,
      name: form.name.trim(),
      email: form.email.trim(),
      workEmail: form.workEmail.trim(),
      phone: form.phone.trim(),
      gender: form.gender,
      dob: form.dob,
      address: form.address || 'Bengaluru, Karnataka',
      avatarColor: colors[employees.length % colors.length],
      initials: getInitials(form.name),
      departmentId: form.departmentId,
      department: dept?.name ?? (departments.length === 0 ? form.departmentId : 'Design'),
      designation: form.designation,
      managerId: mgr?.id ?? null,
      managerName: mgr?.name ?? '—',
      joiningDate: form.joiningDate,
      status: form.status,
      employmentType: form.employmentType,
      workLocation: form.workLocation,
      shiftId: form.shiftId,
      shiftName: shift?.name ?? 'General Studio Shift',
      probationMonths: form.probationMonths,
      monthlySalaryINR: form.monthlySalaryINR,
      role: 'employee',
      performanceRating: 4.0,
      lastReviewDate: form.joiningDate,
      goalsCompleted: 0,
      goalsTotal: 4,
    });
    navigate('employees');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Onboard New Employee"
        subtitle="Complete the 5-step onboarding wizard to provision profile, shift, and HR records"
        actions={
          <Button variant="secondary" onClick={() => navigate('employees')}>
            Cancel
          </Button>
        }
      />

      {/* Stepper */}
      <Card padding="sm">
        <div className="grid grid-cols-5 gap-2">
          {steps.map((st) => {
            const done = step > st.num;
            const current = step === st.num;
            return (
              <button
                key={st.num}
                type="button"
                onClick={() => st.num < step && setStep(st.num)}
                className={`flex items-center gap-2 p-2 rounded-[8px] text-left transition-colors ${
                  current ? 'bg-[#EEF4FF] text-[#4379EE]' : done ? 'text-[#16A36A]' : 'text-[#6B7280]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-[11.5px] font-bold flex items-center justify-center shrink-0 ${
                    current
                      ? 'bg-[#4379EE] text-white'
                      : done
                      ? 'bg-[#16A36A] text-white'
                      : 'bg-[#F1F5F9] text-[#6B7280]'
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : st.num}
                </span>
                <span className="text-[12px] font-bold hidden sm:inline truncate">{st.title}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="space-y-5">
        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Full Name" required error={errors.name}>
              <Input
                hasError={Boolean(errors.name)}
                placeholder="e.g., Aarohi Kulkarni"
                value={form.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((f) => ({
                    ...f,
                    name: val,
                    workEmail: val
                      ? `${val.toLowerCase().replace(/[^a-z]+/g, '.')}@northstarstudio.in`
                      : f.workEmail,
                  }));
                }}
              />
            </FormField>
            <FormField label="Personal Email" required error={errors.email}>
              <Input
                hasError={Boolean(errors.email)}
                placeholder="aarohi@gmail.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </FormField>
            <FormField label="Phone Number" required error={errors.phone}>
              <Input
                hasError={Boolean(errors.phone)}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </FormField>
            <FormField label="Gender">
              <Select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as 'Male' | 'Female' | 'Other' })}>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </Select>
            </FormField>
            <FormField label="Date of Birth">
              <Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
            </FormField>
            <FormField label="Current Residential Address" className="sm:col-span-2">
              <Textarea rows={2} placeholder="Indiranagar, Bengaluru 560038" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </FormField>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Employee ID" required error={errors.empCode}>
              <Input value={form.empCode} onChange={(e) => setForm({ ...form, empCode: e.target.value })} />
            </FormField>
            <FormField label="Department" required>
              <Select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                {departments.length > 0
                  ? departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))
                  : ['Executive', 'Design', 'Development', 'Marketing', 'Sales', 'Human Resources', 'Finance', 'Operations'].map(
                      (name) => (
                        <option key={name} value={name}>{name}</option>
                      )
                    )}
              </Select>
            </FormField>
            <FormField label="Designation" required error={errors.designation}>
              <Input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
            </FormField>
            <FormField label="Reporting Manager">
              <Select value={form.managerId} onChange={(e) => setForm({ ...form, managerId: e.target.value })}>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name} — {e.designation}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Employment Type">
              <Select value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value as EmploymentType })}>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Intern">Intern</option>
              </Select>
            </FormField>
            <FormField label="Joining Date">
              <Input type="date" value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} />
            </FormField>
            <FormField label="Work Location">
              <Select value={form.workLocation} onChange={(e) => setForm({ ...form, workLocation: e.target.value })}>
                <option value="Bengaluru HQ">Bengaluru HQ</option>
                <option value="Mumbai Studio">Mumbai Studio</option>
                <option value="Remote (India)">Remote (India)</option>
              </Select>
            </FormField>
            <FormField label="Initial Status">
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as EmploymentStatus })}>
                <option value="Active">Active</option>
                <option value="Probation">Probation</option>
              </Select>
            </FormField>
          </div>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Work Email" required error={errors.workEmail}>
              <Input value={form.workEmail} onChange={(e) => setForm({ ...form, workEmail: e.target.value })} />
            </FormField>
            <FormField label="Assigned Shift">
              <Select value={form.shiftId} onChange={(e) => setForm({ ...form, shiftId: e.target.value })}>
                {shifts.length > 0 ? (
                  shifts.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.startTime}–{s.endTime})</option>
                  ))
                ) : (
                  <option value="General Studio Shift">General Studio Shift (09:30–18:30)</option>
                )}
              </Select>
            </FormField>
            <FormField label="Probation Period (Months)">
              <Input type="number" min={0} max={12} value={form.probationMonths} onChange={(e) => setForm({ ...form, probationMonths: Number(e.target.value) })} />
            </FormField>
            <FormField label="Monthly CTC (INR)" hint={canViewSalary ? 'Restricted to Super Admin & HR roles' : 'Permission restricted'}>
              {canViewSalary ? (
                <Input
                  type="number"
                  value={form.monthlySalaryINR}
                  onChange={(e) => setForm({ ...form, monthlySalaryINR: Number(e.target.value) })}
                />
              ) : (
                <div className="h-9 px-3 rounded-[7px] border border-[#E5E7EB] bg-[#F8FAFC] flex items-center gap-2 text-[12.5px] text-[#6B7280]">
                  <Lock className="w-3.5 h-3.5" /> Restricted by Role Permissions
                </div>
              )}
            </FormField>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3">
            <p className="text-[13px] text-[#6B7280]">Attach onboarding documents or request employee upload after activation.</p>
            {[
              { key: 'resumeUploaded', label: 'Resume / Portfolio PDF' },
              { key: 'idUploaded', label: 'Government Identity (PAN / Aadhaar)' },
              { key: 'contractUploaded', label: 'Signed Employment Agreement' },
            ].map((doc) => {
              const k = doc.key as 'resumeUploaded' | 'idUploaded' | 'contractUploaded';
              return (
                <div key={doc.key} className="flex items-center justify-between p-3.5 rounded-[8px] border border-[#E5E7EB]">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-[#4379EE]" />
                    <span className="text-[13px] font-semibold text-[#202224]">{doc.label}</span>
                  </div>
                  <Button
                    variant={form[k] ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => setForm((f) => ({ ...f, [k]: !f[k] }))}
                  >
                    {form[k] ? 'Attached ✓' : 'Attach File'}
                  </Button>
                </div>
              );
            })}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <div className="p-4 rounded-[9px] bg-[#EEF4FF]/60 border border-[#BFDBFE] flex items-center gap-3">
              <Avatar name={form.name || 'New Employee'} gender={form.gender} initials={getInitials(form.name || 'NE')} color="#4379EE" size="lg" />
              <div>
                <div className="text-[16px] font-bold text-[#202224]">{form.name || 'New Employee'}</div>
                <div className="text-[13px] text-[#4B5563]">
                  {form.designation} · {departments.find((d) => d.id === form.departmentId)?.name} · {form.empCode}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              <div className="p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                <span className="text-[#6B7280]">Work Email:</span> <strong>{form.workEmail}</strong>
              </div>
              <div className="p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                <span className="text-[#6B7280]">Joining Date:</span> <strong>{formatDate(form.joiningDate)}</strong>
              </div>
              <div className="p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                <span className="text-[#6B7280]">Location:</span> <strong>{form.workLocation}</strong>
              </div>
              <div className="p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                <span className="text-[#6B7280]">Monthly Compensation:</span>{' '}
                <strong>{canViewSalary ? formatINR(form.monthlySalaryINR) : 'Restricted'}</strong>
              </div>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-between">
          <Button variant="secondary" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))}>
            Previous
          </Button>
          {step < 5 ? (
            <Button onClick={handleNext}>Continue</Button>
          ) : (
            <Button iconLeft={<CheckCircle2 className="w-4 h-4" />} onClick={handleCreate}>
              Create Employee
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};

/* =========================================================
   3. EMPLOYEE PROFILE
   ========================================================= */
export const EmployeeProfilePage: React.FC = () => {
  const {
    selectedId,
    employees,
    attendance,
    leaveRequests,
    leaveBalances,
    documents,
    hasPermission,
    updateEmployee,
    navigate,
  } = useApp();

  const employee = employees.find((e) => e.id === selectedId) ?? employees[0];
  const [tab, setTab] = useState('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [editPhone, setEditPhone] = useState(employee.phone);
  const [editLocation, setEditLocation] = useState(employee.workLocation);

  const canViewSalary = hasPermission('salary', 'view');
  const empAtt = attendance.filter((a) => a.employeeId === employee.id);
  const empLeaves = leaveRequests.filter((l) => l.employeeId === employee.id);
  const empDocs = documents.filter((d) => d.employeeId === employee.id);
  const empBalance = leaveBalances.find((b) => b.employeeId === employee.id) ?? leaveBalances[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="tertiary" size="sm" onClick={() => navigate('employees')}>
          ← Back to Employees
        </Button>
      </div>

      {/* Profile Header */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={employee.name} gender={employee.gender} initials={employee.initials} color={employee.avatarColor} size="xl" />
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-[22px] font-bold text-[#202224]">{employee.name}</h1>
                <StatusBadge label={employee.status} />
                <span className="text-[12px] font-bold text-[#6B7280] bg-[#F8FAFC] border border-[#E5E7EB] px-2 py-0.5 rounded">
                  {employee.empCode}
                </span>
              </div>
              <p className="text-[13.5px] text-[#4B5563] mt-0.5">
                {employee.designation} · <strong>{employee.department}</strong> · {employee.workLocation}
              </p>
              <div className="flex flex-wrap gap-4 mt-2 text-[12px] text-[#6B7280]">
                <span className="inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {employee.workEmail}</span>
                <span className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {employee.phone}</span>
                <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Joined {formatDate(employee.joiningDate)}</span>
              </div>
            </div>
          </div>
          {hasPermission('employees', 'edit') && (
            <Button
              variant="secondary"
              iconLeft={<Edit3 className="w-4 h-4" />}
              onClick={() => {
                setEditPhone(employee.phone);
                setEditLocation(employee.workLocation);
                setEditOpen(true);
              }}
            >
              Edit Profile
            </Button>
          )}
        </div>
      </Card>

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'attendance', label: 'Attendance', count: empAtt.length },
          { id: 'leave', label: 'Leave', count: empLeaves.length },
          { id: 'documents', label: 'Documents', count: empDocs.length },
          { id: 'performance', label: 'Performance' },
          { id: 'activity', label: 'Activity' },
        ]}
      />

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="space-y-3">
            <h3 className="text-[15px] font-bold text-[#202224]">Personal & Contact Information</h3>
            <div className="grid grid-cols-2 gap-3 text-[13px]">
              <div><span className="text-[#6B7280] block text-[11.5px]">Personal Email</span><strong>{employee.email}</strong></div>
              <div><span className="text-[#6B7280] block text-[11.5px]">Phone</span><strong>{employee.phone}</strong></div>
              <div><span className="text-[#6B7280] block text-[11.5px]">Gender</span><strong>{employee.gender}</strong></div>
              <div><span className="text-[#6B7280] block text-[11.5px]">Date of Birth</span><strong>{formatDate(employee.dob)}</strong></div>
              <div className="col-span-2"><span className="text-[#6B7280] block text-[11.5px]">Address</span><strong>{employee.address}</strong></div>
            </div>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-[15px] font-bold text-[#202224]">Employment & Compensation</h3>
            <div className="grid grid-cols-2 gap-3 text-[13px]">
              <div><span className="text-[#6B7280] block text-[11.5px]">Reporting Manager</span><strong>{employee.managerName}</strong></div>
              <div><span className="text-[#6B7280] block text-[11.5px]">Employment Type</span><strong>{employee.employmentType}</strong></div>
              <div><span className="text-[#6B7280] block text-[11.5px]">Assigned Shift</span><strong>{employee.shiftName}</strong></div>
              <div><span className="text-[#6B7280] block text-[11.5px]">Joining Date</span><strong>{formatDate(employee.joiningDate)}</strong></div>
              <div className="col-span-2 pt-2 border-t border-[#F1F5F9]">
                <span className="text-[#6B7280] block text-[11.5px]">Monthly Compensation (Restricted)</span>
                {canViewSalary ? (
                  <strong className="text-[16px] text-[#202224]">{formatINR(employee.monthlySalaryINR)} / month</strong>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#6B7280] mt-0.5">
                    <Lock className="w-3.5 h-3.5" /> Visible only to Super Admin & HR Admin/Manager
                  </span>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'attendance' && (
        <Card padding="none">
          <div className="p-4 border-b border-[#E5E7EB] flex flex-wrap gap-6 text-[13px]">
            <div>Present Days: <strong>{empAtt.filter((a) => a.status === 'Present').length}</strong></div>
            <div>Late Arrivals: <strong>{empAtt.filter((a) => a.status === 'Late').length}</strong></div>
            <div>Total Hours: <strong>{formatMinutes(empAtt.reduce((s, a) => s + a.workingMinutes, 0))}</strong></div>
          </div>
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Check-In</th>
                <th className="py-3 px-4">Check-Out</th>
                <th className="py-3 px-4">Working Hours</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {empAtt.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 px-4 font-medium">{formatDate(a.date)}</td>
                  <td className="py-3 px-4 tabular-nums">{a.checkIn ?? '—'}</td>
                  <td className="py-3 px-4 tabular-nums">{a.checkOut ?? '—'}</td>
                  <td className="py-3 px-4 tabular-nums">{formatMinutes(a.workingMinutes)}</td>
                  <td className="py-3 px-4"><StatusBadge label={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'leave' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {Object.entries(empBalance.balances).map(([type, bal]) => (
              <Card key={type} padding="sm">
                <div className="text-[12px] text-[#6B7280] font-semibold">{type}</div>
                <div className="text-[22px] font-bold text-[#202224] mt-1">
                  {bal.total - bal.used} <span className="text-[12px] font-normal text-[#6B7280]">/ {bal.total}</span>
                </div>
                <div className="text-[11px] text-[#6B7280] mt-0.5">{bal.used} used · {bal.pending} pending</div>
              </Card>
            ))}
          </div>
          <Card padding="none">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                  <th className="py-3 px-4">Leave Type</th>
                  <th className="py-3 px-4">Dates</th>
                  <th className="py-3 px-4">Days</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {empLeaves.length === 0 ? (
                  <tr><td colSpan={5} className="p-6 text-center text-[#6B7280]">No leave requests recorded.</td></tr>
                ) : (
                  empLeaves.map((l) => (
                    <tr key={l.id}>
                      <td className="py-3 px-4 font-semibold">{l.leaveType}</td>
                      <td className="py-3 px-4">{formatDate(l.startDate)} – {formatDate(l.endDate)}</td>
                      <td className="py-3 px-4">{l.days}</td>
                      <td className="py-3 px-4 text-[#4B5563]">{l.reason}</td>
                      <td className="py-3 px-4"><StatusBadge label={l.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {tab === 'documents' && (
        <Card padding="none">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                <th className="py-3 px-4">Document</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Upload Date</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {empDocs.length === 0 ? (
                <tr><td colSpan={4} className="p-6 text-center text-[#6B7280]">No documents uploaded yet.</td></tr>
              ) : (
                empDocs.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 px-4 font-semibold text-[#202224]">{d.name}</td>
                    <td className="py-3 px-4">{d.category}</td>
                    <td className="py-3 px-4">{formatDate(d.uploadDate)}</td>
                    <td className="py-3 px-4"><StatusBadge label={d.status} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'performance' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card>
            <div className="text-[12.5px] text-[#6B7280] font-semibold">Latest Review Rating</div>
            <div className="text-[32px] font-bold text-[#202224] mt-1">{employee.performanceRating} / 5.0</div>
            <div className="text-[12px] text-[#6B7280] mt-1">Reviewed on {formatDate(employee.lastReviewDate)}</div>
          </Card>
          <Card>
            <div className="text-[12.5px] text-[#6B7280] font-semibold">Q4 Goals Progress</div>
            <div className="text-[32px] font-bold text-[#202224] mt-1">
              {employee.goalsCompleted} / {employee.goalsTotal}
            </div>
            <div className="h-2 bg-[#F1F5F9] rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-[#4379EE] rounded-full"
                style={{ width: `${Math.round((employee.goalsCompleted / Math.max(1, employee.goalsTotal)) * 100)}%` }}
              />
            </div>
          </Card>
          <Card>
            <div className="text-[12.5px] text-[#6B7280] font-semibold">Review Status</div>
            <div className="mt-2"><StatusBadge label="Completed" /></div>
            <p className="text-[12px] text-[#6B7280] mt-2">
              Note: Performance is evaluated on deliverables & collaboration—never automated from attendance logs.
            </p>
          </Card>
        </div>
      )}

      {tab === 'activity' && (
        <Card className="space-y-3">
          <h3 className="text-[15px] font-bold text-[#202224]">HR Audit & Lifecycle Events</h3>
          <div className="space-y-2.5 text-[13px]">
            <div className="p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
              <strong>Review completed</strong> — Annual review recorded on {formatDate(employee.lastReviewDate)}
            </div>
            <div className="p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
              <strong>Shift assigned</strong> — {employee.shiftName}
            </div>
            <div className="p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
              <strong>Onboarded to {employee.department}</strong> — Joined {formatDate(employee.joiningDate)}
            </div>
          </div>
        </Card>
      )}

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Employee Details"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                updateEmployee(employee.id, { phone: editPhone, workLocation: editLocation });
                setEditOpen(false);
              }}
            >
              Save Changes
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Phone Number">
            <Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
          </FormField>
          <FormField label="Work Location">
            <Input value={editLocation} onChange={(e) => setEditLocation(e.target.value)} />
          </FormField>
        </div>
      </Modal>
    </div>
  );
};

/* =========================================================
   4. DEPARTMENTS, DESIGNATIONS & ORG CHART
   ========================================================= */
export const DepartmentsPage: React.FC = () => {
  const { departments, designations, employees, addDepartment, addDesignation, navigate, isNewOrg } = useApp();
  const [tab, setTab] = useState('departments');
  const [deptModal, setDeptModal] = useState(false);
  const [desModal, setDesModal] = useState(false);
  const [deptName, setDeptName] = useState('');
  const [deptHeadId, setDeptHeadId] = useState(employees[0]?.id ?? 'emp-1');
  const [deptDesc, setDeptDesc] = useState('');

  const [desTitle, setDesTitle] = useState('');
  const [desDeptId, setDesDeptId] = useState(departments[0]?.id ?? 'dept-1');
  const [desLevel, setDesLevel] = useState('Mid-Level');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments & Designations"
        subtitle="Define studio structure, department heads, and role hierarchy"
        actions={
          <>
            <Button variant="secondary" iconLeft={<Network className="w-4 h-4" />} onClick={() => navigate('org-chart')}>
              View Org Chart
            </Button>
            <Button
              iconLeft={<Plus className="w-4 h-4" />}
              onClick={() => (tab === 'departments' ? setDeptModal(true) : setDesModal(true))}
            >
              {tab === 'departments' ? 'Add Department' : 'Add Designation'}
            </Button>
          </>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: 'departments', label: 'Departments', count: departments.length },
          { id: 'designations', label: 'Designations', count: designations.length },
        ]}
      />

      {tab === 'departments' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.map((d) => {
            const STITCH_DEPT_COUNTS: Record<string, number> = {
              Design: 28,
              Development: 42,
              Sales: 18,
              'Human Resources': 8,
              Marketing: 22,
              Finance: 10,
            };
            const count = isNewOrg
              ? employees.filter((e) => e.department === d.name).length
              : STITCH_DEPT_COUNTS[d.name] ?? employees.filter((e) => e.department === d.name).length;
            return (
              <Card key={d.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-[16px] font-bold text-[#202224]">{d.name}</h3>
                    <StatusBadge label={`${count} members`} tone="info" showIcon={false} />
                  </div>
                  <p className="text-[12.5px] text-[#6B7280] mt-2 leading-relaxed">{d.description}</p>
                </div>
                <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-[12.5px]">
                  <span className="inline-flex items-center gap-2 text-[#6B7280]">
                    <Avatar name={d.headName} size="xs" />
                    Head: <strong className="text-[#202224]">{d.headName}</strong>
                  </span>
                  <span className="text-[#6B7280] tabular-nums">{formatINR(d.budgetINR, true)}/yr</span>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card padding="none">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                <th className="py-3 px-4">Designation Title</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Level</th>
                <th className="py-3 px-4">Reports To</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {designations.map((des) => (
                <tr key={des.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-4 font-bold text-[#202224]">{des.title}</td>
                  <td className="py-3 px-4">{des.departmentName}</td>
                  <td className="py-3 px-4"><StatusBadge label={des.level} tone="neutral" showIcon={false} /></td>
                  <td className="py-3 px-4 text-[#4B5563]">{des.reportsTo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={deptModal}
        onClose={() => setDeptModal(false)}
        title="Add Department"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeptModal(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!deptName.trim()) return;
                const head = employees.find((e) => e.id === deptHeadId);
                addDepartment({
                  name: deptName.trim(),
                  headId: deptHeadId,
                  headName: head?.name ?? 'Aarav Mehta',
                  description: deptDesc || 'New operational department.',
                  budgetINR: 2000000,
                });
                setDeptName('');
                setDeptDesc('');
                setDeptModal(false);
              }}
            >
              Create Department
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Department Name" required>
            <Input value={deptName} onChange={(e) => setDeptName(e.target.value)} placeholder="e.g., Motion & Video" />
          </FormField>
          <FormField label="Department Head">
            <Select value={deptHeadId} onChange={(e) => setDeptHeadId(e.target.value)}>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Description">
            <Textarea rows={2} value={deptDesc} onChange={(e) => setDeptDesc(e.target.value)} />
          </FormField>
        </div>
      </Modal>

      <Modal
        open={desModal}
        onClose={() => setDesModal(false)}
        title="Add Designation"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDesModal(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!desTitle.trim()) return;
                const d = departments.find((x) => x.id === desDeptId);
                addDesignation({
                  title: desTitle.trim(),
                  departmentId: desDeptId,
                  departmentName: d?.name ?? 'Design',
                  level: desLevel,
                  reportsTo: `${d?.name ?? ''} Lead`,
                });
                setDesTitle('');
                setDesModal(false);
              }}
            >
              Create Designation
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Designation Title" required>
            <Input value={desTitle} onChange={(e) => setDesTitle(e.target.value)} placeholder="e.g., Motion Designer" />
          </FormField>
          <FormField label="Department">
            <Select value={desDeptId} onChange={(e) => setDesDeptId(e.target.value)}>
              {departments.length > 0
                ? departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))
                : ['Executive', 'Design', 'Development', 'Marketing', 'Sales', 'Human Resources', 'Finance'].map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
            </Select>
          </FormField>
          <FormField label="Level">
            <Select value={desLevel} onChange={(e) => setDesLevel(e.target.value)}>
              <option value="Associate">Associate</option>
              <option value="Mid-Level">Mid-Level</option>
              <option value="Lead">Lead</option>
              <option value="Manager">Manager</option>
            </Select>
          </FormField>
        </div>
      </Modal>
    </div>
  );
};

export const OrgChartPage: React.FC = () => {
  const { employees, navigate, orgSettings } = useApp();
  const [expandedIds, setExpandedIds] = useState<string[]>(['emp-1', 'emp-2', 'emp-3', 'emp-4', 'emp-6']);

  const toggle = (id: string) =>
    setExpandedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const root = employees.find((e) => !e.managerId) ?? employees[0];

  const renderNode = (emp: Employee, depth = 0) => {
    const reports = employees.filter((e) => e.managerId === emp.id);
    const isExpanded = expandedIds.includes(emp.id);

    return (
      <div key={emp.id} className={depth > 0 ? 'ml-6 pl-4 border-l-2 border-[#E5E7EB] mt-3' : ''}>
        <div className="inline-flex items-center gap-3 p-3 rounded-[10px] bg-white border border-[#E5E7EB] shadow-xs min-w-[290px] max-w-md">
          {reports.length > 0 && (
            <button
              type="button"
              onClick={() => toggle(emp.id)}
              className="w-6 h-6 rounded-[5px] bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] cursor-pointer"
            >
              {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          )}
          <Avatar name={emp.name} gender={emp.gender} initials={emp.initials} color={emp.avatarColor} size="md" />
          <div className="flex-1 min-w-0">
            <button
              type="button"
              onClick={() => navigate('employee-profile', emp.id)}
              className="text-[13.5px] font-bold text-[#202224] hover:text-[#4379EE] truncate block cursor-pointer"
            >
              {emp.name}
            </button>
            <div className="text-[12px] text-[#6B7280] truncate">{emp.designation} · {emp.department}</div>
          </div>
          {reports.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#EEF4FF] text-[#4379EE] text-[11px] font-bold">
              {reports.length}
            </span>
          )}
        </div>
        {isExpanded && reports.length > 0 && (
          <div className="space-y-1">{reports.map((r) => renderNode(r, depth + 1))}</div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization Chart"
        subtitle={`Expandable reporting hierarchy across ${orgSettings.name}`}
        actions={
          <Button variant="secondary" onClick={() => navigate('employees')}>
            Back to Directory
          </Button>
        }
      />
      <Card className="overflow-x-auto">{renderNode(root)}</Card>
    </div>
  );
};

/* =========================================================
   5. EMPLOYEE DOCUMENTS, PERFORMANCE & HOLIDAYS
   ========================================================= */
export const DocumentsPage: React.FC = () => {
  const { documents, employees, uploadDocument, verifyDocument, hasPermission, pushToast, orgSettings } = useApp();
  const [catFilter, setCatFilter] = useState('All');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [empId, setEmpId] = useState(employees[0]?.id ?? 'emp-1');
  const [docName, setDocName] = useState('');
  const [docCat, setDocCat] = useState<'Resume' | 'Identity' | 'Certificate' | 'Contract' | 'Other'>('Contract');
  const [docSize, setDocSize] = useState('1.2 MB');
  const [docExpiry, setDocExpiry] = useState('');
  const [browseQuery, setBrowseQuery] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewDoc, setPreviewDoc] = useState<string | null>(null);

  const browseCatalog = useMemo(() => {
    const templates: {
      id: string;
      name: string;
      category: 'Resume' | 'Identity' | 'Certificate' | 'Contract' | 'Other';
      size: string;
      source: string;
    }[] = [
      { id: 'tpl-1', name: 'Signed_NDA_2026.pdf', category: 'Contract', size: '640 KB', source: 'HR Template' },
      { id: 'tpl-2', name: 'Employment_Contract_Northstar.pdf', category: 'Contract', size: '1.4 MB', source: 'HR Template' },
      { id: 'tpl-3', name: 'Offer_Letter_Signed.pdf', category: 'Contract', size: '820 KB', source: 'HR Template' },
      { id: 'tpl-4', name: 'PAN_Card_Verification.pdf', category: 'Identity', size: '410 KB', source: 'KYC Template' },
      { id: 'tpl-5', name: 'Aadhaar_KYC_Document.pdf', category: 'Identity', size: '530 KB', source: 'KYC Template' },
      { id: 'tpl-6', name: 'Passport_Copy_Verified.pdf', category: 'Identity', size: '1.1 MB', source: 'KYC Template' },
      { id: 'tpl-7', name: 'UX_Design_Certification_2026.pdf', category: 'Certificate', size: '950 KB', source: 'Certificate' },
      { id: 'tpl-8', name: 'Updated_Resume_CV.pdf', category: 'Resume', size: '780 KB', source: 'Candidate File' },
    ];
    const existing = documents.map((d) => ({
      id: d.id,
      name: d.name,
      category: d.category,
      size: d.size,
      source: `Existing · ${d.employeeName}`,
    }));
    const combined = [...templates, ...existing];
    const q = browseQuery.trim().toLowerCase();
    if (!q) return combined;
    return combined.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q)
    );
  }, [documents, browseQuery]);

  const handlePickedFile = (file?: File | null) => {
    if (!file) return;
    setDocName(file.name);
    const kb = Math.max(1, Math.round(file.size / 1024));
    setDocSize(kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
    const lower = file.name.toLowerCase();
    if (lower.includes('resume') || lower.includes('cv')) setDocCat('Resume');
    else if (lower.includes('pan') || lower.includes('aadhaar') || lower.includes('passport') || lower.includes('id'))
      setDocCat('Identity');
    else if (lower.includes('cert')) setDocCat('Certificate');
    else if (lower.includes('contract') || lower.includes('nda') || lower.includes('offer')) setDocCat('Contract');
    pushToast({ type: 'info', title: 'File selected', message: file.name });
  };

  const resetUploadModal = () => {
    setDocName('');
    setDocSize('1.2 MB');
    setDocExpiry('');
    setBrowseQuery('');
    setDragActive(false);
    setUploadOpen(false);
  };

  const canVerify = hasPermission('documents', 'approve');
  const filtered = documents.filter((d) => catFilter === 'All' || d.category === catFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employee Documents"
        subtitle="Manage contracts, identity verification, certifications, and expiration alerts"
        actions={
          <Button iconLeft={<Plus className="w-4 h-4" />} onClick={() => setUploadOpen(true)}>
            Add Document
          </Button>
        }
      />

      <div className="flex items-center gap-2 flex-wrap">
        {['All', 'Contract', 'Identity', 'Certificate', 'Resume'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
              catFilter === c ? 'bg-[#4379EE] text-white' : 'bg-white border border-[#E5E7EB] text-[#6B7280]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                <th className="py-3 px-4">Document Name</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Uploaded</th>
                <th className="py-3 px-4">Expiration</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-4 font-semibold text-[#202224]">
                    {d.name} <span className="text-[11px] text-[#6B7280] font-normal">({d.size})</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Avatar name={d.employeeName} size="xs" />
                      <span>{d.employeeName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">{d.category}</td>
                  <td className="py-3 px-4">{formatDate(d.uploadDate)}</td>
                  <td className="py-3 px-4">{d.expiryDate ? formatDate(d.expiryDate) : '—'}</td>
                  <td className="py-3 px-4"><StatusBadge label={d.status} /></td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button variant="icon" size="sm" title="Preview" onClick={() => setPreviewDoc(d.name)}>
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="icon"
                        size="sm"
                        title="Download"
                        onClick={() => pushToast({ type: 'info', title: 'Downloading file', message: d.name })}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                      {canVerify && d.status !== 'Verified' && (
                        <Button size="sm" variant="secondary" onClick={() => verifyDocument(d.id)}>
                          Verify
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={uploadOpen}
        onClose={resetUploadModal}
        title="Add Employee Document"
        subtitle="Browse from your computer or search existing document templates & files"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={resetUploadModal}>Cancel</Button>
            <Button
              disabled={!docName.trim()}
              iconLeft={<Upload className="w-4 h-4" />}
              onClick={() => {
                if (!docName.trim()) return;
                const emp = employees.find((e) => e.id === empId);
                uploadDocument({
                  employeeId: empId,
                  employeeName: emp?.name ?? 'Employee',
                  name: docName.trim(),
                  category: docCat,
                  uploadDate: TODAY_ISO,
                  expiryDate: docExpiry || undefined,
                  status: 'Pending',
                  size: docSize,
                });
                resetUploadModal();
              }}
            >
              Add Document
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {/* Browse Files from Device */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.xlsx,.csv"
            className="hidden"
            onChange={(e) => handlePickedFile(e.target.files?.[0])}
          />
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handlePickedFile(e.dataTransfer.files?.[0]);
            }}
            className={`p-4 rounded-[10px] border border-dashed transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              dragActive
                ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]'
                : 'border-[var(--color-border-strong)] bg-[var(--color-surface-secondary)]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[8px] bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-[#202224] truncate">
                  {docName ? `Selected: ${docName}` : 'Drop a document here or browse from device'}
                </div>
                <div className="text-[11.5px] text-[#6B7280]">
                  PDF, DOCX, PNG, JPG, XLSX · {docName ? `Size: ${docSize}` : 'Up to 15 MB'}
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              iconLeft={<FolderOpen className="w-3.5 h-3.5" />}
              onClick={() => fileInputRef.current?.click()}
            >
              Browse Files
            </Button>
          </div>

          {/* Browse & Search Document Library */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[12.5px] font-semibold text-[#202224]">
                Browse Documents
              </label>
              <span className="text-[11px] text-[#6B7280]">{browseCatalog.length} matches</span>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={browseQuery}
                onChange={(e) => setBrowseQuery(e.target.value)}
                placeholder="Search documents by name, category, or employee (e.g. NDA, PAN, Contract)..."
                className="pl-9 pr-8"
              />
              {browseQuery && (
                <button
                  type="button"
                  aria-label="Clear document search"
                  onClick={() => setBrowseQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#202224] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="max-h-44 overflow-y-auto rounded-[8px] border border-[var(--color-border)] divide-y divide-[var(--color-border-subtle)] bg-[var(--color-surface)]">
              {browseCatalog.length === 0 ? (
                <div className="p-4 text-center text-[12px] text-[#6B7280]">
                  No matching documents found for "{browseQuery}". Enter a custom file name below or browse your computer.
                </div>
              ) : (
                browseCatalog.map((item) => {
                  const selected = docName === item.name;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setDocName(item.name);
                        setDocCat(item.category);
                        setDocSize(item.size);
                      }}
                      className={`w-full text-left px-3 py-2 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[var(--color-primary-soft)]'
                          : 'hover:bg-[var(--color-surface-hover)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText
                          className={`w-4 h-4 shrink-0 ${
                            selected ? 'text-[var(--color-primary)]' : 'text-[#6B7280]'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-semibold text-[#202224] truncate">{item.name}</div>
                          <div className="text-[11px] text-[#6B7280] truncate">
                            {item.category} · {item.size} · {item.source}
                          </div>
                        </div>
                      </div>
                      {selected && (
                        <CheckCircle2 className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Employee">
              <Select value={empId} onChange={(e) => setEmpId(e.target.value)}>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </Select>
            </FormField>
            <FormField label="Category">
              <Select value={docCat} onChange={(e) => setDocCat(e.target.value as typeof docCat)}>
                <option value="Contract">Contract</option>
                <option value="Identity">Identity</option>
                <option value="Certificate">Certificate</option>
                <option value="Resume">Resume</option>
                <option value="Other">Other</option>
              </Select>
            </FormField>
            <FormField label="Document File Name" required>
              <Input value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="e.g., Signed_NDA_2026.pdf" />
            </FormField>
            <FormField label="Expiration Date (Optional)">
              <Input type="date" value={docExpiry} onChange={(e) => setDocExpiry(e.target.value)} />
            </FormField>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(previewDoc)} onClose={() => setPreviewDoc(null)} title={previewDoc ?? 'Document Preview'}>
        <div className="p-8 bg-[#F8FAFC] border border-[#E5E7EB] rounded-[8px] text-center space-y-2">
          <FileText className="w-10 h-10 text-[#4379EE] mx-auto" />
          <div className="font-bold text-[#202224]">{previewDoc}</div>
          <p className="text-[12.5px] text-[#6B7280]">Verified encrypted preview stored in {orgSettings.name} HR vault.</p>
        </div>
      </Modal>
    </div>
  );
};

export const PerformancePage: React.FC = () => {
  const { employees, navigate } = useApp();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Performance & Goals"
        subtitle="Quarterly goal alignment and review cycles — completely separated from attendance surveillance"
      />
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Goals Progress</th>
                <th className="py-3 px-4">Last Review</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {employees.map((e) => {
                const pct = Math.round((e.goalsCompleted / Math.max(1, e.goalsTotal)) * 100);
                return (
                  <tr key={e.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={e.name} gender={e.gender} initials={e.initials} color={e.avatarColor} size="sm" />
                        <div>
                          <div className="font-bold text-[#202224]">{e.name}</div>
                          <div className="text-[11.5px] text-[#6B7280]">{e.designation}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">{e.department}</td>
                    <td className="py-3 px-4 w-48">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                          <div className="h-full bg-[#4379EE] rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[12px] font-semibold tabular-nums">{e.goalsCompleted}/{e.goalsTotal}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">{formatDate(e.lastReviewDate)}</td>
                    <td className="py-3 px-4 font-bold text-[#202224]">
                      <div className="inline-flex items-center gap-1.5 tabular-nums">
                        <Award className="w-4 h-4 text-[#E9A23B] shrink-0" />
                        <span>{e.performanceRating.toFixed(1)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button variant="tertiary" size="sm" onClick={() => navigate('employee-profile', e.id)}>
                        View Review
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export const HolidaysPage: React.FC = () => {
  const { holidays, addHoliday, deleteHoliday, hasPermission, orgSettings } = useApp();
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [date, setDate] = useState('2026-12-25');
  const [type, setType] = useState<'National' | 'Regional' | 'Company'>('National');
  const canManage = hasPermission('leave', 'manage') || hasPermission('settings', 'edit');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Holiday Calendar 2026"
        subtitle={`Official holidays configured for ${orgSettings.name} (${orgSettings.timezone})`}
        actions={
          canManage ? (
            <Button iconLeft={<Plus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>
              Add Holiday
            </Button>
          ) : undefined
        }
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {holidays.map((h) => (
          <Card key={h.id} className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[15px] font-bold text-[#202224]">{h.name}</div>
              <div className="text-[12.5px] text-[#6B7280] mt-0.5">{formatDate(h.date)}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <StatusBadge label={h.type} tone={h.type === 'National' ? 'info' : 'success'} showIcon={false} />
              {canManage && (
                <button
                  type="button"
                  aria-label={`Remove ${h.name}`}
                  onClick={() => deleteHoliday(h.id)}
                  className="w-7 h-7 rounded-[6px] border border-[var(--color-border)] flex items-center justify-center text-[#6B7280] hover:text-[#DC5252] hover:bg-[var(--color-error-soft)] cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Organization Holiday"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button
              disabled={!name.trim()}
              onClick={() => {
                if (!name.trim()) return;
                addHoliday({ name: name.trim(), date, type });
                setName('');
                setAddOpen(false);
              }}
            >
              Save Holiday
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Holiday Name" required>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Pongal / Sankranti" />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Date">
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </FormField>
            <FormField label="Holiday Type">
              <Select value={type} onChange={(e) => setType(e.target.value as typeof type)}>
                <option value="National">National</option>
                <option value="Regional">Regional</option>
                <option value="Company">Company</option>
              </Select>
            </FormField>
          </div>
        </div>
      </Modal>
    </div>
  );
};
