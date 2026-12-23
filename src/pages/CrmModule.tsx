import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Contact2,
  Download,
  Kanban,
  List,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Search,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ActivityType, DealStage, LeadSource, LeadStatus, Priority, TaskStatus } from '../types';
import { exportToCSV, formatDate, formatINR, TODAY_ISO } from '../utils/formatters';
import { BarChart, DonutChart, LineTrendChart } from '../components/ui/Charts';
import {
  AnimatedNumber,
  AnimatedStageBar,
  SegmentedPillGroup,
  StaggerContainer,
  StaggerItem,
  UNSTUCK_SPRING,
} from '../components/ui/MotionPrimitives';
import { motion } from 'motion/react';
import {
  Avatar,
  Button,
  Card,
  EmptyState,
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
   1. CRM OVERVIEW (34)
   ========================================================= */
export const CrmOverviewPage: React.FC = () => {
  const { leads, deals, navigate, isNewOrg } = useApp();

  const totalLeads = isNewOrg ? leads.length : 84 + Math.max(0, leads.length - 4);
  const newLeads = isNewOrg ? leads.filter((l) => l.status === 'New').length : 19;
  const qualifiedLeads = isNewOrg ? leads.filter((l) => l.status === 'Qualified').length : 31;
  const activeDeals = isNewOrg
    ? deals.filter((d) => d.stage !== 'Won' && d.stage !== 'Lost').length
    : 27 + Math.max(0, deals.filter((d) => d.stage !== 'Won' && d.stage !== 'Lost').length - 8);
  const wonDeals = isNewOrg
    ? deals.filter((d) => d.stage === 'Won').length
    : 12 + Math.max(0, deals.filter((d) => d.stage === 'Won').length - 1);
  const conversionRate = isNewOrg
    ? totalLeads > 0
      ? `${((wonDeals / totalLeads) * 100).toFixed(1)}%`
      : '0%'
    : '24.8%';

  return (
    <div className="space-y-6">
      <PageHeader
        title="CRM Overview"
        subtitle="Lead velocity, pipeline health, and sales team follow-ups for December 2026."
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate('deals')}>Open Pipeline</Button>
            <Button iconLeft={<Plus className="w-4 h-4" />} onClick={() => navigate('leads')}>
              Create Lead
            </Button>
          </>
        }
      />

      {/* 6 Stitch CRM KPI Cards */}
      <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { label: 'Total Leads', val: totalLeads, color: '#202224' },
          { label: 'New Leads', val: newLeads, color: '#004788' },
          { label: 'Qualified', val: qualifiedLeads, color: '#202224' },
          { label: 'Active Deals', val: activeDeals, color: '#202224' },
          { label: 'Won Deals', val: wonDeals, color: '#005232' },
          { label: 'Conversion Rate', val: conversionRate, color: '#202224' },
        ].map((k) => (
          <StaggerItem key={k.label}>
            <Card padding="sm">
              <div className="text-[12.5px] text-[#6B7280]">{k.label}</div>
              <div className="text-[24px] font-bold tabular-nums mt-1" style={{ color: k.color }}>
                {typeof k.val === 'number' ? <AnimatedNumber value={k.val} /> : k.val}
              </div>
            </Card>
          </StaggerItem>
        ))}
      </StaggerContainer>

      {/* Stitch 5-col Lead Source Distribution + 7-col Recent Leads & Follow-Ups */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <Card className="lg:col-span-5 flex flex-col gap-4">
          <h3 className="text-[17px] font-semibold text-[#202224]">Lead Source Distribution</h3>
          <div className="flex flex-col gap-3">
            {(isNewOrg
              ? [
                  {
                    label: 'Website Inbound',
                    count: leads.filter((l) => l.source === 'Website').length,
                    color: '#4379EE',
                  },
                  {
                    label: 'Client Referrals',
                    count: leads.filter((l) => l.source === 'Referral').length,
                    color: '#16A36A',
                  },
                  {
                    label: 'LinkedIn & Ads',
                    count: leads.filter((l) => l.source === 'Social Media' || l.source === 'Advertisement').length,
                    color: '#3C77C5',
                  },
                  {
                    label: 'Email Campaigns',
                    count: leads.filter((l) => l.source === 'Email Campaign').length,
                    color: '#9D6D28',
                  },
                ].map((s) => {
                  const pct = totalLeads > 0 ? Math.round((s.count / totalLeads) * 100) : 0;
                  return { label: s.label, countLabel: `${pct}% (${s.count})`, pct, color: s.color };
                })
              : [
                  { label: 'Website Inbound', countLabel: '38% (32)', pct: 38, color: '#4379EE' },
                  { label: 'Client Referrals', countLabel: '29% (24)', pct: 29, color: '#16A36A' },
                  { label: 'LinkedIn & Ads', countLabel: '21% (18)', pct: 21, color: '#3C77C5' },
                  { label: 'Email Campaigns', countLabel: '12% (10)', pct: 12, color: '#9D6D28' },
                ]
            ).map((src, i) => (
              <AnimatedStageBar
                key={src.label}
                label={src.label}
                valueLabel={src.countLabel}
                percent={src.pct}
                barColor={src.color}
                delay={i * 0.06}
              />
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[17px] font-semibold text-[#202224]">Recent Leads &amp; Follow-Ups</h3>
            <button
              type="button"
              onClick={() => navigate('leads')}
              className="text-[12.5px] font-semibold text-[#2D60D3] hover:underline cursor-pointer"
            >
              View All Leads
            </button>
          </div>
          <ul className="divide-y divide-[#E5E7EB]">
            {leads.slice(0, 4).map((l) => (
              <li
                key={l.id}
                onClick={() => navigate('lead-detail', l.id)}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#F8FAFC] px-2 -mx-2 rounded-[8px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={l.name} size="sm" />
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold text-[#202224] truncate">
                      {l.name} · {l.company}
                    </div>
                    <div className="text-[12.5px] text-[#6B7280] truncate">
                      {l.source} · Est. {formatINR(l.estimatedValueINR)} · Owner: {l.ownerName}
                    </div>
                  </div>
                </div>
                <StatusBadge label={l.status} showIcon={false} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
};

/* =========================================================
   2. LEADS DIRECTORY + ADD LEAD + LEAD DETAIL (35-37)
   ========================================================= */
export const LeadsPage: React.FC = () => {
  const { leads, employees, addLead, updateLead, convertLead, navigate, pushToast, isNewOrg } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [addOpen, setAddOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '+91 ',
    source: 'Website' as LeadSource,
    ownerId: 'emp-4',
    priority: 'Medium' as Priority,
    estimatedValueINR: 450000,
    interestedService: '',
    description: '',
  });
  const [err, setErr] = useState('');

  const availableSales = employees.filter((e) => e.department === 'Sales');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (q && !l.name.toLowerCase().includes(q) && !l.company.toLowerCase().includes(q) && !l.email.toLowerCase().includes(q)) {
        return false;
      }
      if (statusFilter !== 'All' && l.status !== statusFilter) return false;
      if (sourceFilter !== 'All' && l.source !== sourceFilter) return false;
      return true;
    });
  }, [leads, search, statusFilter, sourceFilter]);

  const duplicateEmail = form.email && leads.some((l) => l.email.toLowerCase() === form.email.toLowerCase());

  const handleAddLead = () => {
    if (!form.name.trim() || !form.company.trim() || !form.email.includes('@')) {
      setErr('Lead name, company, and valid email are required.');
      return;
    }
    const owner = employees.find((e) => e.id === form.ownerId);
    addLead({
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      source: form.source,
      ownerId: form.ownerId,
      ownerName: owner?.name ?? 'Vikramaditya Rao',
      status: 'New',
      priority: form.priority,
      estimatedValueINR: form.estimatedValueINR,
      interestedService: form.interestedService || 'Digital Retainer',
      description: form.description,
      tags: [form.source],
    });
    setForm({
      name: '',
      company: '',
      email: '',
      phone: '+91 ',
      source: 'Website',
      ownerId: 'emp-4',
      priority: 'Medium',
      estimatedValueINR: 450000,
      interestedService: '',
      description: '',
    });
    setErr('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Leads"
        subtitle="Capture inbound inquiries, assign available sales reps, and convert qualified leads into deals"
        badge={<StatusBadge label={`${isNewOrg ? leads.length : 84 + Math.max(0, leads.length - 4)} total`} tone="info" showIcon={false} />}
        actions={
          <>
            <Button
              variant="secondary"
              iconLeft={<Download className="w-4 h-4" />}
              onClick={() => {
                exportToCSV(
                  'northstar_leads.csv',
                  ['Name', 'Company', 'Email', 'Source', 'Owner', 'Status', 'Priority', 'Est. Value'],
                  filtered.map((l) => [l.name, l.company, l.email, l.source, l.ownerName, l.status, l.priority, l.estimatedValueINR])
                );
                pushToast({ type: 'success', title: 'Leads exported' });
              }}
            >
              Export Leads
            </Button>
            <Button iconLeft={<Plus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>
              Create Lead
            </Button>
          </>
        }
      />

      <Card padding="sm">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search lead, company, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              {['New', 'Contacted', 'Qualified', 'Unqualified', 'Converted'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
            <Select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
              <option value="All">All Sources</option>
              {['Website', 'Referral', 'Social Media', 'Advertisement', 'Email Campaign', 'Direct'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </div>
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2 bg-[#EEF4FF] px-3 py-1.5 rounded-[7px]">
              <span className="text-[12px] font-bold text-[#4379EE]">{selectedIds.length} selected</span>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  selectedIds.forEach((id) => updateLead(id, { status: 'Qualified' }));
                  setSelectedIds([]);
                  pushToast({ type: 'success', title: 'Bulk updated to Qualified' });
                }}
              >
                Mark Qualified
              </Button>
            </div>
          )}
        </div>
      </Card>

      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                <th className="py-3 px-4 w-8">
                  <input
                    type="checkbox"
                    aria-label="Select all leads"
                    checked={selectedIds.length === filtered.length && filtered.length > 0}
                    onChange={(e) => setSelectedIds(e.target.checked ? filtered.map((l) => l.id) : [])}
                    className="accent-[#4379EE]"
                  />
                </th>
                <th className="py-3 px-4">Lead Name</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4">Est. Value</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(l.id)}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          prev.includes(l.id) ? prev.filter((x) => x !== l.id) : [...prev, l.id]
                        )
                      }
                      className="accent-[#4379EE]"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => navigate('lead-detail', l.id)}
                      className="flex items-center gap-2.5 text-left cursor-pointer group"
                    >
                      <Avatar name={l.name} size="sm" />
                      <div>
                        <div className="font-bold text-[#202224] group-hover:text-[#4379EE]">{l.name}</div>
                        <div className="text-[11.5px] text-[#6B7280]">{l.email}</div>
                      </div>
                    </button>
                  </td>
                  <td className="py-3 px-4 font-medium">{l.company}</td>
                  <td className="py-3 px-4 text-[#4B5563]">{l.source}</td>
                  <td className="py-3 px-4 text-[#4B5563]">
                    <div className="flex items-center gap-1.5">
                      <Avatar name={l.ownerName} size="xs" />
                      <span>{l.ownerName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-semibold tabular-nums">{formatINR(l.estimatedValueINR)}</td>
                  <td className="py-3 px-4"><StatusBadge label={l.priority} /></td>
                  <td className="py-3 px-4"><StatusBadge label={l.status} /></td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex gap-1.5">
                      <Button variant="tertiary" size="sm" onClick={() => navigate('lead-detail', l.id)}>
                        View
                      </Button>
                      {l.status !== 'Converted' && (
                        <Button variant="secondary" size="sm" onClick={() => convertLead(l.id)}>
                          Convert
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
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Create New Lead"
        subtitle="Sales availability is shown alongside lead owners"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAddLead}>Create Lead</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Lead Name" required>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Rohan Mehta" />
          </FormField>
          <FormField label="Company Name" required>
            <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="e.g., Veritas Wealth" />
          </FormField>
          <FormField
            label="Email"
            required
            error={duplicateEmail ? 'Duplicate email detected in existing Leads!' : undefined}
          >
            <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="rohan@company.in" />
          </FormField>
          <FormField label="Phone">
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </FormField>
          <FormField label="Lead Source">
            <Select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value as LeadSource })}>
              {['Website', 'Referral', 'Social Media', 'Advertisement', 'Email Campaign', 'Direct', 'Other'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Assign Owner (Available Today)">
            <Select value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })}>
              {availableSales.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.status})
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Priority">
            <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </Select>
          </FormField>
          <FormField label="Estimated Deal Value (INR)">
            <Input
              type="number"
              value={form.estimatedValueINR}
              onChange={(e) => setForm({ ...form, estimatedValueINR: Number(e.target.value) })}
            />
          </FormField>
          <FormField label="Interested Service" className="sm:col-span-2">
            <Input value={form.interestedService} onChange={(e) => setForm({ ...form, interestedService: e.target.value })} placeholder="e.g., Brand Design & Web Platform" />
          </FormField>
          <FormField label="Description" className="sm:col-span-2" error={err}>
            <Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </FormField>
        </div>
      </Modal>
    </div>
  );
};

