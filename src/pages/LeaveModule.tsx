import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, MessageSquare, Plus, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LeaveRequest, LeaveType } from '../types';
import { diffDaysInclusive, formatDate, TODAY_ISO } from '../utils/formatters';
import {
  Avatar,
  Button,
  Card,
  FormField,
  Input,
  Modal,
  PageHeader,
  Select,
  StatusBadge,
  Tabs,
  Textarea,
} from '../components/ui/Primitives';

/* =========================================================
   LEAVE MANAGEMENT MODULE (GROUP E: 28-33)
   ========================================================= */
export const LeaveModulePage: React.FC = () => {
  const {
    activePage,
    currentUser,
    leaveRequests,
    leaveBalances,
    holidays,
    hasPermission,
    applyLeave,
    reviewLeave,
  } = useApp();

  const resolvedTab = useMemo(() => {
    if (activePage === 'apply-leave') return 'apply';
    if (activePage === 'leave-approvals') return 'approvals';
    if (activePage === 'leave-calendar') return 'calendar';
    if (activePage === 'leave-settings') return 'settings';
    return 'overview';
  }, [activePage]);

  const [tab, setTab] = useState(resolvedTab);
  useEffect(() => setTab(resolvedTab), [resolvedTab]);

  // Apply Leave Form State
  const [leaveType, setLeaveType] = useState<LeaveType>('Casual Leave');
  const [startDate, setStartDate] = useState('2026-12-16');
  const [endDate, setEndDate] = useState('2026-12-17');
  const [halfDay, setHalfDay] = useState(false);
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState('');

  // Approval Action Modal
  const [reviewTarget, setReviewTarget] = useState<{
    req: LeaveRequest;
    decision: 'Approved' | 'Rejected' | 'Clarification Requested';
  } | null>(null);
  const [reviewNote, setReviewNote] = useState('');

  const canApprove = hasPermission('leave', 'approve');
  const canManage = hasPermission('leave', 'manage');

  const myBalance = leaveBalances.find((b) => b.employeeId === currentUser.id) ??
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
  const calculatedDays = halfDay ? 0.5 : diffDaysInclusive(startDate, endDate);

  const pendingList = leaveRequests.filter((l) => l.status === 'Pending');
  const approvedList = leaveRequests.filter((l) => l.status === 'Approved');
  const rejectedList = leaveRequests.filter((l) => l.status === 'Rejected');

  const handleSubmitLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (calculatedDays <= 0) {
      setFormError('End date must be on or after start date.');
      return;
    }
    if (!reason.trim()) {
      setFormError('Please provide a brief reason for your leave request.');
      return;
    }
    applyLeave({
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      department: currentUser.department,
      leaveType,
      startDate,
      endDate: halfDay ? startDate : endDate,
      days: calculatedDays,
      halfDay,
      reason: reason.trim(),
    });
    setReason('');
    setFormError('');
    setTab('overview');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Management"
        subtitle="Manage leave balances, holiday schedules, and team leave approvals"
        actions={
          <Button iconLeft={<Plus className="w-4 h-4" />} onClick={() => setTab('apply')}>
            Apply for Leave
          </Button>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: 'overview', label: 'Leave Dashboard & Balances' },
          { id: 'apply', label: 'Apply for Leave' },
          ...(canApprove
            ? [{ id: 'approvals', label: 'Approvals Queue', count: pendingList.length }]
            : []),
          { id: 'calendar', label: 'Team Leave Calendar' },
          ...(canManage ? [{ id: 'settings', label: 'Leave Settings' }] : []),
        ]}
      />

      {/* 1. OVERVIEW & BALANCES */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card padding="sm">
              <div className="text-[12px] text-[#6B7280] font-semibold">Total Requests</div>
              <div className="text-[28px] font-bold text-[#202224] mt-1">{leaveRequests.length}</div>
            </Card>
            <Card padding="sm">
              <div className="text-[12px] text-[#6B7280] font-semibold">Pending Approvals</div>
              <div className="text-[28px] font-bold text-[#B45309] mt-1">{pendingList.length}</div>
            </Card>
            <Card padding="sm">
              <div className="text-[12px] text-[#6B7280] font-semibold">Approved</div>
              <div className="text-[28px] font-bold text-[#16A36A] mt-1">{approvedList.length}</div>
            </Card>
            <Card padding="sm">
              <div className="text-[12px] text-[#6B7280] font-semibold">Rejected</div>
              <div className="text-[28px] font-bold text-[#DC5252] mt-1">{rejectedList.length}</div>
            </Card>
          </div>

          <div>
            <h3 className="text-[15.5px] font-bold text-[#202224] mb-3">
              My Leave Balance ({currentUser.name})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {(Object.keys(myBalance.balances) as LeaveType[]).map((type) => {
                const b = myBalance.balances[type];
                const avail = Math.max(0, b.total - b.used);
                const pct = Math.round((avail / Math.max(1, b.total)) * 100);
                return (
                  <Card key={type} padding="sm">
                    <div className="text-[12px] font-semibold text-[#6B7280]">{type}</div>
                    <div className="text-[24px] font-bold text-[#202224] mt-1 tabular-nums">
                      {avail} <span className="text-[12px] font-normal text-[#6B7280]">days left</span>
                    </div>
                    <div className="h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden mt-2">
                      <div className="h-full bg-[#4379EE] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="text-[11px] text-[#6B7280] mt-1.5">
                      Used: {b.used} · Pending: {b.pending}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          <Card padding="none">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#202224]">Leave History</h3>
              <span className="text-[12px] text-[#6B7280]">
                Next holiday: <strong>{holidays[holidays.length - 1]?.name}</strong> ({formatDate(holidays[holidays.length - 1]?.date)})
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Leave Type</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4">Days</th>
                    <th className="py-3 px-4">Reason</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {leaveRequests.map((l) => (
                    <tr key={l.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={l.employeeName} size="sm" />
                          <div>
                            <div className="font-bold text-[#202224]">{l.employeeName}</div>
                            <div className="text-[11.5px] text-[#6B7280]">{l.department}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium">{l.leaveType}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {formatDate(l.startDate)} – {formatDate(l.endDate)}
                      </td>
                      <td className="py-3 px-4 tabular-nums font-semibold">{l.days}</td>
                      <td className="py-3 px-4 max-w-xs text-[#4B5563]">
                        <div>{l.reason}</div>
                        {l.reviewerNote && (
                          <div className="text-[11px] text-[#6B7280] mt-0.5">
                            Note ({l.reviewedBy}): {l.reviewerNote}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4"><StatusBadge label={l.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* 2. APPLY FOR LEAVE */}
      {tab === 'apply' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <h3 className="text-[16px] font-bold text-[#202224] mb-4">Submit Leave Request</h3>
            <form onSubmit={handleSubmitLeave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Leave Type" required>
                  <Select value={leaveType} onChange={(e) => setLeaveType(e.target.value as LeaveType)}>
                    <option value="Casual Leave">Casual Leave</option>
                    <option value="Sick Leave">Sick Leave</option>
                    <option value="Earned Leave">Earned Leave</option>
                    <option value="Paid Leave">Paid Leave</option>
                    <option value="Unpaid Leave">Unpaid Leave</option>
                  </Select>
                </FormField>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#202224] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={halfDay}
                      onChange={(e) => setHalfDay(e.target.checked)}
                      className="w-4 h-4 accent-[#4379EE]"
                    />
                    Half-day leave (0.5 day)
                  </label>
                </div>
                <FormField label="Start Date" required>
                  <Input type="date" value={startDate} min={TODAY_ISO} onChange={(e) => setStartDate(e.target.value)} />
                </FormField>
                <FormField label="End Date" required>
                  <Input
                    type="date"
                    value={halfDay ? startDate : endDate}
                    disabled={halfDay}
                    min={startDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </FormField>
              </div>

              <div className="p-3.5 rounded-[8px] bg-[#EEF4FF] border border-[#BFDBFE] flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#1D4ED8]">Calculated Leave Duration</span>
                <span className="text-[16px] font-bold text-[#4379EE] tabular-nums">{calculatedDays} day(s)</span>
              </div>

              <FormField label="Reason & Handoff Notes" required error={formError}>
                <Textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value);
                    setFormError('');
                  }}
                  placeholder="Include handoff partner or client coverage details..."
                />
              </FormField>

              <div className="flex justify-end gap-2.5">
                <Button variant="secondary" onClick={() => setTab('overview')}>Cancel</Button>
                <Button type="submit">Submit Leave Request</Button>
              </div>
            </form>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-[15px] font-bold text-[#202224]">Available Balance ({leaveType})</h3>
            <div className="text-[32px] font-bold text-[#4379EE] tabular-nums">
              {((myBalance?.balances?.[leaveType]?.total ?? 0) - (myBalance?.balances?.[leaveType]?.used ?? 0))} days
            </div>
            <p className="text-[12.5px] text-[#6B7280]">
              Requests submitted are routed automatically to HR Manager & your Reporting Manager via UNSTUCK Workflows.
            </p>
          </Card>
        </div>
      )}

      {/* 3. ADMIN APPROVALS */}
      {tab === 'approvals' && (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Leave Type</th>
                  <th className="py-3 px-4">Start – End</th>
                  <th className="py-3 px-4">Days</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {leaveRequests.map((l) => (
                  <tr key={l.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={l.employeeName} size="sm" />
                        <div>
                          <div className="font-bold text-[#202224]">{l.employeeName}</div>
                          <div className="text-[11.5px] text-[#6B7280]">{l.department}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium">{l.leaveType}</td>
                    <td className="py-3 px-4 whitespace-nowrap">{formatDate(l.startDate)} – {formatDate(l.endDate)}</td>
                    <td className="py-3 px-4 font-bold tabular-nums">{l.days}</td>
                    <td className="py-3 px-4 max-w-xs text-[#4B5563]">{l.reason}</td>
                    <td className="py-3 px-4"><StatusBadge label={l.status} /></td>
                    <td className="py-3 px-4 text-right">
                      {l.status === 'Pending' || l.status === 'Clarification Requested' ? (
                        <div className="inline-flex gap-1.5">
                          <Button
                            size="sm"
                            variant="secondary"
                            iconLeft={<CheckCircle2 className="w-3.5 h-3.5 text-[#16A36A]" />}
                            onClick={() => setReviewTarget({ req: l, decision: 'Approved' })}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="icon"
                            title="Request Clarification"
                            onClick={() => setReviewTarget({ req: l, decision: 'Clarification Requested' })}
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-[#E9A23B]" />
                          </Button>
                          <Button
                            size="sm"
                            variant="icon"
                            title="Reject"
                            onClick={() => setReviewTarget({ req: l, decision: 'Rejected' })}
                          >
                            <XCircle className="w-3.5 h-3.5 text-[#DC5252]" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-[12px] text-[#6B7280]">By {l.reviewedBy ?? 'HR'}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 4. TEAM LEAVE CALENDAR */}
      {tab === 'calendar' && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[15.5px] font-bold text-[#202224] flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[#4379EE]" /> December 2026 — Team Leave Calendar
            </h3>
            <div className="flex gap-2 text-[11.5px]">
              <StatusBadge label="Approved" />
              <StatusBadge label="Pending" />
            </div>
          </div>
          <div className="grid grid-cols-7 gap-2 text-center text-[11.5px] font-bold text-[#6B7280] mb-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
              const iso = `2026-12-${String(day).padStart(2, '0')}`;
              const dayLeaves = leaveRequests.filter(
                (l) => l.status !== 'Rejected' && l.startDate <= iso && l.endDate >= iso
              );
              return (
                <div key={day} className="min-h-[78px] p-1.5 rounded-[8px] border border-[#E5E7EB] bg-white space-y-1">
                  <div className="text-[11.5px] font-bold text-[#202224]">{day}</div>
                  {dayLeaves.slice(0, 2).map((lv) => (
                    <div
                      key={lv.id}
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded truncate ${
                        lv.status === 'Approved'
                          ? 'bg-[#ECFDF5] text-[#15803D]'
                          : 'bg-[#FFFBEB] text-[#B45309]'
                      }`}
                    >
                      {lv.employeeName.split(' ')[0]}
                    </div>
                  ))}
                  {day === 25 && (
                    <div className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] truncate">
                      Christmas
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* 5. LEAVE SETTINGS */}
      {tab === 'settings' && (
        <Card className="space-y-4">
          <h3 className="text-[15.5px] font-bold text-[#202224]">Annual Leave Quotas & Accrual Policies</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-[13px]">
            {[
              { name: 'Casual Leave', quota: '10 days / yr', carry: 'No carry forward' },
              { name: 'Sick Leave', quota: '8 days / yr', carry: 'No carry forward' },
              { name: 'Earned Leave', quota: '15 days / yr', carry: 'Carry up to 30 days' },
              { name: 'Paid Leave', quota: '5 days / yr', carry: 'Manager discretionary' },
              { name: 'Unpaid Leave', quota: 'Up to 10 days', carry: 'Requires HR approval' },
            ].map((item) => (
              <div key={item.name} className="p-4 rounded-[9px] border border-[#E5E7EB] bg-[#F8FAFC]">
                <div className="font-bold text-[#202224]">{item.name}</div>
                <div className="text-[18px] font-bold text-[#4379EE] mt-1">{item.quota}</div>
                <div className="text-[12px] text-[#6B7280] mt-1">{item.carry}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Review Decision Modal */}
      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={`${reviewTarget?.decision ?? ''} — ${reviewTarget?.req.employeeName ?? ''}`}
        subtitle={`${reviewTarget?.req.leaveType} (${reviewTarget?.req.days} days)`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setReviewTarget(null)}>Cancel</Button>
            <Button
              variant={reviewTarget?.decision === 'Rejected' ? 'destructive' : 'primary'}
              onClick={() => {
                if (reviewTarget) {
                  reviewLeave(reviewTarget.req.id, reviewTarget.decision, reviewNote || `${reviewTarget.decision} by HR`);
                  setReviewNote('');
                  setReviewTarget(null);
                }
              }}
            >
              Confirm {reviewTarget?.decision}
            </Button>
          </>
        }
      >
        <FormField label="Reviewer Comment">
          <Textarea
            rows={3}
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
            placeholder="Add approval comment or clarification question..."
          />
        </FormField>
      </Modal>
    </div>
  );
};
