import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Calendar,
  CalendarX,
  CheckCircle2,
  Clock,
  IndianRupee,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { ROLE_LABELS } from '../data/seedData';
import { formatDate, formatINR, TODAY_ISO } from '../utils/formatters';
import { DonutChart } from '../components/ui/Charts';
import {
  AnimatedNumber,
  AnimatedStageBar,
  SegmentedPillGroup,
  StaggerContainer,
  StaggerItem,
  UNSTUCK_EASE,
} from '../components/ui/MotionPrimitives';
import { Avatar, Button, Card, Modal, PageHeader, StatusBadge } from '../components/ui/Primitives';

export const DashboardPage: React.FC = () => {
  const {
    currentUser,
    currentRole,
    employees,
    attendance,
    leaveRequests,
    corrections,
    leads,
    deals,
    activities,
    tasks,
    navigate,
    isNewOrg,
  } = useApp();

  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month'>('today');
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [widgets, setWidgets] = useState({
    kpis: true,
    attendanceChart: true,
    pipelineChart: true,
    meetings: true,
    activities: true,
    pendingActions: true,
  });

  const todayAtt = useMemo(() => attendance.filter((a) => a.date === TODAY_ISO), [attendance]);
  const deltaEmployees = Math.max(0, employees.length - 14);
  const deltaCheckedIn = Math.max(0, todayAtt.filter((a) => a.status === 'Present' || a.status === 'Late').length - 11);
  const deltaLeave = Math.max(0, todayAtt.filter((a) => a.status === 'On Leave').length - 1);
  const deltaLeads = Math.max(0, leads.length - 4);
  const deltaOpenDeals = Math.max(0, deals.filter((d) => d.stage !== 'Won' && d.stage !== 'Lost').length - 8);

  const totalStaffCount = isNewOrg ? employees.length : 128 + deltaEmployees;
  const presentCount = isNewOrg
    ? todayAtt.filter((a) => a.status === 'Present' || a.status === 'Late').length
    : 114 + deltaCheckedIn;
  const lateCount = isNewOrg ? todayAtt.filter((a) => a.status === 'Late').length : 4;
  const absentCount = isNewOrg ? todayAtt.filter((a) => a.status === 'Absent').length : 2;
  const onLeaveCount = isNewOrg
    ? todayAtt.filter((a) => a.status === 'On Leave').length
    : 6 + deltaLeave;
  const notCheckedInCount = Math.max(0, totalStaffCount - presentCount - onLeaveCount - absentCount);

  const activeEmployees = isNewOrg
    ? employees.filter((e) => e.status === 'Active').length
    : 124 + deltaEmployees;
  const probationCount = isNewOrg
    ? employees.filter((e) => e.status === 'Probation').length
    : 4;
  const attendancePct = Number(((presentCount / Math.max(1, totalStaffCount)) * 100).toFixed(1));

  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending');
  const pendingCorrections = corrections.filter((c) => c.status === 'Pending');
  const activeLeadsCount = isNewOrg ? leads.length : 84 + deltaLeads;
  const openDeals = deals.filter((d) => d.stage !== 'Won' && d.stage !== 'Lost');
  const openDealsCount = isNewOrg ? openDeals.length : 27 + deltaOpenDeals;
  const wonDeals = deals.filter((d) => d.stage === 'Won');
  const lostDeals = deals.filter((d) => d.stage === 'Lost');
  const livePipelineVal = openDeals.reduce((sum, d) => sum + d.valueINR, 0);
  const pipelineValue = isNewOrg ? livePipelineVal : 4860000 + (livePipelineVal - 4800000);
  const wonValue = isNewOrg
    ? wonDeals.reduce((sum, d) => sum + d.valueINR, 0)
    : 600000 + Math.max(0, wonDeals.reduce((sum, d) => sum + d.valueINR, 0) - 530000);
  const lostValue = lostDeals.reduce((sum, d) => sum + d.valueINR, 0);
  const attentionDealsCount = isNewOrg ? 0 : 4;

  const upcomingMeetings = activities
    .filter((a) => a.type === 'Meeting' && a.status !== 'Completed')
    .slice(0, 3);

  const overdueTasks = tasks.filter((t) => t.status === 'Overdue');
  const myAttendanceToday = todayAtt.find((a) => a.employeeId === currentUser.id);

  const isEmployeeOnly = currentRole === 'employee';
  const isSales = currentRole === 'sales_manager' || currentRole === 'sales_executive';
  const isHR = currentRole === 'hr_admin' || currentRole === 'hr_manager';

  const stageBars = useMemo(() => {
    if (isNewOrg) {
      const stages = [
        { key: 'New', color: '#3C77C5', text: 'var(--color-text-primary)' },
        { key: 'Qualified', color: '#4379EE', text: 'var(--color-text-primary)' },
        { key: 'Proposal', color: '#2D60D3', text: 'var(--color-text-primary)' },
        { key: 'Negotiation', color: '#9D6D28', text: 'var(--color-text-primary)' },
        { key: 'Won', color: '#16A36A', text: 'var(--color-on-success-soft)' },
      ] as const;
      return stages.map((st) => {
        const list = deals.filter((d) => d.stage === st.key);
        const val = list.reduce((sum, d) => sum + d.valueINR, 0);
        return {
          label: `${st.key} (${list.length})`,
          valueLabel: formatINR(val),
          percent: val > 0 ? Math.max(8, Math.round((val / Math.max(1, pipelineValue)) * 100)) : 0,
          barColor: st.color,
          textColor: st.text,
        };
      });
    }
    const stages = [
      { key: 'New', count: 8, val: 620000, pct: 42, color: '#3C77C5', text: 'var(--color-text-primary)' },
      { key: 'Qualified', count: 7, val: 1140000, pct: 76, color: '#4379EE', text: 'var(--color-text-primary)' },
      { key: 'Proposal', count: 6, val: 1480000, pct: 94, color: '#2D60D3', text: 'var(--color-text-primary)' },
      { key: 'Negotiation', count: 4, val: 1020000, pct: 68, color: '#9D6D28', text: 'var(--color-text-primary)' },
      { key: 'Won', count: 2, val: 600000, pct: 40, color: '#16A36A', text: 'var(--color-on-success-soft)' },
    ] as const;
    return stages.map((st) => ({
      label: `${st.key} (${st.count})`,
      valueLabel: formatINR(st.val),
      percent: st.pct,
      barColor: st.color,
      textColor: st.text,
    }));
  }, [deals, isNewOrg, pipelineValue]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle={`Here's what's happening across ${isSales ? 'your sales pipeline' : 'your organization'} today.`}
        badge={<StatusBadge label={ROLE_LABELS[currentRole]} tone="info" showIcon={false} />}
        actions={
          <>
            <SegmentedPillGroup
              ariaLabel="Dashboard timeframe"
              value={dateRange}
              onChange={setDateRange}
              options={[
                { id: 'today', label: 'Today' },
                { id: 'week', label: 'This Week' },
                { id: 'month', label: 'This Month' },
              ]}
            />
            <Button
              variant="secondary"
              iconLeft={<SlidersHorizontal className="w-4 h-4 text-[#6B7280]" />}
              onClick={() => setCustomizeOpen(true)}
            >
              Customize Dashboard
            </Button>
          </>
        }
      />

      {/* Quick Employee Personal Banner for Employee role */}
      {isEmployeeOnly && (
        <Card className="bg-[#EEF0FF]/45 border-[#BFDBFE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Avatar name={currentUser.name} gender={currentUser.gender} initials={currentUser.initials} color={currentUser.avatarColor} size="lg" />
            <div>
              <div className="text-[16px] font-bold text-[#202224]">
                Good morning, {currentUser.name.split(' ')[0]}
              </div>
              <div className="text-[13px] text-[#6B7280]">
                Shift: <strong className="text-[#202224]">{currentUser.shiftName}</strong> · Today's Status:{' '}
                <StatusBadge label={myAttendanceToday?.status ?? 'Not Checked In'} className="ml-1" />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Button variant="secondary" onClick={() => navigate('apply-leave')}>
              Apply for Leave
            </Button>
            <Button onClick={() => navigate('my-attendance')}>
              {myAttendanceToday?.checkIn ? 'Manage Check-In' : 'Check In'}
            </Button>
          </div>
        </Card>
      )}

      {/* 6 KPI Cards matching Stitch 3x2 grid with bottom border-t strip */}
      {widgets.kpis && (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
          {!isSales && (
            <StaggerItem>
              <Card className="flex flex-col justify-between gap-3 h-full" onClick={() => navigate('employees')}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] text-[#6B7280]">Total Employees</p>
                    <p className="text-[30px] leading-[36px] tracking-[-0.5px] font-bold text-[#202224] tabular-nums mt-1">
                      <AnimatedNumber value={totalStaffCount} />
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-[10px] bg-[#EEF0FF] text-[#1157CB] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E5E7EB]">
                  <span className="text-[12.5px] text-[#6B7280]">
                    {activeEmployees} active · {probationCount} probation
                  </span>
                  <span className="px-2 py-0.5 rounded-[6px] bg-[#EBF9F3] text-[#005232] text-[12px] font-semibold tabular-nums">
                    +6.7%
                  </span>
                </div>
              </Card>
            </StaggerItem>
          )}

          {!isSales && (
            <StaggerItem>
              <Card className="flex flex-col justify-between gap-3 h-full" onClick={() => navigate('attendance')}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] text-[#6B7280]">Present Today</p>
                    <div className="flex items-baseline gap-2 mt-1">
                      <p className="text-[30px] leading-[36px] tracking-[-0.5px] font-bold text-[#202224] tabular-nums">
                        <AnimatedNumber value={presentCount} />
                      </p>
                      <span className="text-[12.5px] font-semibold text-[#005232] tabular-nums">{attendancePct}%</span>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-[10px] bg-[#EBF9F3] text-[#005232] flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 pt-2.5 border-t border-[#E5E7EB]">
                  <div className="w-full h-1.5 bg-[#F8FAFC] rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-[#16A36A] rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${attendancePct}%` }}
                      transition={{ duration: 0.7, ease: UNSTUCK_EASE }}
                    />
                  </div>
                  <span className="text-[12.5px] text-[#6B7280]">
                    {formatDate(TODAY_ISO)} · {lateCount} late · {notCheckedInCount} pending
                  </span>
                </div>
              </Card>
            </StaggerItem>
          )}

          <StaggerItem>
            <Card className="flex flex-col justify-between gap-3 h-full" onClick={() => navigate('leave-approvals')}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13px] text-[#6B7280]">On Leave</p>
                  <p className="text-[30px] leading-[36px] tracking-[-0.5px] font-bold text-[#202224] tabular-nums mt-1">
                    <AnimatedNumber value={onLeaveCount} />
                  </p>
                </div>
                <div className="w-10 h-10 rounded-[10px] bg-[#FFF7EB] text-[#643F00] flex items-center justify-center shrink-0">
                  <CalendarX className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E5E7EB]">
                <span className="text-[12.5px] text-[#6B7280]">4 planned · 2 sick leave</span>
                <span className="px-2 py-0.5 rounded-[6px] bg-[#FFF7EB] text-[#643F00] text-[12px] font-semibold tabular-nums">
                  {pendingLeaves.length + 1} pending
                </span>
              </div>
            </Card>
          </StaggerItem>

          {!isEmployeeOnly && !isHR && (
            <StaggerItem>
              <Card className="flex flex-col justify-between gap-3 h-full" onClick={() => navigate('leads')}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] text-[#6B7280]">Active Leads</p>
                    <p className="text-[30px] leading-[36px] tracking-[-0.5px] font-bold text-[#202224] tabular-nums mt-1">
                      <AnimatedNumber value={activeLeadsCount} />
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-[10px] bg-[#EBF1FF] text-[#004788] flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E5E7EB]">
                  <span className="text-[12.5px] text-[#6B7280]">
                    19 new leads this month
                  </span>
                  <span className="px-2 py-0.5 rounded-[6px] bg-[#EBF9F3] text-[#005232] text-[12px] font-semibold tabular-nums">
                    +14.2%
                  </span>
                </div>
              </Card>
            </StaggerItem>
          )}

          {!isEmployeeOnly && !isHR && (
            <StaggerItem>
              <Card className="flex flex-col justify-between gap-3 h-full" onClick={() => navigate('deals')}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] text-[#6B7280]">Open Deals</p>
                    <p className="text-[30px] leading-[36px] tracking-[-0.5px] font-bold text-[#202224] tabular-nums mt-1">
                      <AnimatedNumber value={openDealsCount} />
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-[10px] bg-[#EEF0FF] text-[#1157CB] flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E5E7EB]">
                  <span className="text-[12.5px] text-[#6B7280]">Weighted win prob. 62%</span>
                  <span className="px-2 py-0.5 rounded-[6px] bg-[#FEF1F1] text-[#8C161F] text-[12px] font-semibold tabular-nums whitespace-nowrap">
                    {attentionDealsCount} at risk
                  </span>
                </div>
              </Card>
            </StaggerItem>
          )}

          {!isEmployeeOnly && !isHR && (
            <StaggerItem>
              <Card className="flex flex-col justify-between gap-3 h-full" onClick={() => navigate('crm-overview')}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] text-[#6B7280]">
                      Sales Pipeline Value ({dateRange === 'today' ? 'Active' : dateRange === 'week' ? 'This Week' : 'This Month'})
                    </p>
                    <p className="text-[30px] leading-[36px] tracking-[-0.5px] font-bold text-[#202224] tabular-nums mt-1">
                      <AnimatedNumber value={pipelineValue} formatter={(n) => formatINR(Math.round(n))} />
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-[10px] bg-[#EBF9F3] text-[#005232] flex items-center justify-center shrink-0">
                    <IndianRupee className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E5E7EB]">
                  <span className="text-[12.5px] text-[#6B7280]">{formatINR(wonValue)} won this month</span>
                  <span className="px-2 py-0.5 rounded-[6px] bg-[#EBF9F3] text-[#005232] text-[12px] font-semibold tabular-nums">
                    +18.4%
                  </span>
                </div>
              </Card>
            </StaggerItem>
          )}
        </StaggerContainer>
      )}

      {/* Middle Row: Attendance Overview (5 cols) + Sales Pipeline Overview (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {widgets.attendanceChart && !isSales && (
          <Card className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[17px] font-semibold text-[#202224]">Attendance Overview</h2>
                <p className="text-[12.5px] text-[#6B7280]">{formatDate(TODAY_ISO)} · {totalStaffCount} total staff</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('attendance')}
                className="text-[12.5px] font-semibold text-[#2D60D3] hover:underline cursor-pointer"
              >
                View Attendance
              </button>
            </div>
            <DonutChart
              centerValue={`${attendancePct}%`}
              centerLabel="Present"
              size={148}
              segments={[
                { label: 'Present', value: presentCount, color: '#16A36A' },
                { label: 'On Leave', value: onLeaveCount, color: '#3C77C5' },
                { label: 'Late Arrival', value: lateCount, color: '#9D6D28' },
                { label: 'Absent', value: absentCount, color: '#DC5252' },
                { label: 'Not Checked In', value: notCheckedInCount, color: '#D1D5DB' },
              ]}
            />
          </Card>
        )}

        {widgets.pipelineChart && !isEmployeeOnly && !isHR && (
          <Card className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[17px] font-semibold text-[#202224]">Sales Pipeline Overview</h2>
                <p className="text-[12.5px] text-[#6B7280]">
                  Active deals by stage · {formatINR(pipelineValue)} total
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('deals')}
                className="text-[12.5px] font-semibold text-[#2D60D3] hover:underline cursor-pointer"
              >
                Open Pipeline
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {stageBars.map((sb, i) => (
                <AnimatedStageBar
                  key={sb.label}
                  label={sb.label}
                  valueLabel={sb.valueLabel}
                  percent={sb.percent}
                  barColor={sb.barColor}
                  textColor={sb.textColor}
                  delay={i * 0.06}
                  onClick={() => navigate('deals')}
                />
              ))}
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-[#E5E7EB] text-[12.5px]">
              <span className="text-[#6B7280]">
                Closed Lost this month: {lostDeals.length} deal ({formatINR(lostValue)})
              </span>
              <span className="font-semibold text-[#202224] tabular-nums">Avg. cycle: 18 days</span>
            </div>
          </Card>
        )}
      </div>

      {/* Bottom Row: 3 balanced 4-col panels matching Stitch */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {widgets.meetings && (
          <Card className="lg:col-span-4 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-[#202224]">Upcoming Meetings</h2>
              <button
                type="button"
                onClick={() => navigate('crm-calendar')}
                className="text-[12.5px] font-semibold text-[#2D60D3] hover:underline cursor-pointer"
              >
                Calendar
              </button>
            </div>
            <ul className="divide-y divide-[#E5E7EB]">
              {upcomingMeetings.map((m) => {
                const assignee = employees.find((e) => e.id === m.assignedEmployeeId);
                const onLeaveConflict = assignee?.status === 'On Leave';
                return (
                  <li key={m.id} className="py-3 first:pt-0 last:pb-0 flex flex-col gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13px] font-semibold text-[#202224]">{m.title}</p>
                      <StatusBadge label={onLeaveConflict ? 'Leave Conflict' : m.status} tone={onLeaveConflict ? 'warning' : 'info'} showIcon={false} />
                    </div>
                    <p className="text-[12.5px] text-[#6B7280]">
                      {m.companyName ?? m.relatedName} · {formatDate(m.dueDate)}, {m.dueTime ?? '11:00'}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <div className="flex items-center gap-1.5">
                        <Avatar name={m.assignedEmployeeName} gender={assignee?.gender} initials={assignee?.initials ?? 'U'} color={assignee?.avatarColor} size="xs" />
                        <span className="text-[11.5px] text-[#6B7280]">{m.assignedEmployeeName}</span>
                      </div>
                      {onLeaveConflict && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#643F00]">
                          <AlertTriangle className="w-3 h-3" /> On Leave
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}

        {widgets.activities && (
          <Card className="lg:col-span-4 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-[#202224]">Recent Activities</h2>
              <button
                type="button"
                onClick={() => navigate('activities')}
                className="text-[12.5px] font-semibold text-[#2D60D3] hover:underline cursor-pointer"
              >
                All Activity
              </button>
            </div>
            <ul className="space-y-3.5">
              {[
                {
                  title: 'New lead created:',
                  detail: 'Meera Krishnan (Vayu Mobility Pvt Ltd)',
                  meta: '12 mins ago · Assigned to Vikramaditya Rao',
                  icon: UserPlus,
                  bg: 'bg-[#EBF1FF] text-[#004788]',
                },
                {
                  title: 'Deal won:',
                  detail: 'NavaPay Onboarding Flow (₹5,30,000)',
                  meta: '08 Dec 2026 · Aarav Mehta',
                  icon: CheckCircle2,
                  bg: 'bg-[#EBF9F3] text-[#005232]',
                },
                {
                  title: 'Attendance pulse:',
                  detail: `${presentCount} team members checked in`,
                  meta: 'Today · Indiranagar Studio',
                  icon: Clock,
                  bg: 'bg-[#EEF0FF] text-[#1157CB]',
                },
                {
                  title: 'Leave request:',
                  detail: 'Ananya Sharma submitted Casual Leave (2d)',
                  meta: '11–12 Dec 2026 · Pending HR review',
                  icon: Calendar,
                  bg: 'bg-[#FFF7EB] text-[#643F00]',
                },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${item.bg}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] text-[#202224]">
                        <span className="font-semibold">{item.title}</span> {item.detail}
                      </p>
                      <p className="text-[11.5px] text-[#6B7280]">{item.meta}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}

        {widgets.pendingActions && (
          <Card className="lg:col-span-4 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-[#202224]">Pending Actions</h2>
              <StatusBadge
                label={`${pendingLeaves.length + pendingCorrections.length + overdueTasks.length} items`}
                tone="warning"
                showIcon={false}
              />
            </div>
            <div className="space-y-2.5">
              {pendingLeaves.slice(0, 2).map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => navigate('leave-approvals')}
                  className="w-full text-left p-3 rounded-[8px] border border-[#E5E7EB] hover:border-[#4379EE] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#202224]">
                      <Avatar name={lv.employeeName} size="xs" />
                      Leave · {lv.employeeName}
                    </span>
                    <StatusBadge label="Pending" showIcon={false} />
                  </div>
                  <div className="text-[12px] text-[#6B7280] mt-0.5 pl-8">
                    {lv.leaveType} ({lv.days}d) · {formatDate(lv.startDate)}
                  </div>
                </button>
              ))}

              {pendingCorrections.slice(0, 1).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => navigate('attendance-corrections')}
                  className="w-full text-left p-3 rounded-[8px] border border-[#E5E7EB] hover:border-[#4379EE] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#202224]">
                      <Avatar name={c.employeeName} size="xs" />
                      Correction · {c.employeeName}
                    </span>
                    <StatusBadge label="Pending" showIcon={false} />
                  </div>
                  <div className="text-[12px] text-[#6B7280] mt-0.5 pl-8">
                    {formatDate(c.date)} · Requested <span className="font-mono-code">{c.requestedCheckIn}</span>
                  </div>
                </button>
              ))}

              {overdueTasks.slice(0, 1).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => navigate('tasks')}
                  className="w-full text-left p-3 rounded-[8px] border border-[var(--color-error-border)] bg-[var(--color-error-soft)] hover:opacity-95 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#202224]">
                      <Avatar name={t.assignedEmployeeName} size="xs" />
                      {t.title}
                    </span>
                    <StatusBadge label="Overdue" showIcon={false} />
                  </div>
                  <div className="text-[12px] text-[#6B7280] mt-0.5 pl-8">
                    Assigned: {t.assignedEmployeeName} · Due {formatDate(t.dueDate)}
                  </div>
                </button>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Customize Dashboard Modal */}
      <Modal
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        title="Customize Dashboard Widgets"
        subtitle="Choose which sections appear on your primary workspace"
        footer={<Button onClick={() => setCustomizeOpen(false)}>Done</Button>}
      >
        <div className="space-y-2.5">
          {[
            { key: 'kpis', label: 'Key Performance Indicators (KPI Row)' },
            { key: 'attendanceChart', label: 'Attendance Distribution Chart' },
            { key: 'pipelineChart', label: 'Sales Pipeline Stage Bars' },
            { key: 'meetings', label: 'Upcoming Meetings & Schedule Conflicts' },
            { key: 'activities', label: 'Recent Organization Activities' },
            { key: 'pendingActions', label: 'Pending Approvals & Overdue Tasks' },
          ].map((w) => {
            const k = w.key as keyof typeof widgets;
            return (
              <label
                key={w.key}
                className="flex items-center justify-between p-3 rounded-[8px] border border-[#E5E7EB] cursor-pointer hover:bg-[#F8FAFC]"
              >
                <span className="text-[13px] font-semibold text-[#202224]">{w.label}</span>
                <input
                  type="checkbox"
                  checked={widgets[k]}
                  onChange={() => setWidgets((prev) => ({ ...prev, [k]: !prev[k] }))}
                  className="w-4 h-4 accent-[#2D60D3]"
                />
              </label>
            );
          })}
        </div>
      </Modal>
    </div>
  );
};