export const LeadDetailPage: React.FC = () => {
  const { selectedId, leads, activities, convertLead, updateLead, addActivity, currentUser, navigate } = useApp();
  const lead = leads.find((l) => l.id === selectedId) ?? leads[0];
  const [noteOpen, setNoteOpen] = useState<ActivityType | null>(null);
  const [actTitle, setActTitle] = useState('');

  if (!lead) {
    return (
      <div className="space-y-4">
        <Button variant="tertiary" size="sm" onClick={() => navigate('leads')}>← Back to Leads</Button>
        <EmptyState
          icon={<Sparkles className="w-5 h-5" />}
          title="No leads yet"
          description="Create your first lead to view its profile and sales timeline."
          action={<Button onClick={() => navigate('leads')}>Go to Leads</Button>}
        />
      </div>
    );
  }
  const leadActs = activities.filter((a) => a.relatedId === lead.id);

  return (
    <div className="space-y-6">
      <Button variant="tertiary" size="sm" onClick={() => navigate('leads')}>← Back to Leads</Button>

      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Avatar name={lead.name} size="lg" />
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-[22px] font-bold text-[#202224]">{lead.name}</h1>
                <StatusBadge label={lead.status} />
                <StatusBadge label={lead.priority} />
              </div>
              <p className="text-[13.5px] text-[#6B7280] mt-1">
                {lead.company} · Owner: <strong className="text-[#202224]">{lead.ownerName}</strong> · Est. Value:{' '}
                <strong className="text-[#202224]">{formatINR(lead.estimatedValueINR)}</strong>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Select
              value={lead.status}
              onChange={(e) => updateLead(lead.id, { status: e.target.value as LeadStatus })}
              className="w-36"
            >
              {['New', 'Contacted', 'Qualified', 'Unqualified', 'Converted'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
            {lead.status !== 'Converted' && (
              <Button iconLeft={<ArrowRight className="w-4 h-4" />} onClick={() => convertLead(lead.id)}>
                Convert to Deal
              </Button>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="space-y-3">
          <h3 className="text-[15px] font-bold text-[#202224]">Lead Details</h3>
          <div className="space-y-2 text-[13px]">
            <div><span className="text-[#6B7280] block text-[11.5px]">Email</span><strong>{lead.email}</strong></div>
            <div><span className="text-[#6B7280] block text-[11.5px]">Phone</span><strong>{lead.phone}</strong></div>
            <div><span className="text-[#6B7280] block text-[11.5px]">Lead Source</span><strong>{lead.source}</strong></div>
            <div><span className="text-[#6B7280] block text-[11.5px]">Interested Service</span><strong>{lead.interestedService}</strong></div>
            <div><span className="text-[#6B7280] block text-[11.5px]">Description</span><p className="text-[#4B5563] mt-0.5">{lead.description}</p></div>
          </div>
        </Card>

        <Card className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-[#202224]">Activity Timeline</h3>
            <div className="flex flex-wrap gap-1.5">
              {(['Call', 'Email', 'Meeting', 'Note'] as ActivityType[]).map((t) => (
                <Button key={t} size="sm" variant="secondary" onClick={() => setNoteOpen(t)}>
                  + Log {t}
                </Button>
              ))}
            </div>
          </div>
          {leadActs.length === 0 ? (
            <EmptyState
              icon={<Activity className="w-5 h-5" />}
              title="No logged activities yet"
              description="Log a call, email, or discovery meeting to build this lead's timeline."
            />
          ) : (
            <div className="space-y-2.5">
              {leadActs.map((a) => (
                <div key={a.id} className="p-3 rounded-[8px] border border-[#E5E7EB] flex items-center justify-between">
                  <div>
                    <div className="text-[13px] font-bold text-[#202224]">{a.title}</div>
                    <div className="text-[11.5px] text-[#6B7280]">{a.type} · {a.assignedEmployeeName} · {formatDate(a.dueDate)}</div>
                  </div>
                  <StatusBadge label={a.status} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal
        open={Boolean(noteOpen)}
        onClose={() => setNoteOpen(null)}
        title={`Log ${noteOpen ?? ''} for ${lead.name}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setNoteOpen(null)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!actTitle.trim() || !noteOpen) return;
                addActivity({
                  type: noteOpen,
                  title: actTitle.trim(),
                  description: `Logged for ${lead.company}`,
                  relatedType: 'Lead',
                  relatedId: lead.id,
                  relatedName: lead.name,
                  companyName: lead.company,
                  assignedEmployeeId: currentUser.id,
                  assignedEmployeeName: currentUser.name,
                  dueDate: TODAY_ISO,
                  status: 'Completed',
                });
                setActTitle('');
                setNoteOpen(null);
              }}
            >
              Save Activity
            </Button>
          </>
        }
      >
        <FormField label="Summary" required>
          <Input value={actTitle} onChange={(e) => setActTitle(e.target.value)} placeholder="e.g., Completed 20-min scoping call" />
        </FormField>
      </Modal>
    </div>
  );
};

/* =========================================================
   3. CONTACTS & COMPANIES (38-41)
   ========================================================= */
export const ContactsPage: React.FC = () => {
  const { contacts, companies, employees, deals, addContact, navigate, pushToast, isNewOrg } = useApp();
  const [search, setSearch] = useState('');
  const [selectedContactId, setSelectedContactId] = useState(contacts[0]?.id ?? 'cont-1');
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [compId, setCompId] = useState(companies[0]?.id ?? 'comp-1');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+91 ');

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.companyName.toLowerCase().includes(search.toLowerCase())
  );

  const activeContact = filtered.find((c) => c.id === selectedContactId) ?? filtered[0] ?? contacts[0];
  const activeContactDeals = deals.filter((d) => d.companyId === activeContact?.companyId);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Contacts"
        subtitle="Manage client stakeholders and communication history"
        badge={<StatusBadge label={`${isNewOrg ? contacts.length : 126 + Math.max(0, contacts.length - 4)} total`} tone="info" showIcon={false} />}
        actions={
          <Button iconLeft={<Plus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>
            Add Contact
          </Button>
        }
      />

      <Card padding="sm">
        <div className="relative max-w-sm">
          <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input placeholder="Search contact, company, email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8" />
        </div>
      </Card>

      {/* Stitch Split View: 7-col Table + 5-col Contact Detail Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <Card padding="none" className="xl:col-span-7">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-semibold text-[#202224]">
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Last Touch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {filtered.map((c) => {
                  const selected = activeContact?.id === c.id;
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedContactId(c.id)}
                      className={`cursor-pointer transition-colors ${
                        selected ? 'bg-[#EEF0FF]/45' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={c.name} size="sm" />
                          <div>
                            <div className="font-semibold text-[#202224]">{c.name}</div>
                            <div className="text-[11.5px] text-[#6B7280]">{c.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#2D60D3] font-medium">{c.companyName}</td>
                      <td className="py-3 px-4">
                        <StatusBadge label={c.jobTitle} tone="info" showIcon={false} />
                      </td>
                      <td className="py-3 px-4 text-[#6B7280] tabular-nums whitespace-nowrap">{formatDate(c.lastInteraction)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {activeContact && (
          <Card className="xl:col-span-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar name={activeContact.name} size="lg" />
                <div>
                  <h2 className="text-[17px] font-semibold text-[#202224]">{activeContact.name}</h2>
                  <p className="text-[12.5px] text-[#6B7280]">
                    {activeContact.jobTitle} · {activeContact.companyName}
                  </p>
                </div>
              </div>
              <Button variant="tertiary" size="sm" onClick={() => navigate('contact-detail', activeContact.id)}>
                Full Profile
              </Button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#E5E7EB] text-[12.5px]">
              <div>
                <dt className="text-[11px] font-semibold uppercase text-[#6B7280]">Email</dt>
                <dd className="text-[#202224] mt-0.5 break-all">{activeContact.email}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase text-[#6B7280]">Phone</dt>
                <dd className="text-[#202224] mt-0.5 tabular-nums">{activeContact.phone}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase text-[#6B7280]">City</dt>
                <dd className="text-[#202224] mt-0.5">{activeContact.city}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase text-[#6B7280]">Account Owner</dt>
                <dd className="text-[#202224] mt-0.5 flex items-center gap-1.5">
                  <Avatar name={activeContact.ownerName} size="xs" />
                  {activeContact.ownerName}
                </dd>
              </div>
            </dl>

            <div className="pt-3 border-t border-[#E5E7EB] space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-semibold text-[#202224]">Associated Deals</h3>
                <button type="button" onClick={() => navigate('deals')} className="text-[12px] font-semibold text-[#2D60D3] hover:underline cursor-pointer">
                  View Pipeline
                </button>
              </div>
              {activeContactDeals.slice(0, 2).map((d) => (
                <div
                  key={d.id}
                  onClick={() => navigate('deal-detail', d.id)}
                  className="p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB] hover:border-[#4379EE] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <div className="text-[13px] font-semibold text-[#202224]">{d.name}</div>
                    <div className="text-[11.5px] text-[#6B7280]">{d.stage} · Close {formatDate(d.expectedCloseDate)}</div>
                  </div>
                  <span className="text-[13px] font-bold text-[#202224] tabular-nums">{formatINR(d.valueINR)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E5E7EB] flex items-center gap-2">
              <Button size="sm" onClick={() => pushToast({ type: 'success', title: 'Call logged', message: `Logged call with ${activeContact.name}` })}>
                Log Call
              </Button>
              <Button size="sm" variant="secondary" onClick={() => pushToast({ type: 'info', title: 'Email composer opened', message: activeContact.email })}>
                Send Email
              </Button>
            </div>
          </Card>
        )}
      </div>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Contact"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!name.trim() || !email.includes('@')) return;
                const comp = companies.find((x) => x.id === compId);
                addContact({
                  name: name.trim(),
                  jobTitle: title || 'Director',
                  companyId: compId,
                  companyName: comp?.name ?? '',
                  email: email.trim(),
                  phone: phone.trim(),
                  ownerId: 'emp-4',
                  ownerName: employees.find((e) => e.id === 'emp-4')?.name ?? 'Vikramaditya Rao',
                  city: comp?.city ?? 'Mumbai',
                });
                setName('');
                setEmail('');
                setAddOpen(false);
              }}
            >
              Add Contact
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Full Name" required><Input value={name} onChange={(e) => setName(e.target.value)} /></FormField>
          <FormField label="Job Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="VP Marketing" /></FormField>
          <FormField label="Company">
            <Select value={compId} onChange={(e) => setCompId(e.target.value)}>
              {companies.length > 0 ? (
                companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)
              ) : (
                <option value="">Standalone Contact</option>
              )}
            </Select>
          </FormField>
          <FormField label="Email" required><Input value={email} onChange={(e) => setEmail(e.target.value)} /></FormField>
          <FormField label="Phone"><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></FormField>
        </div>
      </Modal>
    </div>
  );
};

export const ContactDetailPage: React.FC = () => {
  const { selectedId, contacts, deals, activities, navigate } = useApp();
  const contact = contacts.find((c) => c.id === selectedId) ?? contacts[0];
  if (!contact) {
    return (
      <div className="space-y-4">
        <Button variant="tertiary" size="sm" onClick={() => navigate('contacts')}>← Back to Contacts</Button>
        <EmptyState
          icon={<Users className="w-5 h-5" />}
          title="No contacts yet"
          description="Add a contact to view their details, deals, and communication timeline."
          action={<Button onClick={() => navigate('contacts')}>Go to Contacts</Button>}
        />
      </div>
    );
  }
  const relDeals = deals.filter((d) => d.companyId === contact.companyId);
  const relActs = activities.filter((a) => a.relatedId === contact.id || a.companyName === contact.companyName);

  return (
    <div className="space-y-6">
      <Button variant="tertiary" size="sm" onClick={() => navigate('contacts')}>← Back to Contacts</Button>
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Avatar name={contact.name} initials={contact.name.split(' ').map((p) => p[0]).join('').slice(0, 2)} color="#4379EE" size="lg" />
            <div>
              <h1 className="text-[20px] font-bold text-[#202224]">{contact.name}</h1>
              <div className="text-[13px] text-[#6B7280]">
                {contact.jobTitle} at <strong className="text-[#4379EE]">{contact.companyName}</strong> · {contact.city}
              </div>
              <div className="text-[12px] text-[#6B7280] mt-1">{contact.email} · {contact.phone}</div>
            </div>
          </div>
          <Button variant="secondary" onClick={() => navigate('company-detail', contact.companyId)}>
            View Company
          </Button>
        </div>
      </Card>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-3">
          <h3 className="text-[15px] font-bold text-[#202224]">Related Deals ({relDeals.length})</h3>
          {relDeals.map((d) => (
            <div key={d.id} onClick={() => navigate('deal-detail', d.id)} className="p-3 rounded-[8px] border border-[#E5E7EB] hover:border-[#4379EE] cursor-pointer flex justify-between items-center">
              <div>
                <div className="font-bold text-[13px]">{d.name}</div>
                <div className="text-[12px] text-[#6B7280]">{formatINR(d.valueINR)}</div>
              </div>
              <StatusBadge label={d.stage} />
            </div>
          ))}
        </Card>
        <Card className="space-y-3">
          <h3 className="text-[15px] font-bold text-[#202224]">Communication Timeline ({relActs.length})</h3>
          {relActs.map((a) => (
            <div key={a.id} className="p-3 rounded-[8px] border border-[#E5E7EB]">
              <div className="flex justify-between">
                <span className="font-bold text-[13px]">{a.title}</span>
                <StatusBadge label={a.status} />
              </div>
              <div className="text-[11.5px] text-[#6B7280] mt-1">{a.type} · {formatDate(a.dueDate)}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

export const CompaniesPage: React.FC = () => {
  const { companies, contacts, deals, addCompany, navigate, isNewOrg } = useApp();
  const [selectedCompId, setSelectedCompId] = useState(companies[0]?.id ?? 'comp-1');
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('SaaS & Technology');
  const [city, setCity] = useState('Bengaluru, KA');
  const [email, setEmail] = useState('');

  const filtered = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.industry.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase())
  );

  const activeCompany = filtered.find((c) => c.id === selectedCompId) ?? filtered[0] ?? companies[0];
  const compContacts = contacts.filter((ct) => ct.companyId === activeCompany?.id);
  const compDeals = deals.filter((d) => d.companyId === activeCompany?.id);
  const compOpenVal = compDeals.filter((d) => d.stage !== 'Won' && d.stage !== 'Lost').reduce((s, d) => s + d.valueINR, 0);
  const compWonVal = compDeals.filter((d) => d.stage === 'Won').reduce((s, d) => s + d.valueINR, 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Companies"
        subtitle="Client accounts, agency partners, and active account value"
        badge={<StatusBadge label={`${isNewOrg ? companies.length : 38 + Math.max(0, companies.length - 6)} accounts`} tone="info" showIcon={false} />}
        actions={<Button iconLeft={<Plus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>Add Company</Button>}
      />

      <Card padding="sm">
        <div className="relative max-w-sm">
          <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input placeholder="Search company, domain, city..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8" />
        </div>
      </Card>

      {/* Stitch Split View: 7-col Table + 5-col Company Detail Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <Card padding="none" className="xl:col-span-7">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-semibold text-[#202224]">
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Industry</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4 text-right">Open Pipeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {filtered.map((c) => {
                  const openSum = deals
                    .filter((d) => d.companyId === c.id && d.stage !== 'Won' && d.stage !== 'Lost')
                    .reduce((s, d) => s + d.valueINR, 0);
                  const selected = activeCompany?.id === c.id;
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedCompId(c.id)}
                      className={`cursor-pointer transition-colors ${
                        selected ? 'bg-[#EEF0FF]/45' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={c.name} kind="company" size="sm" />
                          <div>
                            <div className="font-semibold text-[#202224]">{c.name}</div>
                            <div className="text-[11.5px] text-[#6B7280]">{c.city}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#6B7280]">{c.industry}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <Avatar name={c.ownerName} size="xs" />
                          <span className="text-[#202224]">{c.ownerName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums">{formatINR(openSum)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {activeCompany && (
          <Card className="xl:col-span-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar name={activeCompany.name} kind="company" size="lg" />
                <div>
                  <h2 className="text-[17px] font-semibold text-[#202224]">{activeCompany.name}</h2>
                  <p className="text-[12.5px] text-[#6B7280]">
                    {activeCompany.industry} · {activeCompany.city} · {activeCompany.size}
                  </p>
                </div>
              </div>
              <Button variant="tertiary" size="sm" onClick={() => navigate('company-detail', activeCompany.id)}>
                Full View
              </Button>
            </div>

            <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E5E7EB] text-[12.5px]">
              <div>
                <dt className="text-[11px] font-semibold uppercase text-[#6B7280]">Website</dt>
                <dd className="text-[#2D60D3] mt-0.5 truncate">{activeCompany.website.replace(/^https?:\/\//, '') || '—'}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase text-[#6B7280]">Account Owner</dt>
                <dd className="text-[#202224] mt-0.5 flex items-center gap-1.5">
                  <Avatar name={activeCompany.ownerName} size="xs" />
                  {activeCompany.ownerName}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase text-[#6B7280]">Open Deals</dt>
                <dd className="font-semibold text-[#202224] mt-0.5 tabular-nums">{formatINR(compOpenVal)}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase text-[#6B7280]">Lifetime Won</dt>
                <dd className="font-semibold text-[#005232] mt-0.5 tabular-nums">{formatINR(compWonVal)}</dd>
              </div>
            </dl>

            <div className="pt-3 border-t border-[#E5E7EB] space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-semibold text-[#202224]">Key Contacts ({compContacts.length})</h3>
                <button type="button" onClick={() => navigate('contacts')} className="text-[12px] font-semibold text-[#2D60D3] hover:underline cursor-pointer">
                  All Contacts
                </button>
              </div>
              {compContacts.map((ct) => (
                <div
                  key={ct.id}
                  onClick={() => navigate('contact-detail', ct.id)}
                  className="p-2.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-between cursor-pointer hover:border-[#4379EE]"
                >
                  <div className="flex items-center gap-2">
                    <Avatar name={ct.name} size="xs" />
                    <div>
                      <div className="text-[12.5px] font-semibold text-[#202224]">{ct.name}</div>
                      <div className="text-[11px] text-[#6B7280]">{ct.jobTitle}</div>
                    </div>
                  </div>
                  <span className="text-[12px] font-semibold text-[#2D60D3]">Open</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E5E7EB] space-y-2">
              <h3 className="text-[14px] font-semibold text-[#202224]">Active Deals ({compDeals.length})</h3>
              {compDeals.slice(0, 2).map((d) => (
                <div
                  key={d.id}
                  onClick={() => navigate('deal-detail', d.id)}
                  className="p-2.5 rounded-[8px] bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-between cursor-pointer hover:border-[#4379EE]"
                >
                  <div>
                    <div className="text-[12.5px] font-semibold text-[#202224]">{d.name}</div>
                    <div className="text-[11px] text-[#6B7280]">Stage: {d.stage} · {d.probability}% prob.</div>
                  </div>
                  <span className="text-[12.5px] font-bold text-[#202224] tabular-nums">{formatINR(d.valueINR)}</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Company"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!name.trim()) return;
                addCompany({
                  name: name.trim(),
                  industry,
                  website: '',
                  email: email || 'hello@company.in',
                  phone: '+91 80 4000 1200',
                  ownerId: 'emp-4',
                  ownerName: 'Vikramaditya Rao',
                  city,
                  size: '50–100 employees',
                  notes: '',
                });
                setName('');
                setAddOpen(false);
              }}
            >
              Save Company
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Company Name" required><Input value={name} onChange={(e) => setName(e.target.value)} /></FormField>
          <FormField label="Industry"><Input value={industry} onChange={(e) => setIndustry(e.target.value)} /></FormField>
          <FormField label="City"><Input value={city} onChange={(e) => setCity(e.target.value)} /></FormField>
          <FormField label="Company Email"><Input value={email} onChange={(e) => setEmail(e.target.value)} /></FormField>
        </div>
      </Modal>
    </div>
  );
};

export const CompanyDetailPage: React.FC = () => {
  const { selectedId, companies, contacts, deals, navigate } = useApp();
  const company = companies.find((c) => c.id === selectedId) ?? companies[0];
  if (!company) {
    return (
      <div className="space-y-4">
        <Button variant="tertiary" size="sm" onClick={() => navigate('companies')}>← Back to Companies</Button>
        <EmptyState
          icon={<Building2 className="w-5 h-5" />}
          title="No companies yet"
          description="Add a company account to view its contacts, deals, and interactions."
          action={<Button onClick={() => navigate('companies')}>Go to Companies</Button>}
        />
      </div>
    );
  }
  const compContacts = contacts.filter((ct) => ct.companyId === company.id);
  const compDeals = deals.filter((d) => d.companyId === company.id);

  return (
    <div className="space-y-6">
      <Button variant="tertiary" size="sm" onClick={() => navigate('companies')}>← Back to Companies</Button>
      <Card>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <Avatar name={company.name} kind="company" size="lg" />
            <div>
              <h1 className="text-[22px] font-bold text-[#202224]">{company.name}</h1>
              <p className="text-[13px] text-[#6B7280] mt-1">
                {company.industry} · {company.city} · {company.size} · Owner: <strong>{company.ownerName}</strong>
              </p>
              <p className="text-[13px] text-[#4B5563] mt-3">{company.notes}</p>
            </div>
          </div>
          <Building2 className="w-7 h-7 text-[#4379EE] shrink-0" />
        </div>
      </Card>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-3">
          <h3 className="text-[15px] font-bold text-[#202224]">Associated Contacts ({compContacts.length})</h3>
          {compContacts.map((ct) => (
            <div key={ct.id} onClick={() => navigate('contact-detail', ct.id)} className="p-3 rounded-[8px] border border-[#E5E7EB] hover:border-[#4379EE] cursor-pointer">
              <div className="font-bold text-[13px]">{ct.name}</div>
              <div className="text-[12px] text-[#6B7280]">{ct.jobTitle} · {ct.email}</div>
            </div>
          ))}
        </Card>
        <Card className="space-y-3">
          <h3 className="text-[15px] font-bold text-[#202224]">Related Deals ({compDeals.length})</h3>
          {compDeals.map((d) => (
            <div key={d.id} onClick={() => navigate('deal-detail', d.id)} className="p-3 rounded-[8px] border border-[#E5E7EB] hover:border-[#4379EE] cursor-pointer flex justify-between items-center">
              <div>
                <div className="font-bold text-[13px]">{d.name}</div>
                <div className="text-[12px] text-[#6B7280]">{formatINR(d.valueINR)} · Close {formatDate(d.expectedCloseDate)}</div>
              </div>
              <StatusBadge label={d.stage} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

/* =========================================================
   4. DEALS & SALES PIPELINE (KANBAN + TABLE + DETAIL) (42-44)
   ========================================================= */
const STAGES: DealStage[] = ['New', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'];

export const DealsPipelinePage: React.FC = () => {
  const { deals, companies, employees, addDeal, moveDealStage, navigate, isNewOrg } = useApp();
  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [dragDealId, setDragDealId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [dealName, setDealName] = useState('');
  const [dealCompanyId, setDealCompanyId] = useState(companies[0]?.id ?? 'comp-1');
  const [dealVal, setDealVal] = useState(650000);
  const [dealStage, setDealStage] = useState<DealStage>('New');
  const [dealClose, setDealClose] = useState('2027-01-15');

  const filtered = deals.filter((d) => ownerFilter === 'All' || d.ownerName === ownerFilter);
  const openDeals = filtered.filter((d) => d.stage !== 'Won' && d.stage !== 'Lost');
  const totalPipeline = openDeals.reduce((s, d) => s + d.valueINR, 0);
  const weightedPipeline = openDeals.reduce((s, d) => s + (d.valueINR * d.probability) / 100, 0);
  const wonThisMonth = filtered.filter((d) => d.stage === 'Won').reduce((s, d) => s + d.valueINR, 0);

  const owners = Array.from(new Set(deals.map((d) => d.ownerName)));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Deals & Sales Pipeline"
        subtitle={
          isNewOrg
            ? `Active Pipeline · ${formatINR(totalPipeline)} across ${openDeals.length} deals`
            : `Q4 FY26 Active Pipeline · ${formatINR(4850000 + Math.max(0, totalPipeline - 4800000))} across ${18 + Math.max(0, openDeals.length - 8)} deals`
        }
        actions={
          <>
            <Select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)} className="w-44">
              <option value="All">All Deal Owners</option>
              {owners.map((o) => <option key={o} value={o}>{o}</option>)}
            </Select>
            <SegmentedPillGroup
              ariaLabel="Pipeline view"
              value={view}
              onChange={setView}
              options={[
                { id: 'kanban', label: 'Kanban', icon: <Kanban className="w-3.5 h-3.5" /> },
                { id: 'table', label: 'Table', icon: <List className="w-3.5 h-3.5" /> },
              ]}
            />
            <Button iconLeft={<Plus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>
              Add Deal
            </Button>
          </>
        }
      />

      {/* Pipeline Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm">
          <div className="text-[12px] text-[#6B7280] font-semibold">Total Pipeline Value</div>
          <div className="text-[22px] font-bold text-[#202224] tabular-nums mt-0.5">
            <AnimatedNumber value={totalPipeline} formatter={(n) => formatINR(Math.round(n))} />
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-[12px] text-[#6B7280] font-semibold">Open Deals</div>
          <div className="text-[22px] font-bold text-[#202224] tabular-nums mt-0.5">
            <AnimatedNumber value={openDeals.length} />
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-[12px] text-[#6B7280] font-semibold">Weighted Pipeline</div>
          <div className="text-[22px] font-bold text-[#4379EE] tabular-nums mt-0.5">
            <AnimatedNumber value={Math.round(weightedPipeline)} formatter={(n) => formatINR(Math.round(n))} />
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-[12px] text-[#6B7280] font-semibold">Won This Month</div>
          <div className="text-[22px] font-bold text-[#16A36A] tabular-nums mt-0.5">
            <AnimatedNumber value={wonThisMonth} formatter={(n) => formatINR(Math.round(n))} />
          </div>
        </Card>
      </div>

      {view === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-3">
          {STAGES.map((stage) => {
            const stageDeals = filtered.filter((d) => d.stage === stage);
            const stageSum = stageDeals.reduce((s, d) => s + d.valueINR, 0);
            return (
              <div
                key={stage}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragDealId) {
                    moveDealStage(dragDealId, stage);
                    setDragDealId(null);
                  }
                }}
                className={`w-[290px] shrink-0 border border-[#E5E7EB] rounded-[12px] p-3 flex flex-col gap-3 min-h-[420px] ${
                  stage === 'Won'
                    ? 'bg-[#EBF9F3]/60'
                    : stage === 'Lost'
                    ? 'bg-[#FEF1F1]/40'
                    : 'bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between px-1">
                  <div>
                    <div className="text-[13.5px] font-bold text-[#202224] flex items-center gap-2">
                      {stage}
                      <span className="px-1.5 py-0.2 rounded-full bg-white border border-[#E5E7EB] text-[11px] text-[#6B7280]">
                        {stageDeals.length}
                      </span>
                    </div>
                    <div className="text-[11.5px] font-semibold text-[#6B7280] tabular-nums">
                      {formatINR(stageSum, true)}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 flex-1">
                  {stageDeals.map((d) => (
                    <motion.div
                      key={d.id}
                      layout
                      transition={UNSTUCK_SPRING}
                      whileHover={{ y: -2 }}
                      draggable
                      onDragStart={() => setDragDealId(d.id)}
                      className="bg-white border border-[#E5E7EB] rounded-[9px] p-3.5 shadow-xs hover:border-[#4379EE] cursor-grab active:cursor-grabbing space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => navigate('deal-detail', d.id)}
                          className="text-[13.5px] font-bold text-[#202224] hover:text-[#4379EE] text-left leading-snug cursor-pointer"
                        >
                          {d.name}
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 text-[12px] text-[#6B7280]">
                        <Avatar name={d.companyName} kind="company" size="xs" />
                        <span className="truncate">{d.companyName}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[14px] font-bold text-[#202224] tabular-nums">{formatINR(d.valueINR)}</span>
                        <StatusBadge label={d.priority} />
                      </div>
                      <div className="flex items-center justify-between text-[11.5px] text-[#6B7280] pt-1 border-t border-[#F1F5F9]">
                        <span className="inline-flex items-center gap-1.5">
                          <Avatar name={d.ownerName} size="xs" />
                          {d.ownerName.split(' ')[0]}
                        </span>
                        <span>Close {formatDate(d.expectedCloseDate)}</span>
                      </div>
                      <Select
                        aria-label={`Change stage for ${d.name}`}
                        value={d.stage}
                        onChange={(e) => moveDealStage(d.id, e.target.value as DealStage)}
                        className="h-7 text-[11.5px]"
                      >
                        {STAGES.map((s) => <option key={s} value={s}>Move to: {s}</option>)}
                      </Select>
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                  <th className="py-3 px-4">Deal Name</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Value</th>
                  <th className="py-3 px-4">Probability</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Expected Close</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filtered.map((d) => (
                  <tr key={d.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => navigate('deal-detail', d.id)}
                        className="font-bold text-[#202224] hover:text-[#4379EE] cursor-pointer"
                      >
                        {d.name}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Avatar name={d.companyName} kind="company" size="xs" />
                        <span>{d.companyName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4"><StatusBadge label={d.stage} /></td>
                    <td className="py-3 px-4 font-bold tabular-nums">{formatINR(d.valueINR)}</td>
                    <td className="py-3 px-4 tabular-nums">{d.probability}%</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <Avatar name={d.ownerName} size="xs" />
                        <span>{d.ownerName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">{formatDate(d.expectedCloseDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Deal"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!dealName.trim()) return;
                const comp = companies.find((c) => c.id === dealCompanyId);
                addDeal({
                  name: dealName.trim(),
                  companyId: dealCompanyId,
                  companyName: comp?.name ?? '',
                  contactIds: [],
                  valueINR: dealVal,
                  stage: dealStage,
                  probability: 40,
                  ownerId: 'emp-4',
                  ownerName: employees.find((e) => e.id === 'emp-4')?.name ?? 'Vikramaditya Rao',
                  expectedCloseDate: dealClose,
                  priority: 'Medium',
                  description: 'Created from sales pipeline.',
                });
                setDealName('');
                setAddOpen(false);
              }}
            >
              Add Deal
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Deal Name" required><Input value={dealName} onChange={(e) => setDealName(e.target.value)} placeholder="e.g., Q1 Brand Refresh Retainer" /></FormField>
          <FormField label="Company">
            <Select value={dealCompanyId} onChange={(e) => setDealCompanyId(e.target.value)}>
              {companies.length > 0 ? (
                companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)
              ) : (
                <option value="">Direct / Unassigned Company</option>
              )}
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Deal Value (INR)"><Input type="number" value={dealVal} onChange={(e) => setDealVal(Number(e.target.value))} /></FormField>
            <FormField label="Initial Stage">
              <Select value={dealStage} onChange={(e) => setDealStage(e.target.value as DealStage)}>
                {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </FormField>
          </div>
          <FormField label="Expected Close Date"><Input type="date" value={dealClose} onChange={(e) => setDealClose(e.target.value)} /></FormField>
        </div>
      </Modal>
    </div>
  );
};

export const DealDetailPage: React.FC = () => {
  const { selectedId, deals, activities, moveDealStage, addActivity, currentUser, navigate } = useApp();
  const deal = deals.find((d) => d.id === selectedId) ?? deals[0];
  const [actTitle, setActTitle] = useState('');
  if (!deal) {
    return (
      <div className="space-y-4">
        <Button variant="tertiary" size="sm" onClick={() => navigate('deals')}>← Back to Pipeline</Button>
        <EmptyState
          icon={<Briefcase className="w-5 h-5" />}
          title="No deals yet"
          description="Create a deal in your pipeline to track stage progress and sales activities."
          action={<Button onClick={() => navigate('deals')}>Go to Pipeline</Button>}
        />
      </div>
    );
  }
  const dealActs = activities.filter((a) => a.relatedId === deal.id);

  return (
    <div className="space-y-6">
      <Button variant="tertiary" size="sm" onClick={() => navigate('deals')}>← Back to Pipeline</Button>
      <Card className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-[22px] font-bold text-[#202224]">{deal.name}</h1>
              <StatusBadge label={deal.stage} />
            </div>
            <p className="text-[13px] text-[#6B7280] mt-1">
              {deal.companyName} · Value: <strong className="text-[#202224]">{formatINR(deal.valueINR)}</strong> · Probability:{' '}
              <strong>{deal.probability}%</strong> · Expected Close: <strong>{formatDate(deal.expectedCloseDate)}</strong>
            </p>
          </div>
          <Select value={deal.stage} onChange={(e) => moveDealStage(deal.id, e.target.value as DealStage)} className="w-40">
            {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
        {/* Visual Stage Bar */}
        <div className="grid grid-cols-6 gap-1.5 pt-2">
          {STAGES.map((st, idx) => {
            const activeIdx = STAGES.indexOf(deal.stage);
            const passed = idx <= activeIdx && deal.stage !== 'Lost';
            return (
              <button
                key={st}
                type="button"
                onClick={() => moveDealStage(deal.id, st)}
                className={`py-2 px-2 rounded-[6px] text-[11.5px] font-bold text-center cursor-pointer transition-colors ${
                  st === deal.stage
                    ? 'bg-[#4379EE] text-white'
                    : passed
                    ? 'bg-[#EEF4FF] text-[#4379EE]'
                    : 'bg-[#F8FAFC] text-[#6B7280] border border-[#E5E7EB]'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="space-y-2.5">
          <h3 className="text-[15px] font-bold text-[#202224]">Deal Summary</h3>
          <p className="text-[13px] text-[#4B5563]">{deal.description}</p>
          <div className="pt-2 text-[12.5px] text-[#6B7280]">Owner: <strong className="text-[#202224]">{deal.ownerName}</strong></div>
        </Card>
        <Card className="lg:col-span-2 space-y-4">
          <h3 className="text-[15px] font-bold text-[#202224]">Sales Activity Timeline</h3>
          <div className="flex gap-2">
            <Input
              placeholder="Log a call, meeting, or note..."
              value={actTitle}
              onChange={(e) => setActTitle(e.target.value)}
            />
            <Button
              onClick={() => {
                if (!actTitle.trim()) return;
                addActivity({
                  type: 'Note',
                  title: actTitle.trim(),
                  description: deal.name,
                  relatedType: 'Deal',
                  relatedId: deal.id,
                  relatedName: deal.name,
                  companyName: deal.companyName,
                  assignedEmployeeId: currentUser.id,
                  assignedEmployeeName: currentUser.name,
                  dueDate: TODAY_ISO,
                  status: 'Completed',
                });
                setActTitle('');
              }}
            >
              Log Activity
            </Button>
          </div>
          <div className="space-y-2">
            {dealActs.map((a) => (
              <div key={a.id} className="p-3 rounded-[8px] border border-[#E5E7EB] flex justify-between items-center">
                <div>
                  <div className="text-[13px] font-bold text-[#202224]">{a.title}</div>
                  <div className="text-[11.5px] text-[#6B7280]">{a.type} · {a.assignedEmployeeName} · {formatDate(a.dueDate)}</div>
                </div>
                <StatusBadge label={a.status} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

/* =========================================================
   5. ACTIVITIES, TASKS & CRM CALENDAR (45-47)
   ========================================================= */
export const ActivitiesPage: React.FC = () => {
  const { activities, employees, deals, addActivity, toggleActivityComplete } = useApp();
  const [tab, setTab] = useState('all');
  const [addOpen, setAddOpen] = useState(false);
  const [type, setType] = useState<ActivityType>('Call');
  const [title, setTitle] = useState('');
  const [dealId, setDealId] = useState(deals[0]?.id ?? 'deal-1');
  const [empId, setEmpId] = useState('emp-4');
  const [dueDate, setDueDate] = useState(TODAY_ISO);

  const filtered = activities.filter((a) => {
    if (tab === 'upcoming') return a.status === 'Upcoming';
    if (tab === 'overdue') return a.status === 'Overdue';
    if (tab === 'completed') return a.status === 'Completed';
    return true;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Activities & Follow-ups"
        subtitle="Calls, emails, client meetings, and follow-ups linked to HRMS team availability"
        actions={<Button iconLeft={<Plus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>Log Activity</Button>}
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: 'all', label: 'All Activities', count: activities.length },
          { id: 'upcoming', label: 'Upcoming', count: activities.filter((a) => a.status === 'Upcoming').length },
          { id: 'overdue', label: 'Overdue', count: activities.filter((a) => a.status === 'Overdue').length },
          { id: 'completed', label: 'Completed', count: activities.filter((a) => a.status === 'Completed').length },
        ]}
      />

      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                <th className="py-3 px-4">Activity</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Related Record</th>
                <th className="py-3 px-4">Assigned Employee</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filtered.map((a) => {
                const emp = employees.find((e) => e.id === a.assignedEmployeeId);
                return (
                  <tr key={a.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-bold text-[#202224]">{a.title}</td>
                    <td className="py-3 px-4">{a.type}</td>
                    <td className="py-3 px-4 text-[#4B5563]">{a.relatedName}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Avatar name={a.assignedEmployeeName} size="xs" />
                        <span>{a.assignedEmployeeName}</span>
                        {emp?.status === 'On Leave' && (
                          <span className="text-[11px] font-bold text-[#B45309]">(On Leave)</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">{formatDate(a.dueDate)}</td>
                    <td className="py-3 px-4"><StatusBadge label={a.status} /></td>
                    <td className="py-3 px-4 text-right">
                      <Button size="sm" variant="secondary" onClick={() => toggleActivityComplete(a.id)}>
                        {a.status === 'Completed' ? 'Reopen' : 'Complete'}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Schedule or Log Activity"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!title.trim()) return;
                const deal = deals.find((d) => d.id === dealId);
                const emp = employees.find((e) => e.id === empId);
                addActivity({
                  type,
                  title: title.trim(),
                  description: '',
                  relatedType: 'Deal',
                  relatedId: dealId,
                  relatedName: deal?.name ?? '',
                  companyName: deal?.companyName,
                  assignedEmployeeId: empId,
                  assignedEmployeeName: emp?.name ?? '',
                  dueDate,
                  status: 'Upcoming',
                });
                setTitle('');
                setAddOpen(false);
              }}
            >
              Save Activity
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Activity Type">
            <Select value={type} onChange={(e) => setType(e.target.value as ActivityType)}>
              {['Call', 'Email', 'Meeting', 'Follow-up', 'Note'].map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </FormField>
          <FormField label="Title" required><Input value={title} onChange={(e) => setTitle(e.target.value)} /></FormField>
          <FormField label="Related Deal">
            <Select value={dealId} onChange={(e) => setDealId(e.target.value)}>
              {deals.length > 0 ? (
                deals.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)
              ) : (
                <option value="">General CRM Activity</option>
              )}
            </Select>
          </FormField>
          <FormField label="Assign Employee">
            <Select value={empId} onChange={(e) => setEmpId(e.target.value)}>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.status})</option>)}
            </Select>
          </FormField>
          <FormField label="Due Date"><Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></FormField>
        </div>
      </Modal>
    </div>
  );
};

export const TasksPage: React.FC = () => {
  const { tasks, employees, deals, addTask, updateTaskStatus } = useApp();
  const [view, setView] = useState<'list' | 'kanban'>('list');
  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [empId, setEmpId] = useState('emp-4');
  const [dealId, setDealId] = useState(deals[0]?.id ?? '');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [dueDate, setDueDate] = useState(TODAY_ISO);

  const selectedEmp = employees.find((e) => e.id === empId);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tasks"
        subtitle="Track operational & client deliverables with automatic HR leave-conflict alerts"
        actions={
          <>
            <div className="flex items-center border border-[#E5E7EB] rounded-[7px] p-0.5 bg-[#F8FAFC]">
              <button
                type="button"
                onClick={() => setView('list')}
                className={`px-2.5 py-1.5 rounded-[5px] text-[12px] font-semibold cursor-pointer ${
                  view === 'list' ? 'bg-white text-[#4379EE] shadow-xs' : 'text-[#6B7280]'
                }`}
              >
                List
              </button>
              <button
                type="button"
                onClick={() => setView('kanban')}
                className={`px-2.5 py-1.5 rounded-[5px] text-[12px] font-semibold cursor-pointer ${
                  view === 'kanban' ? 'bg-white text-[#4379EE] shadow-xs' : 'text-[#6B7280]'
                }`}
              >
                Kanban
              </button>
            </div>
            <Button iconLeft={<Plus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>Create Task</Button>
          </>
        }
      />

      {view === 'list' ? (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11.5px] font-bold uppercase text-[#6B7280]">
                  <th className="py-3 px-4">Task</th>
                  <th className="py-3 px-4">Assigned To</th>
                  <th className="py-3 px-4">Related Record</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {tasks.map((t) => {
                  const emp = employees.find((e) => e.id === t.assignedEmployeeId);
                  const onLeave = emp?.status === 'On Leave';
                  return (
                    <tr key={t.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4 font-bold text-[#202224]">{t.title}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Avatar name={t.assignedEmployeeName} size="xs" />
                          <span>{t.assignedEmployeeName}</span>
                          {onLeave && t.status !== 'Completed' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FFFBEB] text-[#B45309] text-[11px] font-bold">
                              <AlertTriangle className="w-3 h-3" /> On Leave
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#4B5563]">{t.relatedName ?? '—'}</td>
                      <td className="py-3 px-4"><StatusBadge label={t.priority} /></td>
                      <td className="py-3 px-4 whitespace-nowrap">{formatDate(t.dueDate)}</td>
                      <td className="py-3 px-4"><StatusBadge label={t.status} /></td>
                      <td className="py-3 px-4 text-right">
                        <Select
                          value={t.status}
                          onChange={(e) => updateTaskStatus(t.id, e.target.value as TaskStatus)}
                          className="w-36 h-8 text-[12px]"
                        >
                          {['Not Started', 'In Progress', 'Completed', 'Overdue'].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </Select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {(['Not Started', 'In Progress', 'Overdue', 'Completed'] as TaskStatus[]).map((st) => (
            <div key={st} className="bg-[#F8FAFC] border border-[#E5E7EB] rounded-[10px] p-3 space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[13px] font-bold text-[#202224]">{st}</span>
                <span className="text-[11px] font-bold text-[#6B7280]">{tasks.filter((t) => t.status === st).length}</span>
              </div>
              {tasks
                .filter((t) => t.status === st)
                .map((t) => (
                  <Card key={t.id} padding="sm" className="space-y-2">
                    <div className="text-[13px] font-bold text-[#202224]">{t.title}</div>
                    <div className="flex items-center gap-1.5 text-[11.5px] text-[#6B7280]">
                      <Avatar name={t.assignedEmployeeName} size="xs" />
                      <span>{t.assignedEmployeeName} · {formatDate(t.dueDate)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <StatusBadge label={t.priority} />
                      {t.status !== 'Completed' && (
                        <Button size="sm" variant="tertiary" onClick={() => updateTaskStatus(t.id, 'Completed')}>
                          Done
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Create Task"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!title.trim()) return;
                const emp = employees.find((e) => e.id === empId);
                const deal = deals.find((d) => d.id === dealId);
                addTask({
                  title: title.trim(),
                  description: '',
                  assignedEmployeeId: empId,
                  assignedEmployeeName: emp?.name ?? '',
                  relatedType: deal ? 'Deal' : 'Internal',
                  relatedId: deal?.id,
                  relatedName: deal?.name ?? 'Studio Operations',
                  priority,
                  dueDate,
                  status: 'Not Started',
                });
                setTitle('');
                setAddOpen(false);
              }}
            >
              Create Task
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Task Title" required><Input value={title} onChange={(e) => setTitle(e.target.value)} /></FormField>
          <FormField label="Assign Employee">
            <Select value={empId} onChange={(e) => setEmpId(e.target.value)}>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.name} — {e.status}</option>)}
            </Select>
          </FormField>
          {selectedEmp?.status === 'On Leave' && (
            <div className="p-2.5 rounded-[7px] bg-[#FFFBEB] border border-[#FDE68A] text-[12px] text-[#B45309] font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Warning: {selectedEmp.name} is currently On Leave. Consider assigning an available teammate.
            </div>
          )}
          <FormField label="Related Deal">
            <Select value={dealId} onChange={(e) => setDealId(e.target.value)}>
              <option value="">Internal Operations</option>
              {deals.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Priority">
              <Select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </Select>
            </FormField>
            <FormField label="Due Date"><Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></FormField>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export const CrmCalendarPage: React.FC = () => {
  const { activities, employees, deals, addActivity } = useApp();
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-12');
  const [time, setTime] = useState('14:00');
  const [empId, setEmpId] = useState('emp-4');

  return (
    <div className="space-y-5">
      <PageHeader
        title="CRM & Team Calendar"
        subtitle="Coordinate sales calls, client meetings, and follow-ups alongside employee leave schedules"
        actions={
          <>
            <div className="flex items-center border border-[#E5E7EB] rounded-[7px] p-0.5 bg-[#F8FAFC]">
              {(['month', 'week', 'day'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  className={`px-2.5 py-1.5 rounded-[5px] text-[12px] font-semibold capitalize cursor-pointer ${
                    view === v ? 'bg-white text-[#4379EE] shadow-xs' : 'text-[#6B7280]'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
            <Button iconLeft={<Plus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>Schedule Event</Button>
          </>
        }
      />

      {view === 'month' && (
        <Card>
          <div className="text-[15.5px] font-bold text-[#202224] mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#4379EE]" /> December 2026
          </div>
          <div className="grid grid-cols-7 gap-2 text-center text-[11.5px] font-bold text-[#6B7280] mb-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
              const iso = `2026-12-${String(day).padStart(2, '0')}`;
              const dayEvents = activities.filter((a) => a.dueDate === iso);
              return (
                <div
                  key={day}
                  className={`min-h-[82px] p-1.5 rounded-[8px] border space-y-1 ${
                    day === 10 ? 'border-[#4379EE] bg-[#EEF4FF]/40' : 'border-[#E5E7EB] bg-white'
                  }`}
                >
                  <div className="text-[11.5px] font-bold text-[#202224]">{day}</div>
                  {dayEvents.slice(0, 2).map((ev) => (
                    <div key={ev.id} className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#EEF4FF] text-[#1D4ED8] truncate">
                      {ev.dueTime ? `${ev.dueTime} ` : ''}{ev.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {view !== 'month' && (
        <Card className="space-y-3">
          <h3 className="text-[15px] font-bold text-[#202224]">
            {view === 'day' ? 'Today — 10 Dec 2026' : 'This Week — Dec 2026'}
          </h3>
          {activities
            .filter((a) => (view === 'day' ? a.dueDate === TODAY_ISO : true))
            .map((a) => (
              <div key={a.id} className="p-3.5 rounded-[8px] border border-[#E5E7EB] flex items-center justify-between">
                <div>
                  <div className="font-bold text-[13.5px] text-[#202224]">{a.title}</div>
                  <div className="text-[12px] text-[#6B7280]">
                    {formatDate(a.dueDate)} · {a.dueTime ?? '11:00'} · {a.assignedEmployeeName} ({a.relatedName})
                  </div>
                </div>
                <StatusBadge label={a.type} tone="info" showIcon={false} />
              </div>
            ))}
        </Card>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Schedule Client Meeting or Call"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!title.trim()) return;
                const emp = employees.find((e) => e.id === empId);
                addActivity({
                  type: 'Meeting',
                  title: title.trim(),
                  description: '',
                  relatedType: 'Deal',
                  relatedId: deals[0]?.id ?? 'deal-1',
                  relatedName: deals[0]?.name ?? 'Pipeline Event',
                  assignedEmployeeId: empId,
                  assignedEmployeeName: emp?.name ?? '',
                  dueDate: date,
                  dueTime: time,
                  status: 'Upcoming',
                });
                setTitle('');
                setAddOpen(false);
              }}
            >
              Add to Calendar
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Event Title" required><Input value={title} onChange={(e) => setTitle(e.target.value)} /></FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Date"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></FormField>
            <FormField label="Time"><Input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></FormField>
          </div>
          <FormField label="Assign Employee">
            <Select value={empId} onChange={(e) => setEmpId(e.target.value)}>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.status})</option>)}
            </Select>
          </FormField>
        </div>
      </Modal>
    </div>
  );
};
