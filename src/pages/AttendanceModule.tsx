import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Coffee,
  Download,
  History,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportToCSV, formatDate, formatMinutes, TODAY_ISO } from '../utils/formatters';
import { BarChart, DonutChart } from '../components/ui/Charts';
import { LivePulseBeacon, ShiftRadialGauge, UNSTUCK_SPRING } from '../components/ui/MotionPrimitives';
import { AnimatePresence, motion } from 'motion/react';
import {
  Avatar,
  Button,
  Card,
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
   ATTENDANCE MODULE (GROUP D: 20-27)
   ========================================================= */
export const AttendanceModulePage: React.FC<{ initialTab?: string }> = ({ initialTab = 'dashboard' }) => {
  const {
    activePage,
    navigate,
    currentUser,
    employees,
    attendance,
    corrections,
    shifts,
    departments,
    orgSettings,
    isNewOrg,
    hasPermission,
    checkInToday,
    startBreakToday,
    endBreakToday,
    checkOutToday,
    submitCorrection,
    reviewCorrection,
    addShift,
    updateOrgSettings,
    pushToast,
  } = useApp();

  const resolvedTab = useMemo(() => {
    if (activePage === 'my-attendance') return 'checkin';
    if (activePage === 'attendance-history') return 'history';
    if (activePage === 'attendance-corrections') return 'corrections';
    if (activePage === 'attendance-policies') return 'policies';
    if (activePage === 'shifts') return 'shifts';
    return initialTab;
  }, [activePage, initialTab]);

  const [tab, setTab] = useState(resolvedTab);
  useEffect(() => setTab(resolvedTab), [resolvedTab]);

  // Live clock for Employee Check-In
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Dashboard filters
  const [selectedDate, setSelectedDate] = useState(TODAY_ISO);
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Correction modal
  const [corrModalOpen, setCorrModalOpen] = useState(false);
  const [corrDate, setCorrDate] = useState('2026-12-09');
  const [corrIn, setCorrIn] = useState('09:30');
  const [corrOut, setCorrOut] = useState('18:30');
  const [corrReason, setCorrReason] = useState('');
  const [corrError, setCorrError] = useState('');

  // Shift modal
  const [shiftModal, setShiftModal] = useState(false);
  const [shiftName, setShiftName] = useState('');
  const [shiftStart, setShiftStart] = useState('10:00');
  const [shiftEnd, setShiftEnd] = useState('19:00');
  const [shiftBreak, setShiftBreak] = useState(60);

  // Optional consent location check
  const [consentLocation, setConsentLocation] = useState(false);

  const canApprove = hasPermission('attendance', 'approve');
  const canManage = hasPermission('attendance', 'manage');

  const dayRecords = useMemo(() => {
    return attendance.filter((a) => {
      if (a.date !== selectedDate) return false;
      if (deptFilter !== 'All' && a.department !== deptFilter) return false;
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (search && !a.employeeName.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [attendance, selectedDate, deptFilter, statusFilter, search]);

  const todayAll = useMemo(() => attendance.filter((a) => a.date === TODAY_ISO), [attendance]);
  const totalStaff = isNewOrg ? employees.length : 128 + Math.max(0, employees.length - 14);
  const presentCount = isNewOrg
    ? todayAll.filter((a) => a.status === 'Present').length
    : 114;
  const lateCount = isNewOrg ? todayAll.filter((a) => a.status === 'Late').length : 4;
  const leaveCount = isNewOrg ? todayAll.filter((a) => a.status === 'On Leave').length : 6;
  const absentCount = isNewOrg ? todayAll.filter((a) => a.status === 'Absent').length : 2;
  const notInCount = isNewOrg
    ? Math.max(0, employees.length - presentCount - lateCount - leaveCount - absentCount)
    : 2;

  const myToday = attendance.find((a) => a.employeeId === currentUser.id && a.date === TODAY_ISO);
  const myState: 'before' | 'working' | 'break' | 'completed' = !myToday?.checkIn
    ? 'before'
    : myToday.checkOut
    ? 'completed'
    : myToday.onBreak
    ? 'break'
    : 'working';

  const myHistory = attendance.filter((a) => a.employeeId === currentUser.id);

  const pageSize = 8;
  const pagedRecords = dayRecords.slice((page - 1) * pageSize, page * pageSize);

  const handleExport = () => {
    exportToCSV(
      `attendance_${selectedDate}.csv`,
      ['Employee', 'Department', 'Shift', 'Check-In', 'Check-Out', 'Break (min)', 'Working Hours', 'Status'],
      dayRecords.map((r) => [
        r.employeeName,
        r.department,
        r.shiftName,
        r.checkIn ?? '—',
        r.checkOut ?? '—',
        r.breakMinutes,
        formatMinutes(r.workingMinutes),
        r.status,
      ])
    );
    pushToast({ type: 'success', title: 'Attendance report exported' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance & Shifts"
        subtitle="Track daily check-ins, breaks, correction audit trails, and studio shifts without intrusive surveillance"
        badge={<StatusBadge label={formatDate(TODAY_ISO)} tone="info" showIcon={false} />}
        actions={
          <>
            <Button variant="secondary" iconLeft={<Download className="w-4 h-4" />} onClick={handleExport}>
              Export Report
            </Button>
            <Button
              variant={tab === 'checkin' ? 'secondary' : 'primary'}
              iconLeft={<Clock className="w-4 h-4" />}
              onClick={() => setTab('checkin')}
            >
              My Check-In
            </Button>
          </>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={(t) => setTab(t)}
        tabs={[
          ...(canManage || canApprove
            ? [{ id: 'dashboard', label: 'Attendance Dashboard' }]
            : []),
          { id: 'checkin', label: 'Employee Check-In / Out' },
          { id: 'history', label: 'History & Calendar' },
          {
            id: 'corrections',
            label: 'Correction Requests',
            count: corrections.filter((c) => c.status === 'Pending').length,
          },
          { id: 'shifts', label: 'Shifts & Schedule' },
          ...(canManage ? [{ id: 'policies', label: 'Attendance Policies' }] : []),
        ]}
      />

      {/* 1. ATTENDANCE DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {[
              { label: 'Total Staff', value: totalStaff, tone: 'neutral' as const },
              { label: 'Present', value: presentCount, tone: 'success' as const },
              { label: 'Late', value: lateCount, tone: 'warning' as const },
              { label: 'On Leave', value: leaveCount, tone: 'info' as const },
              { label: 'Absent', value: absentCount, tone: 'error' as const },
              { label: 'Not Checked In', value: notInCount, tone: 'neutral' as const },
            ].map((k) => (
              <Card key={k.label} padding="sm">
                <div className="text-[11.5px] font-semibold text-[#6B7280]">{k.label}</div>
                <div className="text-[26px] font-bold text-[#202224] tabular-nums mt-1">{k.value}</div>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-[15px] font-bold text-[#202224] mb-4">Today's Status Distribution</h3>
              <DonutChart
                centerValue={presentCount + lateCount}
                centerLabel="Checked In"
                segments={[
                  { label: 'Present', value: presentCount, color: '#16A36A' },
                  { label: 'Late', value: lateCount, color: '#E9A23B' },
                  { label: 'On Leave', value: leaveCount, color: '#4379EE' },
                  { label: 'Absent', value: absentCount, color: '#DC5252' },
                  { label: 'Not Checked In', value: notInCount, color: '#9CA3AF' },
                ]}
              />
            </Card>
            <Card>
              <h3 className="text-[15px] font-bold text-[#202224] mb-4">Weekly Attendance Trend</h3>
              <BarChart
                primaryLabel="Present"
                secondaryLabel="Late / Leave"
                data={
                  isNewOrg
                    ? [
                        { label: 'Mon', value: 0, secondaryValue: 0 },
                        { label: 'Tue', value: 0, secondaryValue: 0 },
                        { label: 'Wed', value: 0, secondaryValue: 0 },
                        { label: 'Thu (Today)', value: presentCount, secondaryValue: lateCount + leaveCount },
                      ]
                    : [
                        { label: 'Mon', value: 13, secondaryValue: 1 },
                        { label: 'Tue', value: 12, secondaryValue: 2 },
                        { label: 'Wed', value: 13, secondaryValue: 1 },
                        { label: 'Thu (Today)', value: presentCount, secondaryValue: lateCount + leaveCount },
                      ]
                }
              />
            </Card>
          </div>

          <Card padding="none">
            <div className="p-4 border-b border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  placeholder="Search employee..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8"
                />
              </div>
              <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
              <Select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                <option value="All">All Departments</option>
                {(departments.length > 0
                  ? departments.map((d) => d.name)
                  : Array.from(new Set(employees.map((e) => e.department).filter(Boolean)))
                ).map((dName) => (
                  <option key={dName} value={dName}>{dName}</option>
                ))}
              </Select>
              <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                {['Present', 'Late', 'On Leave', 'Absent', 'Half Day', 'Not Checked In'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Shift</th>
                    <th className="py-3 px-4">Check-In</th>
                    <th className="py-3 px-4">Check-Out</th>
                    <th className="py-3 px-4">Working Hours</th>
                    <th className="py-3 px-4">Break</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {pagedRecords.map((r) => {
                    const emp = employees.find((e) => e.id === r.employeeId);
                    return (
                      <tr key={r.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => navigate('employee-profile', r.employeeId)}
                            className="flex items-center gap-2.5 text-left cursor-pointer"
                          >
                            <Avatar name={r.employeeName} gender={emp?.gender} initials={emp?.initials ?? 'U'} color={emp?.avatarColor} size="sm" />
                            <span className="font-bold text-[#202224] hover:text-[#4379EE]">{r.employeeName}</span>
                          </button>
                        </td>
                        <td className="py-3 px-4">{r.department}</td>
                        <td className="py-3 px-4 text-[#4B5563]">{r.shiftName}</td>
                        <td className="py-3 px-4 tabular-nums font-medium">{r.checkIn ?? '—'}</td>
                        <td className="py-3 px-4 tabular-nums font-medium">{r.checkOut ?? '—'}</td>
                        <td className="py-3 px-4 tabular-nums font-semibold">{formatMinutes(r.workingMinutes)}</td>
                        <td className="py-3 px-4 tabular-nums text-[#6B7280]">{r.breakMinutes}m</td>
                        <td className="py-3 px-4"><StatusBadge label={r.status} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalItems={dayRecords.length} pageSize={pageSize} onPageChange={setPage} />
          </Card>
        </div>
      )}

      {/* 2. EMPLOYEE CHECK-IN / CHECK-OUT SCREEN */}
      {tab === 'checkin' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 flex flex-col justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-5">
              <div className="flex items-center gap-3.5">
                <Avatar name={currentUser.name} gender={currentUser.gender} size="lg" />
                <div>
                  <div className="text-[12.5px] font-semibold text-[#6B7280]">
                    Good Morning, {currentUser.name.split(' ')[0]} · {formatDate(TODAY_ISO)}
                  </div>
                  <div className="text-[38px] font-extrabold text-[#202224] tabular-nums tracking-tight leading-tight mt-1">
                    {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </div>
                  <div className="text-[12.5px] text-[#4B5563] mt-1">
                    Shift: <strong>{currentUser.shiftName}</strong> · Location: {currentUser.workLocation}
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <ShiftRadialGauge
                  minutesWorked={myToday?.workingMinutes ?? 0}
                  status={myState}
                  size={96}
                  label={myState === 'before' ? 'Not Started' : myState === 'break' ? 'On Break' : 'Shift Goal'}
                />
                <div className="flex flex-col items-start sm:items-end gap-2">
                  <div className="inline-flex items-center gap-2">
                    <LivePulseBeacon
                      tone={
                        myState === 'working' || myState === 'completed'
                          ? 'success'
                          : myState === 'break'
                          ? 'warning'
                          : 'neutral'
                      }
                      active={myState === 'working' || myState === 'break'}
                    />
                    <StatusBadge
                      label={
                        myState === 'before'
                          ? 'Not Checked In'
                          : myState === 'break'
                          ? 'On Break'
                          : myState === 'completed'
                          ? 'Completed for Today'
                          : 'Checked In'
                      }
                      tone={
                        myState === 'completed' || myState === 'working'
                          ? 'success'
                          : myState === 'break'
                          ? 'warning'
                          : 'neutral'
                      }
                    />
                  </div>
                  {orgSettings.locationVerificationEnabled && (
                    <label className="inline-flex items-center gap-1.5 text-[12px] text-[#6B7280] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consentLocation}
                        onChange={(e) => setConsentLocation(e.target.checked)}
                        className="accent-[#4379EE]"
                      />
                      <MapPin className="w-3.5 h-3.5 text-[#4379EE]" />
                      Confirm check-in location ({currentUser.workLocation})
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* 5-State Non-Contradictory Action Strip (Stitch Pattern) */}
            <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E5E7EB] flex flex-wrap items-center justify-between gap-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={myState}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={UNSTUCK_SPRING}
                  className="flex flex-wrap items-center gap-2.5"
                >
                  {myState === 'before' && (
                    <Button
                      size="lg"
                      iconLeft={<LogIn className="w-4 h-4" />}
                      onClick={() => checkInToday(currentUser.id, currentUser.workLocation)}
                    >
                      Check In
                    </Button>
                  )}

                  {myState === 'working' && (
                    <>
                      <Button
                        size="lg"
                        variant="secondary"
                        iconLeft={<Coffee className="w-4 h-4 text-[#9D6D28]" />}
                        onClick={() => startBreakToday(currentUser.id)}
                      >
                        Start Break
                      </Button>
                      <Button
                        size="lg"
                        variant="destructive"
                        iconLeft={<LogOut className="w-4 h-4" />}
                        onClick={() => checkOutToday(currentUser.id)}
                      >
                        Check Out
                      </Button>
                    </>
                  )}

                  {myState === 'break' && (
                    <Button
                      size="lg"
                      iconLeft={<CheckCircle2 className="w-4 h-4" />}
                      onClick={() => endBreakToday(currentUser.id)}
                    >
                      End Break
                    </Button>
                  )}

                  {myState === 'completed' && (
                    <span className="inline-flex items-center gap-2 text-[#005232] bg-[#EBF9F3] px-3 py-1.5 rounded-[8px] font-semibold text-[13px]">
                      <CheckCircle2 className="w-4 h-4" />
                      Shift completed · {formatMinutes(myToday?.workingMinutes ?? 0)}
                    </span>
                  )}

                  <Button variant="tertiary" size="sm" onClick={() => setCorrModalOpen(true)}>
                    Request Correction
                  </Button>
                </motion.div>
              </AnimatePresence>
              <p className="text-[12.5px] text-[#6B7280]">
                {myState === 'before'
                  ? 'Tap Check In to record your shift start.'
                  : myState === 'working'
                  ? `Checked in at ${myToday?.checkIn}. Have a productive day.`
                  : myState === 'break'
                  ? `Break started at ${myToday?.breakStartedAt ?? 'now'}.`
                  : `Completed shift for ${formatDate(TODAY_ISO)}.`}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                <div className="text-[11px] text-[#6B7280] font-semibold uppercase tracking-wider">Check-In Time</div>
                <div className="font-mono-code text-[20px] font-medium text-[#202224] tabular-nums mt-1">
                  {myToday?.checkIn ?? '—'}
                </div>
              </div>
              <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                <div className="text-[11px] text-[#6B7280] font-semibold uppercase tracking-wider">Working Duration</div>
                <div className="font-mono-code text-[20px] font-medium text-[#202224] tabular-nums mt-1">
                  {formatMinutes(myToday?.workingMinutes ?? 0)}
                </div>
              </div>
              <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                <div className="text-[11px] text-[#6B7280] font-semibold uppercase tracking-wider">Check-Out Time</div>
                <div className="font-mono-code text-[20px] font-medium text-[#202224] tabular-nums mt-1">
                  {myToday?.checkOut ?? '—'}
                </div>
              </div>
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#202224]">My Recent Attendance</h3>
              <History className="w-4 h-4 text-[#6B7280]" />
            </div>
            <div className="space-y-2.5">
              {myHistory.slice(0, 6).map((h) => (
                <div key={h.id} className="p-3 rounded-[8px] border border-[#E5E7EB] flex items-center justify-between">
                  <div>
                    <div className="text-[13px] font-bold text-[#202224]">{formatDate(h.date)}</div>
                    <div className="text-[11.5px] text-[#6B7280] tabular-nums">
                      {h.checkIn ?? '—'} → {h.checkOut ?? '—'} · {formatMinutes(h.workingMinutes)}
                    </div>
                  </div>
                  <StatusBadge label={h.status} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* 3. HISTORY & MONTHLY CALENDAR */}
      {tab === 'history' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <h3 className="text-[15.5px] font-bold text-[#202224] mb-4">December 2026 — Monthly Attendance Calendar</h3>
            <div className="grid grid-cols-7 gap-2 text-center text-[11.5px] font-bold text-[#6B7280] mb-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                const iso = `2026-12-${String(day).padStart(2, '0')}`;
                const rec = myHistory.find((h) => h.date === iso);
                const isToday = day === 10;
                const isChristmas = day === 25;
                const statusLabel = isChristmas ? 'Holiday' : rec?.status;
                return (
                  <div
                    key={day}
                    className={`min-h-[64px] p-1.5 rounded-[8px] border text-left flex flex-col justify-between ${
                      isToday ? 'border-[#4379EE] bg-[#EEF4FF]/50' : 'border-[#E5E7EB] bg-white'
                    }`}
                  >
                    <span className={`text-[11.5px] font-bold ${isToday ? 'text-[#4379EE]' : 'text-[#202224]'}`}>
                      {day}
                    </span>
                    {statusLabel && (
                      <span
                        className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded truncate ${
                          statusLabel === 'Present'
                            ? 'bg-[var(--color-success-soft)] text-[var(--color-on-success-soft)]'
                            : statusLabel === 'Late'
                            ? 'bg-[var(--color-warning-soft)] text-[var(--color-on-warning-soft)]'
                            : statusLabel === 'Half Day'
                            ? 'bg-[var(--color-info-soft)] text-[var(--color-on-info-soft)]'
                            : 'bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)]'
                        }`}
                      >
                        {statusLabel}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <h3 className="text-[15.5px] font-bold text-[#202224] mb-4">My Dec 2026 Summary</h3>
            <div className="space-y-3 text-[13px]">
              <div className="flex justify-between p-3 rounded-[8px] bg-[#F8FAFC]">
                <span className="text-[#6B7280]">Days Recorded</span>
                <strong>{myHistory.length}</strong>
              </div>
              <div className="flex justify-between p-3 rounded-[8px] bg-[#F8FAFC]">
                <span className="text-[#6B7280]">Total Working Hours</span>
                <strong>{formatMinutes(myHistory.reduce((s, r) => s + r.workingMinutes, 0))}</strong>
              </div>
              <div className="flex justify-between p-3 rounded-[8px] bg-[#F8FAFC]">
                <span className="text-[#6B7280]">Total Break Logged</span>
                <strong>{myHistory.reduce((s, r) => s + r.breakMinutes, 0)} mins</strong>
              </div>
              <Button className="w-full mt-2" variant="secondary" onClick={() => setCorrModalOpen(true)}>
                Submit Time Correction
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* 4. CORRECTION REQUESTS (IMMUTABLE AUDIT LOG) */}
      {tab === 'corrections' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-[13px] text-[#6B7280] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#16A36A]" />
              Every approved correction preserves original timestamps in an immutable audit trail.
            </div>
            <Button size="sm" iconLeft={<Plus className="w-4 h-4" />} onClick={() => setCorrModalOpen(true)}>
              New Correction Request
            </Button>
          </div>

          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Original Time</th>
                    <th className="py-3 px-4">Requested Time</th>
                    <th className="py-3 px-4">Reason</th>
                    <th className="py-3 px-4">Status</th>
                    {canApprove && <th className="py-3 px-4 text-right">Review</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {corrections.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={c.employeeName} size="sm" />
                          <div>
                            <div className="font-bold text-[#202224]">{c.employeeName}</div>
                            <div className="text-[11.5px] text-[#6B7280]">{c.department}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">{formatDate(c.date)}</td>
                      <td className="py-3 px-4 tabular-nums text-[#6B7280]">
                        {c.originalCheckIn} – {c.originalCheckOut}
                      </td>
                      <td className="py-3 px-4 tabular-nums font-semibold text-[#4379EE]">
                        {c.requestedCheckIn} – {c.requestedCheckOut}
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <div className="text-[#202224]">{c.reason}</div>
                        {c.auditNote && (
                          <div className="text-[11px] text-[#6B7280] mt-0.5">
                            Audit ({c.reviewedBy}): {c.auditNote}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4"><StatusBadge label={c.status} /></td>
                      {canApprove && (
                        <td className="py-3 px-4 text-right">
                          {c.status === 'Pending' ? (
                            <div className="inline-flex gap-1.5">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => reviewCorrection(c.id, 'Approved', 'Approved via HR Attendance Review')}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="tertiary"
                                className="text-[#DC5252]"
                                onClick={() => reviewCorrection(c.id, 'Rejected', 'Mismatch with shift logs')}
                              >
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <span className="text-[11.5px] text-[#6B7280]">Reviewed</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* 5. SHIFTS & WEEKLY SHIFT CALENDAR */}
      {tab === 'shifts' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[16px] font-bold text-[#202224]">Configured Shifts</h3>
            {canManage && (
              <Button size="sm" iconLeft={<Plus className="w-4 h-4" />} onClick={() => setShiftModal(true)}>
                Add Shift
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {shifts.map((s) => (
              <Card key={s.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-[15px] font-bold text-[#202224]">{s.name}</h4>
                  <StatusBadge label={`${s.assignedEmployeeIds.length} staff`} tone="info" showIcon={false} />
                </div>
                <div className="text-[20px] font-bold text-[#4379EE] tabular-nums">
                  {s.startTime} – {s.endTime}
                </div>
                <div className="text-[12px] text-[#6B7280] space-y-1">
                  <div>Break: {s.breakMinutes} mins · Grace: {s.graceMinutes} mins</div>
                  <div>Days: {s.workDays.join(', ')}</div>
                </div>
              </Card>
            ))}
          </div>

          <Card padding="none">
            <div className="px-5 py-3.5 border-b border-[#E5E7EB] flex items-center justify-between">
              <div className="font-bold text-[14.5px] text-[#202224]">Weekly Shift Roster & Leave Conflict Check</div>
              <span className="text-[12px] text-[#B45309] font-semibold inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> 1 leave overlap highlighted
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11px] font-bold uppercase text-[#6B7280]">
                    <th className="py-2.5 px-4">Employee</th>
                    <th className="py-2.5 px-3">Mon</th>
                    <th className="py-2.5 px-3">Tue</th>
                    <th className="py-2.5 px-3">Wed</th>
                    <th className="py-2.5 px-3">Thu (Today)</th>
                    <th className="py-2.5 px-3">Fri</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {employees.slice(0, 8).map((e) => {
                    const isOnLeave = e.status === 'On Leave';
                    return (
                      <tr key={e.id}>
                        <td className="py-2.5 px-4 font-bold text-[#202224]">
                          <div className="flex items-center gap-2">
                            <Avatar name={e.name} gender={e.gender} size="xs" />
                            <span>{e.name}</span>
                          </div>
                        </td>
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => (
                          <td key={day} className="py-2.5 px-3">
                            {isOnLeave && (day === 'Wed' || day === 'Thu' || day === 'Fri') ? (
                              <span className="px-2 py-0.5 rounded bg-[var(--color-warning-soft)] text-[var(--color-on-warning-soft)] font-semibold text-[11px]">
                                On Leave
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#E5E7EB] text-[#4B5563] text-[11px]">
                                {e.shiftName.split(' ')[0]}
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* 6. ATTENDANCE POLICIES */}
      {tab === 'policies' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-[#4379EE]" />
              <h3 className="text-[15.5px] font-bold text-[#202224]">Time & Punctuality Rules</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Standard Work Start">
                <Input
                  type="time"
                  value={orgSettings.workStart}
                  onChange={(e) => updateOrgSettings({ workStart: e.target.value })}
                />
              </FormField>
              <FormField label="Standard Work End">
                <Input
                  type="time"
                  value={orgSettings.workEnd}
                  onChange={(e) => updateOrgSettings({ workEnd: e.target.value })}
                />
              </FormField>
              <FormField label="Grace Period (minutes)">
                <Input
                  type="number"
                  value={orgSettings.graceMinutes}
                  onChange={(e) => updateOrgSettings({ graceMinutes: Number(e.target.value) })}
                />
              </FormField>
              <FormField label="Half-Day Threshold (hrs)">
                <Input
                  type="number"
                  step="0.5"
                  value={orgSettings.halfDayHours}
                  onChange={(e) => updateOrgSettings({ halfDayHours: Number(e.target.value) })}
                />
              </FormField>
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="text-[15.5px] font-bold text-[#202224]">Privacy & Verification Preferences</h3>
            <label className="flex items-start justify-between gap-4 p-3.5 rounded-[8px] border border-[#E5E7EB] cursor-pointer">
              <div>
                <div className="font-bold text-[13.5px] text-[#202224]">Consent-Based Location Verification</div>
                <p className="text-[12px] text-[#6B7280] mt-0.5">
                  Optional check-in city/office confirmation. Never runs continuous background GPS tracking.
                </p>
              </div>
              <input
                type="checkbox"
                checked={orgSettings.locationVerificationEnabled}
                onChange={(e) => updateOrgSettings({ locationVerificationEnabled: e.target.checked })}
                className="w-4 h-4 mt-1 accent-[#4379EE]"
              />
            </label>
            <label className="flex items-start justify-between gap-4 p-3.5 rounded-[8px] border border-[#E5E7EB] cursor-pointer">
              <div>
                <div className="font-bold text-[13.5px] text-[#202224]">Overtime Tracking</div>
                <p className="text-[12px] text-[#6B7280] mt-0.5">
                  Automatically credit extra hours beyond shift duration toward compensatory time-off.
                </p>
              </div>
              <input
                type="checkbox"
                checked={orgSettings.overtimeEnabled}
                onChange={(e) => updateOrgSettings({ overtimeEnabled: e.target.checked })}
                className="w-4 h-4 mt-1 accent-[#4379EE]"
              />
            </label>
          </Card>
        </div>
      )}

      {/* Correction Request Modal */}
      <Modal
        open={corrModalOpen}
        onClose={() => setCorrModalOpen(false)}
        title="Submit Attendance Correction"
        subtitle="Original recorded timestamps remain preserved in the audit log"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCorrModalOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!corrReason.trim()) {
                  setCorrError('Please provide a clear reason for this correction.');
                  return;
                }
                submitCorrection({
                  employeeId: currentUser.id,
                  employeeName: currentUser.name,
                  department: currentUser.department,
                  date: corrDate,
                  originalCheckIn: '10:05',
                  originalCheckOut: '18:45',
                  requestedCheckIn: corrIn,
                  requestedCheckOut: corrOut,
                  reason: corrReason.trim(),
                });
                setCorrReason('');
                setCorrError('');
                setCorrModalOpen(false);
              }}
            >
              Submit Request
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Date">
            <Input type="date" value={corrDate} onChange={(e) => setCorrDate(e.target.value)} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Requested Check-In">
              <Input type="time" value={corrIn} onChange={(e) => setCorrIn(e.target.value)} />
            </FormField>
            <FormField label="Requested Check-Out">
              <Input type="time" value={corrOut} onChange={(e) => setCorrOut(e.target.value)} />
            </FormField>
          </div>
          <FormField label="Reason" required error={corrError}>
            <Textarea
              rows={3}
              value={corrReason}
              onChange={(e) => {
                setCorrReason(e.target.value);
                setCorrError('');
              }}
              placeholder="e.g., Attended early client review call prior to studio entry."
            />
          </FormField>
        </div>
      </Modal>

      {/* Add Shift Modal */}
      <Modal
        open={shiftModal}
        onClose={() => setShiftModal(false)}
        title="Create Work Shift"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShiftModal(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!shiftName.trim()) return;
                addShift({
                  name: shiftName.trim(),
                  startTime: shiftStart,
                  endTime: shiftEnd,
                  breakMinutes: shiftBreak,
                  graceMinutes: 15,
                  workDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                  assignedEmployeeIds: [],
                });
                setShiftName('');
                setShiftModal(false);
              }}
            >
              Create Shift
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Shift Name" required>
            <Input value={shiftName} onChange={(e) => setShiftName(e.target.value)} placeholder="e.g., US Overlap Evening" />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Start Time"><Input type="time" value={shiftStart} onChange={(e) => setShiftStart(e.target.value)} /></FormField>
            <FormField label="End Time"><Input type="time" value={shiftEnd} onChange={(e) => setShiftEnd(e.target.value)} /></FormField>
          </div>
          <FormField label="Break Duration (minutes)">
            <Input type="number" value={shiftBreak} onChange={(e) => setShiftBreak(Number(e.target.value))} />
          </FormField>
        </div>
      </Modal>
    </div>
  );
};
