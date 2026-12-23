import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Clock,
  Download,
  Lock,
  Monitor,
  Moon,
  Plug,
  Plus,
  RotateCcw,
  Settings,
  Shield,
  Sliders,
  Sun,
  Workflow,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_LABELS } from '../data/seedData';
import { ModuleKey, PermissionAction, RoleKey } from '../types';
import { exportToCSV, formatDate, formatINR, TODAY_ISO } from '../utils/formatters';
import { BarChart, DonutChart, LineTrendChart } from '../components/ui/Charts';
import {
  AnimatedNumber,
  AnimatedSignalConnector,
  AnimatedStageBar,
  LivePulseBeacon,
  UNSTUCK_SPRING,
} from '../components/ui/MotionPrimitives';
import { motion } from 'motion/react';
import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  FormField,
  Input,
  Modal,
  PageHeader,
  Select,
  StatusBadge,
  Tabs,
} from '../components/ui/Primitives';

/* =========================================================
   1. REPORTS & ANALYTICS (GROUP G - 48)
   ========================================================= */
export const ReportsPage: React.FC = () => {
  const { employees, departments, attendance, leads, deals, pushToast, isNewOrg, orgSettings } = useApp();
  const [tab, setTab] = useState<'overview' | 'hrms' | 'crm'>('overview');
  const [period, setPeriod] = useState('Q4 FY26 (Oct – Dec 2026)');

  const deptSegments = (
    departments.length > 0
      ? departments.map((d) => ({ name: d.name }))
      : Array.from(new Set(employees.map((e) => e.department).filter(Boolean))).map((name) => ({ name }))
  ).map((d, i) => {
    const colors = ['#4379EE', '#16A36A', '#E9A23B', '#7C3AED', '#4385DB', '#0D9488'];
    const STITCH_DEPT_COUNTS: Record<string, number> = {
      Design: 28,
      Development: 42,
      Sales: 18,
      'Human Resources': 8,
      Marketing: 22,
      Finance: 10,
    };
    return {
      label: d.name,
      value: isNewOrg
        ? employees.filter((e) => e.department === d.name).length
        : STITCH_DEPT_COUNTS[d.name] ?? employees.filter((e) => e.department === d.name).length,
      color: colors[i % colors.length],
    };
  });

  const wonRevenue = deals.filter((d) => d.stage === 'Won').reduce((s, d) => s + d.valueINR, 0);
  const openPipeline = deals.filter((d) => d.stage !== 'Won' && d.stage !== 'Lost').reduce((s, d) => s + d.valueINR, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle={`Unified HRMS attendance, leave, and CRM revenue performance for ${orgSettings.name}.`}
        actions={
          <>
            <Select aria-label="Reporting period" value={period} onChange={(e) => setPeriod(e.target.value)} className="w-52">
              <option>Q4 FY26 (Oct – Dec 2026)</option>
              <option>December 2026</option>
              <option>Last 30 Days</option>
            </Select>
            <Button
              variant="primary"
              iconLeft={<Download className="w-4 h-4" />}
              onClick={() => {
                exportToCSV(
                  `unstuck_${tab}_report.csv`,
                  tab === 'hrms' ? ['Department', 'Headcount', 'Attendance Present'] : ['Deal', 'Company', 'Stage', 'Value INR'],
                  tab === 'hrms'
                    ? departments.map((d) => [
                        d.name,
                        employees.filter((e) => e.department === d.name).length,
                        attendance.filter((a) => a.date === TODAY_ISO && a.department === d.name && a.status === 'Present').length,
                      ])
                    : deals.map((d) => [d.name, d.companyName, d.stage, d.valueINR])
                );
                pushToast({ type: 'success', title: 'Report CSV exported' });
              }}
            >
              Export CSV Report
            </Button>
          </>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={(t) => setTab(t as 'overview' | 'hrms' | 'crm')}
        tabs={[
          { id: 'overview', label: 'Executive Summary', icon: <BarChart3 className="w-4 h-4" /> },
          { id: 'hrms', label: 'HRMS & Attendance', icon: <BarChart3 className="w-4 h-4" /> },
          { id: 'crm', label: 'CRM & Pipeline', icon: <Sliders className="w-4 h-4" /> },
        ]}
      />

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card padding="md">
              <p className="text-[12px] font-semibold text-[#6B7280]">Avg. Attendance Rate</p>
              <p className="text-[30px] font-bold text-[#202224] mt-1 tabular-nums">
                {isNewOrg
                  ? employees.length > 0 && attendance.length > 0
                    ? `${Math.round((attendance.filter((a) => a.status === 'Present' || a.status === 'Late').length / Math.max(1, attendance.length)) * 100)}%`
                    : '0%'
                  : '94.8%'}
              </p>
              <p className="text-[11.5px] text-[#005232] mt-1">
                {isNewOrg ? `${employees.length} active staff` : '+1.6% vs Nov 2026'}
              </p>
            </Card>
            <Card padding="md">
              <p className="text-[12px] font-semibold text-[#6B7280]">Q4 Closed-Won Revenue</p>
              <p className="text-[30px] font-bold text-[#202224] mt-1 tabular-nums">
                <AnimatedNumber value={isNewOrg ? wonRevenue : 2840000} formatter={(n) => formatINR(Math.round(n))} />
              </p>
              <p className="text-[11.5px] text-[#005232] mt-1">
                {isNewOrg ? `${deals.filter((d) => d.stage === 'Won').length} won deals` : '81% of ₹35L target'}
              </p>
            </Card>
            <Card padding="md">
              <p className="text-[12px] font-semibold text-[#6B7280]">Lead-to-Deal Conversion</p>
              <p className="text-[30px] font-bold text-[#202224] mt-1 tabular-nums">
                {isNewOrg
                  ? leads.length > 0
                    ? `${((deals.length / leads.length) * 100).toFixed(1)}%`
                    : '0%'
                  : '26.4%'}
              </p>
              <p className="text-[11.5px] text-[#6B7280] mt-1">
                {isNewOrg ? `${deals.length} of ${leads.length} leads` : '22 of 84 leads'}
              </p>
            </Card>
            <Card padding="md">
              <p className="text-[12px] font-semibold text-[#6B7280]">Leave Utilization</p>
              <p className="text-[30px] font-bold text-[#202224] mt-1 tabular-nums">
                {isNewOrg ? '0 days' : '3.2 days'}
              </p>
              <p className="text-[11.5px] text-[#6B7280] mt-1">Avg. per employee in Q4</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <Card className="lg:col-span-7">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[17px] font-semibold text-[#202224]">Monthly Closed Revenue (INR)</h3>
                <span className="text-[12px] font-semibold text-[#6B7280]">Jul – Dec 2026</span>
              </div>
              <BarChart
                data={[
                  { label: 'Jul', value: 18, color: '#EEF0FF', formattedValue: '₹18.0 L' },
                  { label: 'Aug', value: 23, color: '#EEF0FF', formattedValue: '₹23.2 L' },
                  { label: 'Sep', value: 25, color: '#EEF0FF', formattedValue: '₹25.6 L' },
                  { label: 'Oct', value: 28, color: '#4379EE', formattedValue: '₹28.8 L' },
                  { label: 'Nov', value: 34, color: '#4379EE', formattedValue: '₹34.4 L' },
                  { label: 'Dec', value: 38, color: '#2D60D3', formattedValue: '₹37.6 L' },
                ]}
              />
            </Card>
            <Card className="lg:col-span-5 space-y-4">
              <h3 className="text-[17px] font-semibold text-[#202224]">Department Attendance (Dec)</h3>
              <div className="space-y-3">
                {[
                  { label: 'Design & UX', pct: 96.2, color: '#2D60D3' },
                  { label: 'Engineering', pct: 94.5, color: '#4379EE' },
                  { label: 'Sales & Growth', pct: 92.8, color: '#3C77C5' },
                  { label: 'People & Ops', pct: 97.1, color: '#16A36A' },
                ].map((d, i) => (
                  <AnimatedStageBar
                    key={d.label}
                    label={d.label}
                    valueLabel={`${d.pct}%`}
                    percent={d.pct}
                    barColor={d.color}
                    delay={i * 0.06}
                  />
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'hrms' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-[15px] font-bold text-[#202224] mb-4">
                Department Distribution ({isNewOrg ? employees.length : 128} Staff)
              </h3>
              <DonutChart centerValue={isNewOrg ? employees.length : 128} centerLabel="Employees" segments={deptSegments} />
            </Card>
            <Card>
              <h3 className="text-[15px] font-bold text-[#202224] mb-4">Headcount Growth Trend (2022–2026)</h3>
              <LineTrendChart
                data={
                  isNewOrg
                    ? [{ label: '2026', value: employees.length }]
                    : [
                        { label: '2022', value: 34 },
                        { label: '2023', value: 58 },
                        { label: '2024', value: 86 },
                        { label: '2025', value: 110 },
                        { label: '2026', value: 128 },
                      ]
                }
              />
            </Card>
          </div>
        </div>
      )}

      {tab === 'crm' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card padding="sm">
              <div className="text-[12px] text-[#6B7280] font-semibold">Won Revenue</div>
              <div className="text-[24px] font-bold text-[#005232] mt-1">{formatINR(wonRevenue)}</div>
            </Card>
            <Card padding="sm">
              <div className="text-[12px] text-[#6B7280] font-semibold">Active Pipeline</div>
              <div className="text-[24px] font-bold text-[#2D60D3] mt-1">{formatINR(openPipeline)}</div>
            </Card>
            <Card padding="sm">
              <div className="text-[12px] text-[#6B7280] font-semibold">Total Leads</div>
              <div className="text-[24px] font-bold text-[#202224] mt-1">{isNewOrg ? leads.length : 84}</div>
            </Card>
            <Card padding="sm">
              <div className="text-[12px] text-[#6B7280] font-semibold">Avg Deal Value</div>
              <div className="text-[24px] font-bold text-[#202224] mt-1">
                {formatINR(Math.round(deals.reduce((s, d) => s + d.valueINR, 0) / Math.max(1, deals.length)))}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-[15px] font-bold text-[#202224] mb-4">Sales Performance by Owner (₹ Lakhs)</h3>
              <BarChart
                data={[
                  {
                    label: 'Vikramaditya Rao',
                    value: Math.round(deals.filter((d) => d.ownerId === 'emp-4').reduce((s, d) => s + d.valueINR, 0) / 100000),
                    color: '#4379EE',
                  },
                  {
                    label: 'Priya Nair',
                    value: Math.round(deals.filter((d) => d.ownerId === 'emp-6').reduce((s, d) => s + d.valueINR, 0) / 100000),
                    color: '#16A36A',
                  },
                  {
                    label: 'Arjun Sengupta',
                    value: Math.round(deals.filter((d) => d.ownerId === 'emp-8').reduce((s, d) => s + d.valueINR, 0) / 100000),
                    color: '#3C77C5',
                  },
                ]}
              />
            </Card>
            <Card>
              <h3 className="text-[15px] font-bold text-[#202224] mb-4">Lead Conversion Funnel</h3>
              <BarChart
                data={[
                  { label: 'Total Leads', value: isNewOrg ? leads.length : 84, color: '#3C77C5' },
                  {
                    label: 'Qualified',
                    value: isNewOrg ? leads.filter((l) => l.status === 'Qualified').length : 31,
                    color: '#4379EE',
                  },
                  { label: 'Deals Created', value: isNewOrg ? deals.length : 27, color: '#9D6D28' },
                  {
                    label: 'Won Deals',
                    value: isNewOrg ? deals.filter((d) => d.stage === 'Won').length : 12,
                    color: '#16A36A',
                  },
                ]}
              />
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   2. WORKFLOW AUTOMATION (LIST + VISUAL BUILDER + HISTORY) (49-51)
   ========================================================= */
export const AutomationPage: React.FC = () => {
  const { automations, executions, toggleAutomation, addAutomation, pushToast } = useApp();
  const [tab, setTab] = useState('rules');
  const [simStep, setSimStep] = useState<number | null>(null);

  // Visual Builder State
  const [name, setName] = useState('High-Value Proposal Follow-up');
  const [category, setCategory] = useState<'HRMS' | 'CRM' | 'Operations'>('CRM');
  const [trigger, setTrigger] = useState('When Deal Stage Changes (Proposal Sent)');
  const [condition, setCondition] = useState('Deal Value >= ₹5,00,000');
  const [delay, setDelay] = useState('Wait 48 hours');
  const [action, setAction] = useState('Create follow-up task & notify Deal Owner');

  const runSimulation = () => {
    if (simStep !== null) return;
    setSimStep(0);
    setTimeout(() => setSimStep(1), 550);
    setTimeout(() => setSimStep(2), 1100);
    setTimeout(() => setSimStep(3), 1650);
    setTimeout(() => {
      setSimStep(null);
      pushToast({ type: 'success', title: 'Workflow test passed', message: `Simulated "${name}" across 4 nodes.` });
    }, 2300);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workflow Automation"
        subtitle="Connect HR events and CRM triggers with human-friendly no-code rules"
        actions={
          <Button iconLeft={<Plus className="w-4 h-4" />} onClick={() => setTab('builder')}>
            Create Automation
          </Button>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: 'rules', label: 'Automation Rules', count: automations.length },
          { id: 'builder', label: 'Visual Workflow Builder' },
          { id: 'history', label: 'Execution History', count: executions.length },
        ]}
      />

      {tab === 'rules' && (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-semibold text-[#202224]">
                  <th className="py-3 px-4">Workflow Rule</th>
                  <th className="py-3 px-4">Module</th>
                  <th className="py-3 px-4">Trigger → Action</th>
                  <th className="py-3 px-4 text-right">Runs (30d)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {automations.map((rule) => (
                  <tr key={rule.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => setTab('builder')}
                        className="font-semibold text-[#202224] hover:text-[#2D60D3] text-left cursor-pointer"
                      >
                        {rule.name}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge label={rule.category} tone="info" showIcon={false} />
                    </td>
                    <td className="py-3 px-4 text-[#6B7280]">
                      {rule.trigger} → <span className="text-[#202224]">{rule.action}</span>
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums font-medium">{rule.runsCount}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => toggleAutomation(rule.id)}
                        className="cursor-pointer"
                        title="Toggle workflow status"
                      >
                        <StatusBadge label={rule.enabled ? 'Active' : 'Paused'} tone={rule.enabled ? 'success' : 'neutral'} showIcon={false} />
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setTab('builder')}
                        className="text-[12.5px] font-semibold text-[#2D60D3] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-semibold text-[#202224] flex items-center gap-2">
                <Workflow className="w-4 h-4 text-[#4379EE]" /> Visual Flow Preview
              </h3>
              <Button size="sm" variant="secondary" iconLeft={<Zap className="w-3.5 h-3.5 text-[#4379EE]" />} onClick={runSimulation} loading={simStep !== null}>
                {simStep !== null ? `Running Step ${simStep + 1}/4...` : 'Run Test'}
              </Button>
            </div>
            <div>
              {[
                { step: '1. TRIGGER', label: trigger, iconBg: 'bg-[#EEF0FF] text-[#1157CB]', icon: Zap },
                { step: '2. CONDITION', label: condition, iconBg: 'bg-[#FFF7EB] text-[#643F00]', icon: Sliders },
                { step: '3. DELAY', label: delay, iconBg: 'bg-[#EBF1FF] text-[#004788]', icon: Clock },
                { step: '4. ACTION', label: action, iconBg: 'bg-[#EBF9F3] text-[#005232]', icon: CheckCircle2 },
              ].map((node, i) => {
                const NIcon = node.icon;
                const isActive = simStep === i;
                const isDone = simStep !== null && i < simStep;
                return (
                  <React.Fragment key={node.step}>
                    <motion.div
                      animate={{
                        scale: isActive ? 1.015 : 1,
                        borderColor: isActive ? '#4379EE' : isDone ? '#16A36A' : '#E5E7EB',
                        boxShadow: isActive ? '0 0 0 3px rgba(67,121,238,0.16)' : '0 1px 2px rgba(32,34,36,0.04)',
                      }}
                      transition={UNSTUCK_SPRING}
                      className="p-4 rounded-[12px] border bg-white flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <span className={`w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0 ${node.iconBg}`}>
                          <NIcon className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="text-[11px] font-semibold tracking-wider text-[#6B7280] uppercase">{node.step}</div>
                          <div className="text-[14px] font-semibold text-[#202224] mt-0.5">{node.label}</div>
                        </div>
                      </div>
                      <LivePulseBeacon tone={isDone ? 'success' : isActive ? 'info' : 'neutral'} active={isActive} />
                    </motion.div>
                    {i < 3 && <AnimatedSignalConnector active={isActive} done={isDone} />}
                  </React.Fragment>
                );
              })}
            </div>
          </Card>

          <Card className="lg:col-span-5 space-y-3.5">
            <h3 className="text-[15px] font-bold text-[#202224]">Configure Rule</h3>
            <FormField label="Automation Name">
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </FormField>
            <FormField label="Module Category">
              <Select value={category} onChange={(e) => setCategory(e.target.value as 'HRMS' | 'CRM' | 'Operations')}>
                <option value="CRM">CRM</option>
                <option value="HRMS">HRMS</option>
                <option value="Operations">Operations</option>
              </Select>
            </FormField>
            <FormField label="Trigger Event">
              <Select value={trigger} onChange={(e) => setTrigger(e.target.value)}>
                <option>Leave Request Submitted</option>
                <option>Attendance Correction Submitted</option>
                <option>Document Expiring Within 30 Days</option>
                <option>New Lead Created</option>
                <option>Deal Stage Changed</option>
              </Select>
            </FormField>
            <FormField label="Condition">
              <Input value={condition} onChange={(e) => setCondition(e.target.value)} />
            </FormField>
            <FormField label="Delay">
              <Select value={delay} onChange={(e) => setDelay(e.target.value)}>
                <option>Immediate</option>
                <option>Wait 1 day</option>
                <option>Wait 2 days</option>
                <option>Daily at 09:00 IST</option>
              </Select>
            </FormField>
            <FormField label="Action">
              <Input value={action} onChange={(e) => setAction(e.target.value)} />
            </FormField>
            <Button
              className="w-full"
              onClick={() => {
                if (!name.trim()) return;
                addAutomation({
                  name: name.trim(),
                  category,
                  trigger,
                  condition,
                  delay,
                  action,
                  enabled: true,
                  lastRun: 'Ready',
                });
                setTab('rules');
              }}
            >
              Publish Automation
            </Button>
          </Card>
        </div>
      )}

      {tab === 'history' && (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Automation Rule</th>
                  <th className="py-3 px-4">Target Record</th>
                  <th className="py-3 px-4">Outcome</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {executions.map((ex) => (
                  <tr key={ex.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 tabular-nums whitespace-nowrap">{ex.timestamp}</td>
                    <td className="py-3 px-4 font-bold text-[#202224]">{ex.ruleName}</td>
                    <td className="py-3 px-4">{ex.target}</td>
                    <td className="py-3 px-4 text-[#4B5563]">{ex.message}</td>
                    <td className="py-3 px-4"><StatusBadge label={ex.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

/* =========================================================
   3. ROLES, PERMISSIONS & USER MANAGEMENT (GROUP H - 52-53)
   ========================================================= */
export const RolesPermissionsPage: React.FC = () => {
  const { rolePermissions, togglePermission, employees, updateEmployee, isNewOrg, orgSettings } = useApp();
  const [selectedRole, setSelectedRole] = useState<RoleKey>('hr_manager');
  const [tab, setTab] = useState('matrix');

  const modules: { key: ModuleKey; label: string; sensitive?: boolean }[] = [
    { key: 'dashboard', label: 'Dashboard Overview' },
    { key: 'employees', label: 'Employee Records' },
    { key: 'salary', label: 'Salary & Compensation', sensitive: true },
    { key: 'attendance', label: 'Attendance & Corrections' },
    { key: 'leave', label: 'Leave Requests & Approvals' },
    { key: 'shifts', label: 'Shifts & Schedules' },
    { key: 'documents', label: 'Employee Documents', sensitive: true },
    { key: 'crm_leads', label: 'CRM Leads' },
    { key: 'crm_deals', label: 'Sales Pipeline & Deals' },
    { key: 'reports', label: 'Business Reports' },
    { key: 'automation', label: 'Workflow Automation' },
    { key: 'settings', label: 'Organization Settings', sensitive: true },
  ];

  const actions: PermissionAction[] = ['view', 'create', 'edit', 'delete', 'approve', 'export', 'manage'];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles, Permissions & Users"
        subtitle="Configure module-level access control and protect sensitive employee compensation data"
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: 'matrix', label: 'Roles & Permissions Matrix' },
          { id: 'users', label: 'User Access Management', count: employees.length },
        ]}
      />

      {tab === 'matrix' ? (
        <div className="space-y-4">
          {/* Stitch Horizontal Role Selector Bar */}
          <Card padding="sm" className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-semibold text-[#6B7280] mr-1">Editing Role:</span>
            {(Object.keys(ROLE_LABELS) as RoleKey[]).map((rk) => {
              const counts: Record<RoleKey, number> = {
                super_admin: 2,
                hr_admin: 2,
                hr_manager: 2,
                sales_manager: 3,
                sales_executive: 4,
                team_manager: 6,
                employee: 29,
              };
              const active = selectedRole === rk;
              return (
                <button
                  key={rk}
                  type="button"
                  onClick={() => setSelectedRole(rk)}
                  className={`px-3 py-1.5 rounded-[8px] text-[12px] font-semibold cursor-pointer transition-colors ${
                    active ? 'bg-[#EEF0FF] text-[#1157CB]' : 'bg-[#F8FAFC] text-[#202224] hover:bg-[#EEF0FF]/60'
                  }`}
                >
                  {ROLE_LABELS[rk]} ({counts[rk]})
                </button>
              );
            })}
          </Card>

          <Card padding="none">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
              <div>
                <h3 className="text-[15.5px] font-bold text-[#202224]">{ROLE_LABELS[selectedRole]} Permissions</h3>
                <p className="text-[12px] text-[#6B7280]">Toggle checkboxes to customize permissions live across UNSTUCK.</p>
              </div>
              {selectedRole === 'super_admin' && <StatusBadge label="Full Organization Access" tone="info" />}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11px] font-bold uppercase text-[#6B7280]">
                    <th className="py-3 px-4">Module</th>
                    {actions.map((a) => (
                      <th key={a} className="py-3 px-2.5 text-center">{a}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {modules.map((m) => {
                    const perms = rolePermissions[selectedRole][m.key] ?? [];
                    return (
                      <tr key={m.key} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 px-4 font-semibold text-[#202224]">
                          <span className="inline-flex items-center gap-1.5">
                            {m.label}
                            {m.sensitive && (
                              <span title="Sensitive Data" className="text-[#E9A23B]">
                                <Lock className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </span>
                        </td>
                        {actions.map((a) => (
                          <td key={a} className="py-3 px-2.5 text-center">
                            <input
                              type="checkbox"
                              aria-label={`${m.label} ${a}`}
                              checked={perms.includes(a)}
                              onChange={() => togglePermission(selectedRole, m.key, a)}
                              className="w-4 h-4 accent-[#2D60D3] cursor-pointer"
                            />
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
      ) : (
        <Card padding="none">
          <div className="px-5 py-3.5 border-b border-[#E5E7EB] flex items-center justify-between">
            <span className="text-[13px] text-[#6B7280]">
              <strong className="text-[#202224]">{isNewOrg ? employees.length : 42} workspace seats active</strong> across {orgSettings.name}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-semibold text-[#202224]">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Assigned Role</th>
                  <th className="py-3 px-4">2FA</th>
                  <th className="py-3 px-4">Last Active (IST)</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {employees.map((e, idx) => (
                  <tr key={e.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 flex items-center gap-2.5">
                      <Avatar name={e.name} gender={e.gender} initials={e.initials} color={e.avatarColor} size="sm" />
                      <div>
                        <div className="font-semibold text-[#202224]">{e.name}</div>
                        <div className="text-[11.5px] text-[#6B7280]">{e.workEmail}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Select
                        value={e.role}
                        onChange={(ev) => updateEmployee(e.id, { role: ev.target.value as RoleKey })}
                        className="w-44 h-8 text-[12px]"
                      >
                        {(Object.keys(ROLE_LABELS) as RoleKey[]).map((rk) => (
                          <option key={rk} value={rk}>{ROLE_LABELS[rk]}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="py-3 px-4 text-[12.5px]">
                      <span className={idx % 4 === 3 ? 'text-[#9D6D28] font-medium' : 'text-[#005232] font-medium'}>
                        {idx % 4 === 3 ? 'Pending' : 'Enabled'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono-code text-[12px] text-[#6B7280] tabular-nums">
                      10 Dec 2026, {String(14 - (idx % 5)).padStart(2, '0')}:{String(15 + ((idx * 7) % 40)).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-4"><StatusBadge label={e.status} showIcon={false} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

/* =========================================================
   4. NOTIFICATIONS, INTEGRATIONS & ORGANIZATION SETTINGS (54-58)
   ========================================================= */
export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead, navigate } = useApp();
  const [filter, setFilter] = useState('All');

  const filtered = notifications.filter((n) => filter === 'All' || n.category === filter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Stay on top of HR approvals, attendance alerts, CRM pipeline updates, and task reminders"
        actions={<Button variant="secondary" onClick={markAllNotificationsRead}>Mark All as Read</Button>}
      />

      <div className="flex gap-2 flex-wrap">
        {['All', 'Leave', 'Attendance', 'CRM', 'HR', 'Tasks'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilter(c)}
            className={`px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
              filter === c ? 'bg-[#4379EE] text-white' : 'bg-white border border-[#E5E7EB] text-[#6B7280]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filtered.map((n) => (
          <Card
            key={n.id}
            padding="sm"
            onClick={() => {
              markNotificationRead(n.id);
              navigate(n.targetPage);
            }}
            className={n.read ? '' : 'border-[#BFDBFE] bg-[#EFF6FF]/40'}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#EEF4FF] text-[#4379EE] flex items-center justify-center shrink-0 mt-0.5">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[13.5px] text-[#202224]">{n.title}</span>
                    <StatusBadge label={n.category} tone={n.read ? 'neutral' : 'info'} showIcon={false} />
                  </div>
                  <p className="text-[12.5px] text-[#4B5563] mt-0.5">{n.message}</p>
                </div>
              </div>
              <span className="text-[11.5px] text-[#6B7280] shrink-0">{n.timestamp}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const IntegrationsPage: React.FC = () => {
  const { orgSettings, toggleIntegration } = useApp();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrations"
        subtitle="Connect calendars, messaging, payroll, and scheduling tools with UNSTUCK"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {orgSettings.integrations.map((int) => (
          <Card key={int.id} className="flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-[8px] bg-[#EEF4FF] text-[#4379EE] flex items-center justify-center">
                  <Plug className="w-4 h-4" />
                </div>
                <StatusBadge label={int.connected ? 'Connected' : 'Not Connected'} tone={int.connected ? 'success' : 'neutral'} />
              </div>
              <h3 className="text-[15.5px] font-bold text-[#202224] mt-3">{int.name}</h3>
              <div className="text-[11.5px] text-[#4379EE] font-semibold">{int.category}</div>
              <p className="text-[12.5px] text-[#6B7280] mt-2">{int.description}</p>
            </div>
            <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between">
              <span className="text-[11px] text-[#6B7280]">{int.lastSync ? `Synced: ${int.lastSync}` : 'Ready to connect'}</span>
              <Button size="sm" variant={int.connected ? 'secondary' : 'primary'} onClick={() => toggleIntegration(int.id)}>
                {int.connected ? 'Disconnect' : 'Connect'}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const OrganizationSettingsPage: React.FC = () => {
  const {
    orgSettings,
    updateOrgSettings,
    resetDemoData,
    themeMode,
    resolvedTheme,
    setThemeMode,
    pushToast,
    employees,
    departments,
    leads,
    deals,
    markAllNotificationsRead,
  } = useApp();
  const [secTab, setSecTab] = useState('profile');
  const [name, setName] = useState(orgSettings.name);
  const [address, setAddress] = useState(orgSettings.address);
  const [resetConfirm, setResetConfirm] = useState(false);

  const [enforce2FA, setEnforce2FA] = useState(true);
  const [passwordRotation, setPasswordRotation] = useState(true);
  const [ssoEnabled, setSsoEnabled] = useState(true);
  const [ipRestrict, setIpRestrict] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState('1 hour');
  const [auditRetention, setAuditRetention] = useState('1 year');

  const exportWorkspaceBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      organization: orgSettings.name,
      counts: {
        employees: employees.length,
        departments: departments.length,
        leads: leads.length,
        deals: deals.length,
      },
      orgSettings,
      employees,
      departments,
      leads,
      deals,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `unstuck_backup_${TODAY_ISO}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ type: 'success', title: 'Workspace backup exported', message: `unstuck_backup_${TODAY_ISO}.json` });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization Settings"
        subtitle="Configure company identity, appearance, regional formatting, and security"
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card padding="sm" className="space-y-1 h-fit">
          {[
            { id: 'profile', label: 'Organization Profile' },
            { id: 'appearance', label: 'Appearance & Theme' },
            { id: 'regional', label: 'Timezone, Currency & Workweek' },
            { id: 'security', label: 'Security & Data Reset' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSecTab(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-[7px] text-[13px] font-semibold cursor-pointer ${
                secTab === item.id
                  ? 'bg-[var(--color-primary-soft)] text-[var(--color-on-primary-soft)]'
                  : 'text-[#4B5563] hover:bg-[#F8FAFC]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </Card>

        <Card className="lg:col-span-3 space-y-5">
          {secTab === 'profile' && (
            <>
              <h3 className="text-[16px] font-bold text-[#202224]">Company Profile</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Company Name">
                  <Input value={name} onChange={(e) => setName(e.target.value)} />
                </FormField>
                <FormField label="GSTIN / Tax Registration">
                  <Input value={orgSettings.gstin} disabled />
                </FormField>
                <FormField label="Registered Studio Address" className="sm:col-span-2">
                  <Input value={address} onChange={(e) => setAddress(e.target.value)} />
                </FormField>
              </div>
              <Button onClick={() => updateOrgSettings({ name, address })}>Save Profile</Button>
            </>
          )}

          {secTab === 'appearance' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-[16px] font-bold text-[#202224]">Appearance & Theme</h3>
                  <p className="text-[12.5px] text-[#6B7280] mt-0.5">
                    Choose how UNSTUCK looks across all HRMS, Attendance, Leave, and CRM modules. Currently active:{' '}
                    <strong className="text-[#202224]">{resolvedTheme === 'dark' ? 'Dark (Midnight Navy)' : 'Light'}</strong>.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(
                  [
                    {
                      id: 'light',
                      title: 'Light Theme',
                      desc: 'Clean white surfaces with soft neutral #F5F6FA canvas.',
                      Icon: Sun,
                      previewBg: '#F5F6FA',
                      previewCard: '#FFFFFF',
                      previewBorder: '#E5E7EB',
                      previewAccent: '#2D60D3',
                    },
                    {
                      id: 'dark',
                      title: 'Dark Theme',
                      desc: 'Midnight-blue #0B1120 canvas with #172338 cards & #5B8CFF accents.',
                      Icon: Moon,
                      previewBg: '#0B1120',
                      previewCard: '#172338',
                      previewBorder: '#293A52',
                      previewAccent: '#5B8CFF',
                    },
                    {
                      id: 'system',
                      title: 'System Default',
                      desc: 'Automatically matches your operating system color scheme.',
                      Icon: Monitor,
                      previewBg: resolvedTheme === 'dark' ? '#0B1120' : '#F5F6FA',
                      previewCard: resolvedTheme === 'dark' ? '#172338' : '#FFFFFF',
                      previewBorder: resolvedTheme === 'dark' ? '#293A52' : '#E5E7EB',
                      previewAccent: resolvedTheme === 'dark' ? '#5B8CFF' : '#2D60D3',
                    },
                  ] as const
                ).map((opt) => {
                  const active = themeMode === opt.id;
                  const Icon = opt.Icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setThemeMode(opt.id)}
                      className={`text-left p-4 rounded-[12px] border transition-all cursor-pointer ${
                        active
                          ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface-secondary)] hover:border-[var(--color-border-strong)]'
                      }`}
                    >
                      <div
                        className="h-16 rounded-[8px] border p-2.5 flex flex-col justify-between mb-3"
                        style={{ backgroundColor: opt.previewBg, borderColor: opt.previewBorder }}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: opt.previewAccent }} />
                          <span className="h-1.5 w-10 rounded-full opacity-40" style={{ backgroundColor: opt.previewAccent }} />
                        </div>
                        <div
                          className="h-6 rounded-[4px] border"
                          style={{ backgroundColor: opt.previewCard, borderColor: opt.previewBorder }}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-bold text-[13.5px] text-[#202224]">
                          <Icon className="w-4 h-4 text-[var(--color-primary)]" />
                          {opt.title}
                        </span>
                        {active && <CheckCircle2 className="w-4 h-4 text-[var(--color-primary)] shrink-0" />}
                      </div>
                      <p className="text-[12px] text-[#6B7280] mt-1 leading-relaxed">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {secTab === 'regional' && (
            <>
              <h3 className="text-[16px] font-bold text-[#202224]">Regional & Workweek Configuration</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13px]">
                <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                  <span className="text-[#6B7280] block text-[11.5px]">Timezone</span>
                  <strong>{orgSettings.timezone}</strong>
                </div>
                <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                  <span className="text-[#6B7280] block text-[11.5px]">Primary Currency</span>
                  <strong>{orgSettings.currency} (₹)</strong>
                </div>
                <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                  <span className="text-[#6B7280] block text-[11.5px]">Date Format</span>
                  <strong>{orgSettings.dateFormat} ({formatDate(TODAY_ISO)})</strong>
                </div>
              </div>
              <div>
                <div className="text-[12.5px] font-semibold text-[#202224] mb-2">Studio Working Days</div>
                <div className="flex flex-wrap gap-2">
                  {orgSettings.workingDays.map((d) => (
                    <StatusBadge key={d} label={d} tone="info" showIcon={false} />
                  ))}
                </div>
              </div>
            </>
          )}

          {secTab === 'security' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-[16px] font-bold text-[#202224]">Security & Data Reset</h3>
                  <p className="text-[12.5px] text-[#6B7280] mt-0.5">
                    Configure workspace authentication policies, session timeouts, audit retention, backups, and demo resets.
                  </p>
                </div>
                <StatusBadge label="2FA Active" tone="success" />
              </div>

              {/* Authentication & Access Controls */}
              <div className="space-y-3">
                <div className="text-[13px] font-bold text-[#202224] flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[var(--color-primary)]" /> Authentication & Access Policy
                </div>
                <div className="divide-y divide-[var(--color-border-subtle)] rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)]">
                  {[
                    {
                      label: 'Enforce Two-Factor Authentication (2FA)',
                      desc: 'Require OTP or authenticator app verification for Super Admin, HR, and Sales Manager accounts.',
                      checked: enforce2FA,
                      onChange: () => setEnforce2FA((v) => !v),
                    },
                    {
                      label: 'Strong Password & 90-Day Rotation',
                      desc: 'Enforce 12+ character passwords with quarterly rotation reminders for all workspace members.',
                      checked: passwordRotation,
                      onChange: () => setPasswordRotation((v) => !v),
                    },
                    {
                      label: 'Google Workspace Single Sign-On (SSO)',
                      desc: 'Allow employees to sign in using their corporate Google Workspace accounts.',
                      checked: ssoEnabled,
                      onChange: () => setSsoEnabled((v) => !v),
                    },
                    {
                      label: 'IP Allowlist for Payroll & Documents',
                      desc: 'Restrict salary and verified KYC downloads to approved office VPN or studio IP ranges.',
                      checked: ipRestrict,
                      onChange: () => setIpRestrict((v) => !v),
                    },
                  ].map((item) => (
                    <div key={item.label} className="p-3.5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-[#202224]">{item.label}</div>
                        <div className="text-[12px] text-[#6B7280] mt-0.5">{item.desc}</div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.checked}
                        onClick={item.onChange}
                        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                          item.checked ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border-strong)]'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                            item.checked ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <FormField label="Idle Session Timeout">
                    <Select value={sessionTimeout} onChange={(e) => setSessionTimeout(e.target.value)}>
                      <option value="15 minutes">15 minutes</option>
                      <option value="30 minutes">30 minutes</option>
                      <option value="1 hour">1 hour</option>
                      <option value="4 hours">4 hours</option>
                      <option value="8 hours">8 hours</option>
                    </Select>
                  </FormField>
                  <FormField label="Audit Log Retention">
                    <Select value={auditRetention} onChange={(e) => setAuditRetention(e.target.value)}>
                      <option value="90 days">90 days</option>
                      <option value="180 days">180 days</option>
                      <option value="1 year">1 year</option>
                      <option value="3 years">3 years</option>
                    </Select>
                  </FormField>
                </div>

                <div className="pt-1">
                  <Button
                    iconLeft={<Lock className="w-4 h-4" />}
                    onClick={() =>
                      pushToast({
                        type: 'success',
                        title: 'Security policy updated',
                        message: `Session timeout: ${sessionTimeout} · Retention: ${auditRetention}`,
                      })
                    }
                  >
                    Save Security Policy
                  </Button>
                </div>
              </div>

              {/* Data Backup & Governance */}
              <div className="p-4 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface-secondary)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-[#202224] flex items-center gap-1.5 text-[13.5px]">
                    <Download className="w-4 h-4 text-[var(--color-primary)]" /> Export Workspace Backup (JSON)
                  </div>
                  <p className="text-[12px] text-[#6B7280] mt-0.5">
                    Download a snapshot of organization settings, {employees.length} employees, {leads.length} leads, and {deals.length} deals.
                  </p>
                </div>
                <Button variant="secondary" iconLeft={<Download className="w-4 h-4" />} onClick={exportWorkspaceBackup}>
                  Export Backup
                </Button>
              </div>

              {/* Danger Zone & Reset Controls */}
              <div className="space-y-3">
                <div className="text-[13px] font-bold text-[#202224]">Workspace Reset Controls</div>
                <div className="p-4 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="font-semibold text-[#202224] text-[13.5px]">Clear Unread Notification Alerts</div>
                    <p className="text-[12px] text-[#6B7280] mt-0.5">
                      Marks all pending HR, Attendance, and CRM notifications as read across your session.
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={markAllNotificationsRead}>
                    Clear Alerts
                  </Button>
                </div>

                <div className="p-4 rounded-[9px] border border-[var(--color-error-border)] bg-[var(--color-error-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="font-bold text-[var(--color-on-error-soft)] flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" /> Reset Workspace Demo Data
                    </div>
                    <p className="text-[12.5px] text-[var(--color-text-secondary)] mt-0.5">
                      Restores Northstar Creative Studio employees, attendance, leave requests, and CRM deals back to initial state.
                    </p>
                  </div>
                  <Button variant="destructive" iconLeft={<RotateCcw className="w-4 h-4" />} onClick={() => setResetConfirm(true)}>
                    Reset Demo Data
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={resetConfirm}
        onClose={() => setResetConfirm(false)}
        onConfirm={resetDemoData}
        title="Reset Northstar Creative Studio Data?"
        message="All changes made in this browser session will be reset to the initial UNSTUCK demo dataset."
        confirmLabel="Yes, Reset Data"
        destructive
      />
    </div>
  );
};
