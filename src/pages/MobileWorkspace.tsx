import React, { useEffect, useState } from 'react';
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  Coffee,
  Fingerprint,
  Home,
  LogIn,
  LogOut,
  Monitor,
  Plus,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { LeaveType } from '../types';
import { diffDaysInclusive, formatDate, formatMinutes, TODAY_ISO } from '../utils/formatters';
import { Avatar, Button, FormField, Input, Select, StatusBadge, Textarea } from '../components/ui/Primitives';
import { UnstuckLogo } from '../components/ui/UnstuckLogo';
import { LivePulseBeacon, ShiftRadialGauge, UNSTUCK_EASE, UNSTUCK_SPRING } from '../components/ui/MotionPrimitives';

/* =========================================================
   GROUP I — STITCH MOBILE EMPLOYEE WORKSPACE (59-64)
   ========================================================= */
export const MobileWorkspacePage: React.FC = () => {
  const {
    currentUser,
    attendance,
    leaveBalances,
    leaveRequests,
    notifications,
    tasks,
    checkInToday,
    startBreakToday,
    endBreakToday,
    checkOutToday,
    applyLeave,
    updateTaskStatus,
    markNotificationRead,
    setMobilePreview,
    navigate,
  } = useApp();

  const [tab, setTab] = useState<'home' | 'attendance' | 'history' | 'leave' | 'notifications' | 'tasks'>('home');
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const [leaveType, setLeaveType] = useState<LeaveType>('Casual Leave');
  const [startDate, setStartDate] = useState('2026-12-18');
  const [endDate, setEndDate] = useState('2026-12-18');
  const [reason, setReason] = useState('');

  const myToday = attendance.find((a) => a.employeeId === currentUser.id && a.date === TODAY_ISO);
  const myHistory = attendance.filter((a) => a.employeeId === currentUser.id);
  const myBal = leaveBalances.find((b) => b.employeeId === currentUser.id) ??
    leaveBalances[0] ?? {
      employeeId: currentUser.id,
      balances: {
        'Casual Leave': { total: 12, used: 0, pending: 0 },
        'Sick Leave': { total: 8, used: 0, pending: 0 },
        'Earned Leave': { total: 15, used: 0, pending: 0 },
        'Paid Leave': { total: 5, used: 0, pending: 0 },
        'Unpaid Leave': { total: 0, used: 0, pending: 0 },
      },
    };
  const myTasks = tasks.filter((t) => t.assignedEmployeeId === currentUser.id || t.status !== 'Completed');
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const state: 'before' | 'working' | 'break' | 'completed' = !myToday?.checkIn
    ? 'before'
    : myToday.checkOut
    ? 'completed'
    : myToday.onBreak
    ? 'break'
    : 'working';

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#202224]">Mobile Employee Workspace (430px)</h1>
          <p className="text-[12.5px] text-[#6B7280]">
            Stitch-aligned mobile experience for employee punch-in, leave requests, notifications, and daily tasks
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          iconLeft={<Monitor className="w-4 h-4" />}
          onClick={() => {
            setMobilePreview(false);
            navigate('dashboard');
          }}
        >
          Return to Desktop View
        </Button>
      </div>

      {/* Screen Switcher Pills */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'home', label: '59. Mobile Dashboard' },
          { id: 'attendance', label: '60. Check-In / Out' },
          { id: 'history', label: '61. History' },
          { id: 'leave', label: '62. Leave Request' },
          { id: 'notifications', label: '63. Notifications' },
          { id: 'tasks', label: '64. Tasks & Activities' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-3 py-1.5 rounded-[8px] text-[12px] font-semibold cursor-pointer transition-colors ${
              tab === item.id ? 'bg-[#2D60D3] text-white' : 'bg-white border border-[#E5E7EB] text-[#6B7280] hover:text-[#202224]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Centered 430px Mobile Device Frame matching Stitch */}
      <div className="flex justify-center py-2">
        <div className="w-full max-w-[430px] bg-[#F5F6FA] border-[6px] border-[#202224] rounded-[32px] shadow-2xl overflow-hidden flex flex-col h-[760px]">
          {/* Stitch Mobile Top Bar (h-14) */}
          <div className="h-14 bg-white px-4 border-b border-[#E5E7EB] flex items-center justify-between shrink-0">
            <UnstuckLogo size="sm" />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTab('notifications')}
                aria-label="Notifications"
                className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#202224] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C93B3B]" />}
              </button>
              <Avatar name={currentUser.name} gender={currentUser.gender} initials={currentUser.initials} color={currentUser.avatarColor} size="sm" />
            </div>
          </div>

          {/* Mobile Screen Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: UNSTUCK_EASE }}
              className="space-y-4"
            >
                {tab === 'home' && (
                  <>
                    <div>
                      <h2 className="text-[22px] font-bold text-[#202224]">
                        Good morning, {currentUser.name.split(' ')[0]}
                      </h2>
                      <p className="text-[12.5px] text-[#6B7280]">
                        Thu, {formatDate(TODAY_ISO)} · {currentUser.department} ({currentUser.empCode})
                      </p>
                    </div>

                    {/* Live Attendance Card */}
                    <div className="bg-white rounded-[12px] p-4 border border-[#E5E7EB] shadow-[0_1px_2px_rgba(32,34,36,0.04)] space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-[10.5px] font-semibold text-[#6B7280] uppercase tracking-wider">Today's Shift</div>
                          <div className="text-[14px] font-semibold text-[#202224] tabular-nums">{currentUser.shiftName}</div>
                        </div>
                        <div className="inline-flex items-center gap-1.5">
                          <LivePulseBeacon
                            tone={state === 'working' ? 'success' : state === 'break' ? 'warning' : 'neutral'}
                            active={state === 'working' || state === 'break'}
                          />
                          <StatusBadge
                            label={
                              state === 'before'
                                ? 'Not Checked In'
                                : state === 'break'
                                ? 'On Break'
                                : state === 'completed'
                                ? 'Completed'
                                : 'Checked In'
                            }
                            showIcon={false}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB]">
                        <div>
                          <div className="text-[11px] text-[#6B7280]">
                            Check-in at <span className="font-mono-code text-[#202224]">{myToday?.checkIn ?? '—'}</span>
                          </div>
                          <div className="text-[24px] font-bold text-[#202224] tabular-nums">
                            {formatMinutes(myToday?.workingMinutes ?? 0)}
                          </div>
                        </div>
                        <Button size="sm" onClick={() => setTab('attendance')}>
                          Manage Punch
                        </Button>
                      </div>
                    </div>

                    {/* 2-col Quick Actions */}
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setTab('leave')}
                        className="bg-white p-3 rounded-[12px] border border-[#E5E7EB] hover:border-[#4379EE] flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <span className="w-9 h-9 rounded-[8px] bg-[#EEF0FF] text-[#1157CB] flex items-center justify-center shrink-0">
                          <CalendarDays className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="text-[12.5px] font-semibold text-[#202224]">Apply Leave</div>
                          <div className="text-[11px] text-[#6B7280] tabular-nums">
                            {myBal.balances['Casual Leave'].total - myBal.balances['Casual Leave'].used}d left
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTab('history')}
                        className="bg-white p-3 rounded-[12px] border border-[#E5E7EB] hover:border-[#4379EE] flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <span className="w-9 h-9 rounded-[8px] bg-[#EBF1FF] text-[#004788] flex items-center justify-center shrink-0">
                          <Fingerprint className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="text-[12.5px] font-semibold text-[#202224]">Attendance Log</div>
                          <div className="text-[11px] text-[#6B7280] tabular-nums">96% this mo.</div>
                        </div>
                      </button>
                    </div>

                    {/* My Tasks Today */}
                    <div className="bg-white rounded-[12px] p-4 border border-[#E5E7EB] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[15px] font-semibold text-[#202224]">My Tasks Today</span>
                        <button type="button" onClick={() => setTab('tasks')} className="text-[12px] font-semibold text-[#2D60D3] cursor-pointer">
                          View All
                        </button>
                      </div>
                      <div className="divide-y divide-[#E5E7EB]">
                        {myTasks.slice(0, 2).map((t) => (
                          <div key={t.id} className="py-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[13px] font-semibold text-[#202224] truncate">{t.title}</div>
                              <div className="text-[11px] text-[#6B7280]">{t.relatedName ?? 'Operations'} · {formatDate(t.dueDate)}</div>
                            </div>
                            <StatusBadge label={t.priority} showIcon={false} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {tab === 'attendance' && (
                  <div className="space-y-4">
                    <div className="bg-white rounded-[12px] p-5 border border-[#E5E7EB] shadow-[0_1px_2px_rgba(32,34,36,0.04)] text-center space-y-4">
                      <div className="flex justify-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[6px] bg-[#EBF9F3] text-[#005232] text-[12px] font-semibold">
                          <LivePulseBeacon
                            tone={state === 'working' || state === 'completed' ? 'success' : state === 'break' ? 'warning' : 'neutral'}
                            active={state === 'working' || state === 'break'}
                          />
                          {state === 'before'
                            ? 'Not Checked In'
                            : state === 'break'
                            ? 'On Break'
                            : state === 'completed'
                            ? 'Completed'
                            : `Checked In · ${currentUser.workLocation}`}
                        </div>
                      </div>

                      <div>
                        <div className="text-[28px] font-bold text-[#202224] tabular-nums">
                          {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </div>
                        <div className="text-[12.5px] text-[#6B7280] mt-0.5">Thursday, {formatDate(TODAY_ISO)}</div>
                      </div>

                      <div className="flex justify-center">
                        <ShiftRadialGauge minutesWorked={myToday?.workingMinutes ?? 0} status={state} size={104} label="Shift" />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[#E5E7EB] text-left">
                        <div className="p-2.5 rounded-[8px] bg-[#F8FAFC]">
                          <div className="text-[10.5px] font-semibold text-[#6B7280] uppercase">Punch In</div>
                          <div className="font-mono-code text-[14px] font-medium text-[#202224] tabular-nums mt-0.5">
                            {myToday?.checkIn ?? '—'}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-[8px] bg-[#F8FAFC]">
                          <div className="text-[10.5px] font-semibold text-[#6B7280] uppercase">Worked</div>
                          <div className="font-mono-code text-[14px] font-medium text-[#202224] tabular-nums mt-0.5">
                            {formatMinutes(myToday?.workingMinutes ?? 0)}
                          </div>
                        </div>
                      </div>

                      <AnimatePresence mode="wait">
                        <motion.div
                          key={state}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={UNSTUCK_SPRING}
                          className="space-y-2"
                        >
                          {state === 'before' && (
                            <Button
                              size="lg"
                              className="w-full h-12"
                              iconLeft={<LogIn className="w-4 h-4" />}
                              onClick={() => checkInToday(currentUser.id, currentUser.workLocation)}
                            >
                              Check In Now
                            </Button>
                          )}
                          {state === 'working' && (
                            <>
                              <Button
                                size="lg"
                                variant="secondary"
                                className="w-full"
                                iconLeft={<Coffee className="w-4 h-4 text-[#9D6D28]" />}
                                onClick={() => startBreakToday(currentUser.id)}
                              >
                                Start Break
                              </Button>
                              <Button
                                size="lg"
                                variant="destructive"
                                className="w-full"
                                iconLeft={<LogOut className="w-4 h-4" />}
                                onClick={() => checkOutToday(currentUser.id)}
                              >
                                Check Out Now
                              </Button>
                            </>
                          )}
                          {state === 'break' && (
                            <Button
                              size="lg"
                              className="w-full h-12"
                              iconLeft={<CheckCircle2 className="w-4 h-4" />}
                              onClick={() => endBreakToday(currentUser.id)}
                            >
                              End Break
                            </Button>
                          )}
                          {state === 'completed' && (
                            <div className="p-3 rounded-[8px] bg-[#EBF9F3] text-[#005232] text-[12.5px] font-semibold">
                              Checked out at {myToday?.checkOut} · {formatMinutes(myToday?.workingMinutes ?? 0)}
                            </div>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* Stitch Session Details Card */}
                    <div className="bg-white rounded-[12px] p-4 border border-[#E5E7EB] space-y-2.5">
                      <div className="text-[15px] font-semibold text-[#202224]">Session Details</div>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-[#6B7280]">Work Mode</span>
                        <StatusBadge label={currentUser.workLocation} tone="info" showIcon={false} />
                      </div>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-[#6B7280]">Assigned Shift</span>
                        <span className="font-semibold text-[#202224]">{currentUser.shiftName}</span>
                      </div>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-[#6B7280]">Break Logged</span>
                        <span className="font-semibold text-[#202224] tabular-nums">{myToday?.breakMinutes ?? 0} mins</span>
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'history' && (
                  <div className="space-y-2.5">
                    <div className="text-[15px] font-semibold text-[#202224]">Attendance History</div>
                    {myHistory.map((h) => (
                      <div key={h.id} className="bg-white p-3.5 rounded-[12px] border border-[#E5E7EB] flex items-center justify-between">
                        <div>
                          <div className="text-[13px] font-semibold text-[#202224]">{formatDate(h.date)}</div>
                          <div className="font-mono-code text-[11.5px] text-[#6B7280] tabular-nums">
                            {h.checkIn ?? '—'} → {h.checkOut ?? '—'} · {formatMinutes(h.workingMinutes)}
                          </div>
                        </div>
                        <StatusBadge label={h.status} showIcon={false} />
                      </div>
                    ))}
                  </div>
                )}

                {tab === 'leave' && (
                  <div className="space-y-4">
                    <div className="bg-white p-4 rounded-[12px] border border-[#E5E7EB] space-y-3">
                      <div className="text-[15px] font-semibold text-[#202224]">Apply for Leave</div>
                      <FormField label="Leave Type">
                        <Select
                          value={leaveType}
                          onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                        >
                          <option value="Casual Leave">Casual Leave</option>
                          <option value="Sick Leave">Sick Leave</option>
                          <option value="Earned Leave">Earned Leave</option>
                        </Select>
                      </FormField>
                      <div className="grid grid-cols-2 gap-2">
                        <FormField label="Start"><Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></FormField>
                        <FormField label="End"><Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></FormField>
                      </div>
                      <FormField label="Reason">
                        <Textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Brief handoff note..." />
                      </FormField>
                      <Button
                        className="w-full"
                        iconLeft={<Plus className="w-4 h-4" />}
                        onClick={() => {
                          if (!reason.trim()) return;
                          applyLeave({
                            employeeId: currentUser.id,
                            employeeName: currentUser.name,
                            department: currentUser.department,
                            leaveType,
                            startDate,
                            endDate,
                            days: Math.max(1, diffDaysInclusive(startDate, endDate)),
                            halfDay: false,
                            reason: reason.trim(),
                          });
                          setReason('');
                        }}
                      >
                        Submit Request
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <div className="text-[13px] font-semibold text-[#202224]">Recent Requests</div>
                      {leaveRequests.slice(0, 3).map((l) => (
                        <div key={l.id} className="bg-white p-3 rounded-[10px] border border-[#E5E7EB] flex justify-between items-center">
                          <div>
                            <div className="text-[12.5px] font-semibold">{l.leaveType} ({l.days}d)</div>
                            <div className="text-[11px] text-[#6B7280]">{formatDate(l.startDate)}</div>
                          </div>
                          <StatusBadge label={l.status} showIcon={false} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === 'notifications' && (
                  <div className="space-y-2.5">
                    <div className="text-[15px] font-semibold text-[#202224]">Notifications</div>
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={`p-3 rounded-[12px] border cursor-pointer ${
                          n.read ? 'bg-white border-[#E5E7EB]' : 'bg-[#EEF0FF]/60 border-[#BFDBFE]'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <StatusBadge label={n.category} showIcon={false} />
                          <span className="text-[10.5px] text-[#6B7280]">{n.timestamp}</span>
                        </div>
                        <div className="text-[12.5px] font-semibold text-[#202224] mt-1">{n.title}</div>
                        <div className="text-[11.5px] text-[#6B7280] mt-0.5">{n.message}</div>
                      </div>
                    ))}
                  </div>
                )}

                {tab === 'tasks' && (
                  <div className="space-y-2.5">
                    <div className="text-[15px] font-semibold text-[#202224]">My Tasks & Activities</div>
                    {myTasks.map((t) => (
                      <div key={t.id} className="bg-white p-3.5 rounded-[12px] border border-[#E5E7EB] space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <div className="text-[13px] font-semibold text-[#202224]">{t.title}</div>
                          <StatusBadge label={t.status} showIcon={false} />
                        </div>
                        <div className="flex items-center gap-1.5 text-[11.5px] text-[#6B7280]">
                          <Avatar name={t.assignedEmployeeName} size="xs" />
                          <span>{t.assignedEmployeeName} · Due {formatDate(t.dueDate)}</span>
                        </div>
                        {t.status !== 'Completed' && (
                          <Button size="sm" variant="secondary" className="w-full" onClick={() => updateTaskStatus(t.id, 'Completed')}>
                            Mark Completed
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
          </div>

          {/* Stitch 4-Item Mobile Bottom Navigation (h-16) */}
          <div className="bg-white border-t border-[#E5E7EB] h-16 grid grid-cols-4 shrink-0">
            {[
              { id: 'home', label: 'Home', icon: Home },
              { id: 'attendance', label: 'Check-In', icon: Fingerprint },
              { id: 'leave', label: 'Leave', icon: CalendarDays },
              { id: 'tasks', label: 'Tasks', icon: CheckSquare },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as typeof tab)}
                  className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
                    active ? 'text-[#2D60D3]' : 'text-[#6B7280]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
