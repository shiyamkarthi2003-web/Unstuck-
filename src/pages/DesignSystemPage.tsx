import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Layers,
  Palette,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { BarChart, DonutChart, LineTrendChart } from '../components/ui/Charts';
import {
  AnimatedNumber,
  AnimatedSignalConnector,
  LivePulseBeacon,
  SegmentedPillGroup,
  ShiftRadialGauge,
  triggerWinConfetti,
} from '../components/ui/MotionPrimitives';
import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  Drawer,
  EmptyState,
  FormField,
  Input,
  Modal,
  PageHeader,
  Pagination,
  Select,
  SkeletonBlock,
  StatusBadge,
  Tabs,
  Textarea,
} from '../components/ui/Primitives';

export const DesignSystemPage: React.FC = () => {
  const [tab, setTab] = useState('tokens');
  const [sampleModal, setSampleModal] = useState(false);
  const [sampleConfirm, setSampleConfirm] = useState(false);
  const [sampleDrawer, setSampleDrawer] = useState(false);
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [page, setPage] = useState(1);
  const [demoCount, setDemoCount] = useState(5930000);
  const [demoGaugeMins, setDemoGaugeMins] = useState(360);
  const [demoSeg, setDemoSeg] = useState<'today' | 'week' | 'month'>('today');
  const [signalActive, setSignalActive] = useState(true);

  const colorTokens = [
    { name: 'Primary Solid', hex: '#2D60D3', usage: 'Solid buttons & high-contrast actions (WCAG AA)' },
    { name: 'Brand Blue', hex: '#4379EE', usage: 'Active sidebar icons, focus rings, data accents' },
    { name: 'Primary Soft', hex: '#EEF0FF', usage: 'Active nav pills, segmented tabs, soft highlights' },
    { name: 'App Background', hex: '#F5F6FA', usage: 'Main workspace canvas behind surface cards' },
    { name: 'Surface / Card', hex: '#FFFFFF', usage: 'Cards, tables, modals, sidebar, topbar' },
    { name: 'Muted Surface', hex: '#F8FAFC', usage: 'Table headers, inset wells, search bar' },
    { name: 'Primary Text', hex: '#202224', usage: 'Page titles, KPI values, primary table cells' },
    { name: 'Border Hairline', hex: '#E5E7EB', usage: '1px crisp card outlines, table dividers' },
    { name: 'Success Soft / Text', hex: '#EBF9F3', usage: 'Present, Approved, Won (#005232 text)' },
    { name: 'Warning Soft / Text', hex: '#FFF7EB', usage: 'Pending, Late, Attention (#643F00 text)' },
    { name: 'Error Soft / Text', hex: '#FEF1F1', usage: 'Absent, Overdue, Lost (#8C161F text)' },
    { name: 'Info Soft / Text', hex: '#EBF1FF', usage: 'New, Qualified, Info (#004788 text)' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="UNSTUCK Design System & UI Kit"
        subtitle="Reusable tokens, typography scale, interactive controls, and enterprise SaaS patterns (Group A)"
        badge={<StatusBadge label="v1.0 Foundation" tone="info" />}
        actions={
          <Button
            variant="secondary"
            iconLeft={<Palette className="w-4 h-4" />}
            onClick={() => setTab('tokens')}
          >
            Nunito Sans · 4px Grid
          </Button>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: 'tokens', label: '1. Tokens' },
          { id: 'typography', label: '2. Typography' },
          { id: 'forms', label: '3. Buttons & Forms' },
          { id: 'tables', label: '4. Tables & Badges' },
          { id: 'charts', label: '5. Charts' },
          { id: 'overlays', label: '6–7. Modals & Drawers' },
          { id: 'motion', label: '8. Motion System' },
        ]}
      />

      {tab === 'tokens' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {colorTokens.map((c) => (
              <Card key={c.name} padding="sm" className="flex flex-col gap-3">
                <div
                  className="h-16 rounded-[8px] border border-[#E5E7EB]"
                  style={{ backgroundColor: c.hex }}
                />
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[13.5px] font-bold text-[#202224]">{c.name}</span>
                    <code className="text-[11.5px] font-semibold text-[#4379EE] bg-[#EEF4FF] px-1.5 py-0.5 rounded">
                      {c.hex}
                    </code>
                  </div>
                  <p className="text-[12px] text-[#6B7280] mt-1">{c.usage}</p>
                </div>
              </Card>
            ))}
          </div>

          <Card>
            <h3 className="text-[16px] font-bold text-[#202224] mb-3">Layout & Spacing System (4px Scale)</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[13px]">
              <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                <div className="text-[#6B7280] text-[12px]">Sidebar Width</div>
                <div className="font-bold text-[#202224] mt-0.5">240px (72px collapsed)</div>
              </div>
              <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                <div className="text-[#6B7280] text-[12px]">Top Navigation</div>
                <div className="font-bold text-[#202224] mt-0.5">70px sticky bar</div>
              </div>
              <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                <div className="text-[#6B7280] text-[12px]">Card / Input Radius</div>
                <div className="font-bold text-[#202224] mt-0.5">10px cards / 7px inputs</div>
              </div>
              <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB]">
                <div className="text-[#6B7280] text-[12px]">Content Padding</div>
                <div className="font-bold text-[#202224] mt-0.5">24–28px desktop / 16px mobile</div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'typography' && (
        <Card className="space-y-5">
          <div className="border-b border-[#E5E7EB] pb-3">
            <h3 className="text-[16px] font-bold text-[#202224]">Nunito Sans Hierarchy</h3>
            <p className="text-[12.5px] text-[#6B7280]">Intentional weights and tabular figures for crisp financial & attendance data.</p>
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            {[
              { role: 'KPI Metric Figure', spec: '30px / Bold / Tabular', sample: '₹59,30,000', cls: 'text-[30px] font-bold tabular-nums' },
              { role: 'Page Title', spec: '24px / Bold / -0.01em', sample: 'Employee Directory & Lifecycle', cls: 'text-[24px] font-bold tracking-tight' },
              { role: 'Section Heading', spec: '18px / Bold', sample: 'Sales Pipeline & Revenue Velocity', cls: 'text-[18px] font-bold' },
              { role: 'Card Heading', spec: '15px / Bold', sample: 'Attendance Overview — Today', cls: 'text-[15px] font-bold' },
              { role: 'Body / Table Cell', spec: '13.5px / Regular–Medium', sample: 'Northstar Creative Studio operates in Asia/Kolkata with INR reporting.', cls: 'text-[13.5px]' },
              { role: 'Supporting Label', spec: '12px / Medium / #6B7280', sample: 'Updated 10 Dec 2026 at 11:45 AM IST', cls: 'text-[12px] text-[#6B7280]' },
            ].map((row) => (
              <div key={row.role} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div className="w-56 shrink-0">
                  <div className="text-[13px] font-bold text-[#202224]">{row.role}</div>
                  <div className="text-[11.5px] text-[#6B7280]">{row.spec}</div>
                </div>
                <div className={`flex-1 ${row.cls}`}>{row.sample}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'forms' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="space-y-4">
            <h3 className="text-[15px] font-bold text-[#202224]">Button Variants & Interaction States</h3>
            <div className="flex flex-wrap gap-2.5">
              <Button variant="primary" iconLeft={<Plus className="w-4 h-4" />}>Add Employee</Button>
              <Button variant="secondary" iconLeft={<Download className="w-4 h-4" />}>Export Report</Button>
              <Button variant="tertiary">View Details</Button>
              <Button variant="destructive" iconLeft={<Trash2 className="w-4 h-4" />}>Deactivate</Button>
              <Button variant="icon" aria-label="Filter"><SlidersHorizontal className="w-4 h-4" /></Button>
            </div>
            <div className="pt-2 border-t border-[#E5E7EB] flex flex-wrap gap-2.5 items-center">
              <Button
                variant="primary"
                loading={loadingBtn}
                onClick={() => {
                  setLoadingBtn(true);
                  setTimeout(() => setLoadingBtn(false), 1200);
                }}
              >
                {loadingBtn ? 'Saving Record...' : 'Click for Loading State'}
              </Button>
              <Button variant="primary" disabled>Disabled Primary</Button>
              <Button variant="secondary" disabled>Disabled Secondary</Button>
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="text-[15px] font-bold text-[#202224]">Form Controls & Validation</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <FormField label="Employee Name" required hint="Full legal name">
                <Input defaultValue="Ananya Sharma" />
              </FormField>
              <FormField label="Department" required>
                <Select defaultValue="Design">
                  <option>Design</option>
                  <option>Development</option>
                  <option>Sales</option>
                </Select>
              </FormField>
              <FormField label="Work Email" required error="Please enter a valid @northstarstudio.in email">
                <Input hasError defaultValue="ananya@" />
              </FormField>
              <FormField label="Disabled Field">
                <Input disabled value="EMP-014 (Auto-generated)" />
              </FormField>
            </div>
            <FormField label="Notes">
              <Textarea rows={2} placeholder="Add onboarding notes or context..." />
            </FormField>
          </Card>
        </div>
      )}

      {tab === 'tables' && (
        <div className="space-y-6">
          <Card>
            <h3 className="text-[15px] font-bold text-[#202224] mb-3">Semantic Status Badges (Icon + Color + Text)</h3>
            <div className="flex flex-wrap gap-2.5">
              <StatusBadge label="Present" />
              <StatusBadge label="Active" />
              <StatusBadge label="Approved" />
              <StatusBadge label="Won" />
              <StatusBadge label="Pending" />
              <StatusBadge label="Late" />
              <StatusBadge label="On Leave" />
              <StatusBadge label="Negotiation" />
              <StatusBadge label="Absent" />
              <StatusBadge label="Overdue" />
              <StatusBadge label="Rejected" />
              <StatusBadge label="New" />
              <StatusBadge label="Qualified" />
              <StatusBadge label="Inactive" />
            </div>
          </Card>

          <Card padding="none">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#202224]">Standard SaaS Data Table</h3>
              <div className="relative w-56">
                <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input placeholder="Filter sample rows..." className="pl-8 h-8 text-[12.5px]" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase tracking-wider text-[#6B7280]">
                    <th className="py-3 px-4">Person</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Monthly Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-[13px]">
                  {[
                    { name: 'Ananya Sharma', role: 'UI/UX Designer', dept: 'Design', status: 'Present', val: '₹1,35,000', init: 'AS', color: '#4379EE' },
                    { name: 'Rohan Verma', role: 'Frontend Developer', dept: 'Development', status: 'Present', val: '₹1,18,000', init: 'RV', color: '#0F8A58' },
                    { name: 'Sneha Kulkarni', role: 'Digital Marketing Executive', dept: 'Marketing', status: 'Late', val: '₹72,000', init: 'SK', color: '#DB2777' },
                  ].map((r) => (
                    <tr key={r.name} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3 px-4 flex items-center gap-2.5">
                        <Avatar name={r.name} initials={r.init} color={r.color} size="sm" />
                        <div>
                          <div className="font-semibold text-[#202224]">{r.name}</div>
                          <div className="text-[11.5px] text-[#6B7280]">{r.role}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#4B5563]">{r.dept}</td>
                      <td className="py-3 px-4"><StatusBadge label={r.status} /></td>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums">{r.val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalItems={14} pageSize={5} onPageChange={setPage} />
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <EmptyState
              icon={<Sparkles className="w-5 h-5" />}
              title="No matching records found"
              description="Try adjusting your date range or clearing active department filters."
              action={<Button variant="secondary" size="sm">Clear Filters</Button>}
            />
            <Card className="space-y-3">
              <div className="text-[14px] font-bold text-[#202224]">Loading Skeleton State</div>
              <SkeletonBlock className="h-5 w-1/2" />
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-5/6" />
              <div className="w-full h-16 px-4 rounded-[8px] border border-[#E5E7EB] bg-[#F8FAFC] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Avatar name="Ananya Sharma" size="sm" />
                  <Avatar name="Aarav Mehta" size="sm" />
                  <Avatar name="Vayu Mobility Pvt Ltd" kind="company" size="sm" />
                </div>
                <div className="text-[12px] text-[#6B7280]">Name-seeded round avatars &amp; company emblems</div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'charts' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <h3 className="text-[15px] font-bold text-[#202224] mb-4">Donut Distribution</h3>
            <DonutChart
              centerValue={14}
              centerLabel="Employees"
              segments={[
                { label: 'Present', value: 10, color: '#16A36A' },
                { label: 'Late', value: 2, color: '#E9A23B' },
                { label: 'On Leave', value: 1, color: '#4379EE' },
                { label: 'Absent', value: 1, color: '#DC5252' },
              ]}
            />
          </Card>
          <Card>
            <h3 className="text-[15px] font-bold text-[#202224] mb-4">Stage Bar Chart</h3>
            <BarChart
              data={[
                { label: 'New', value: 540, color: '#4385DB', formattedValue: '₹5.4 L' },
                { label: 'Qual', value: 780, color: '#4379EE', formattedValue: '₹7.8 L' },
                { label: 'Prop', value: 2240, color: '#E9A23B', formattedValue: '₹22.4 L' },
                { label: 'Neg', value: 1450, color: '#7C3AED', formattedValue: '₹14.5 L' },
                { label: 'Won', value: 920, color: '#16A36A', formattedValue: '₹9.2 L' },
              ]}
            />
          </Card>
          <Card>
            <h3 className="text-[15px] font-bold text-[#202224] mb-4">Trend Area Chart</h3>
            <LineTrendChart
              unitPrefix="₹"
              data={[
                { label: 'Jul', value: 12 },
                { label: 'Aug', value: 16 },
                { label: 'Sep', value: 14 },
                { label: 'Oct', value: 21 },
                { label: 'Nov', value: 25 },
                { label: 'Dec', value: 29 },
              ]}
            />
          </Card>
        </div>
      )}

      {tab === 'overlays' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card className="space-y-3">
            <div className="w-9 h-9 rounded-[8px] bg-[#EEF4FF] text-[#4379EE] flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-[15px] font-bold text-[#202224]">Standard Form Modal</h3>
            <p className="text-[12.5px] text-[#6B7280]">Used for Add Lead, Add Shift, and Create Deal workflows.</p>
            <Button onClick={() => setSampleModal(true)}>Open Modal</Button>
          </Card>
          <Card className="space-y-3">
            <div className="w-9 h-9 rounded-[8px] bg-[#FEF2F2] text-[#DC5252] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-[15px] font-bold text-[#202224]">Confirmation Dialog</h3>
            <p className="text-[12.5px] text-[#6B7280]">Protects sensitive operations like deactivating staff or deleting roles.</p>
            <Button variant="destructive" onClick={() => setSampleConfirm(true)}>Open Confirm</Button>
          </Card>
          <Card className="space-y-3">
            <div className="w-9 h-9 rounded-[8px] bg-[#ECFDF5] text-[#16A36A] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="text-[15px] font-bold text-[#202224]">Slide-over Drawer</h3>
            <p className="text-[12.5px] text-[#6B7280]">Used for Notification Center, quick edits, and activity logging.</p>
            <Button variant="secondary" onClick={() => setSampleDrawer(true)}>Open Drawer</Button>
          </Card>
        </div>
      )}

      {tab === 'motion' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="space-y-4">
            <h3 className="text-[15px] font-bold text-[#202224]">Numeric Interpolation & Springs</h3>
            <div className="text-[28px] font-extrabold text-[#4379EE] tabular-nums">
              <AnimatedNumber
                value={demoCount}
                formatter={(n) => `₹${Math.round(n).toLocaleString('en-IN')}`}
              />
            </div>
            <p className="text-[12.5px] text-[#6B7280]">
              KPI values interpolate smoothly on mount and data updates while respecting <code>prefers-reduced-motion</code>.
            </p>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => setDemoCount((c) => c + 450000)}>+ ₹4.5L Deal</Button>
              <Button size="sm" variant="secondary" onClick={triggerWinConfetti}>Win Confetti</Button>
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="text-[15px] font-bold text-[#202224]">Shift Radial Gauge & Pulse</h3>
            <div className="flex items-center gap-5">
              <ShiftRadialGauge minutesWorked={demoGaugeMins} status="working" size={104} />
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[13px] font-semibold">
                  <LivePulseBeacon tone="success" /> Checked In
                </div>
                <div className="flex items-center gap-2 text-[13px] font-semibold">
                  <LivePulseBeacon tone="warning" /> On Break
                </div>
                <Button size="sm" variant="secondary" onClick={() => setDemoGaugeMins((m) => (m >= 540 ? 120 : m + 90))}>
                  Advance Shift (+1.5h)
                </Button>
              </div>
            </div>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-[15px] font-bold text-[#202224]">Segmented Control & Signal Flow</h3>
            <SegmentedPillGroup
              value={demoSeg}
              onChange={setDemoSeg}
              options={[
                { id: 'today', label: 'Today' },
                { id: 'week', label: 'This Week' },
                { id: 'month', label: 'This Month' },
              ]}
            />
            <div className="pt-2 flex items-center gap-4">
              <div className="p-2.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB] flex-1">
                <div className="text-[11px] font-semibold text-[#6B7280]">SVG Signal Connector</div>
                <AnimatedSignalConnector active={signalActive} done={!signalActive} />
              </div>
              <Button size="sm" variant="secondary" onClick={() => setSignalActive((s) => !s)}>
                {signalActive ? 'Complete' : 'Pulse'}
              </Button>
            </div>
            <ul className="space-y-1 text-[12px] text-[#6B7280] pt-1">
              <li>• <strong>Nunito Sans + Fira Code</strong> paired with Stitch tokens.</li>
              <li>• <strong>Accessibility</strong>: Wrapped in <code>MotionConfig reducedMotion="user"</code>.</li>
            </ul>
          </Card>
        </div>
      )}

      <Modal
        open={sampleModal}
        onClose={() => setSampleModal(false)}
        title="Sample Form Modal"
        subtitle="Demonstrating consistent header, scrollable body, and footer actions"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSampleModal(false)}>Cancel</Button>
            <Button onClick={() => setSampleModal(false)}>Save Changes</Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Sample Title" required>
            <Input defaultValue="Q1 Design Retainer" />
          </FormField>
          <FormField label="Owner">
            <Select><option>Vikramaditya Rao</option><option>Arjun Sengupta</option></Select>
          </FormField>
        </div>
      </Modal>

      <ConfirmDialog
        open={sampleConfirm}
        onClose={() => setSampleConfirm(false)}
        onConfirm={() => {}}
        title="Confirm Sensitive Action"
        message="This action updates employee access permissions across UNSTUCK. Are you sure you want to proceed?"
        confirmLabel="Confirm Action"
        destructive
      />

      <Drawer
        open={sampleDrawer}
        onClose={() => setSampleDrawer(false)}
        title="Sample Slide-Over Drawer"
        subtitle="Non-blocking detail inspection"
      >
        <p className="text-[13px] text-[#4B5563]">
          Drawers preserve list context while letting users inspect records, review audit logs, or log a quick call.
        </p>
      </Drawer>
    </div>
  );
};
