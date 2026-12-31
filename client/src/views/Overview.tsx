import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  Users, MailCheck, Building2, Send, ShieldOff, Database, ArrowRight, RefreshCw,
  Activity as ActivityIcon, Compass, PhoneCall,
} from 'lucide-react';
import {
  Card, PageHead, StatCard, Badge, EmailBadge, ClassBadge, ExportMethodBadge, Empty, fmtDateTime,
} from '../components/ui';
import type { SharedProps } from '../types';

const COLORS = ['#e11d2e', '#0f2a3a', '#f59e0b', '#10b981', '#0284c7', '#64748b'];

export default function Overview({ stats, goTo, refresh, notify }: SharedProps) {
  if (!stats) {
    return <Empty title="Loading dashboard…" text="Fetching your buyer pipeline data from the API." />;
  }

  const chartTooltip = {
    contentStyle: { borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12, background: '#ffffff' },
  };

  return (
    <>
      <PageHead
        title="Pipeline Intelligence & Analytics"
        subtitle="Real-time breakdown across API Export automation, Manual Export prospecting, validation, AI classification, and outreach."
      >
        <button className="btn btn-ghost" onClick={() => { refresh(); notify('info', 'Refreshed', 'Dashboard data is up to date.'); }}>
          <RefreshCw size={14} /> Refresh
        </button>
        <button className="btn btn-dark" onClick={() => goTo('manual')}>
          <Compass size={14} /> Manual Playbook
        </button>
        <button className="btn btn-primary" onClick={() => goTo('discovery')}>
          Find buyers (API) <ArrowRight size={14} />
        </button>
      </PageHead>

      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        <StatCard label="Total Buyers" value={stats.totalLeads} icon={Users} tone="teal"
          foot={<><strong>{stats.apiExportLeads}</strong> API · <strong>{stats.manualExportLeads}</strong> Manual</>}
          onClick={() => goTo('leads')} />
        <StatCard label="Valid Emails" value={stats.validEmails} icon={MailCheck} tone="green"
          foot={<>{stats.invalidEmails} invalid · {stats.suspectEmails} suspect · {stats.uncheckedEmails} unchecked</>}
          onClick={() => goTo('validation')} />
        <StatCard label="Business Buyers (B2B)" value={stats.businessBuyers} icon={Building2} tone="crimson"
          foot={<>{stats.individualBuyers} individual · {stats.unclassified} unclassified</>}
          onClick={() => goTo('classification')} />
        <StatCard label="Contacted Buyers" value={stats.contactedBuyers} icon={Send} tone="blue"
          foot={<>{stats.emailsSent} live · {stats.demoSent} demo sends logged</>}
          onClick={() => goTo('outreach')} />
        <StatCard label="Duplicates Blocked" value={stats.duplicatesBlocked} icon={ShieldOff} tone="amber"
          foot="Same email or website prevented" />
        <StatCard label="Active Sources" value={stats.bySource.length} icon={Database} tone="teal"
          foot={`${stats.byCountry.length} countries covered`}
          onClick={() => goTo('reports')} />
        <StatCard label="Cold Calls Logged" value={stats.coldCalledBuyers} icon={PhoneCall} tone="green"
          foot="Showroom & direct phone follow-ups"
          onClick={() => goTo('leads')} />
        <StatCard label="Top Source" value={stats.bySource[0]?.name || '—'} icon={ActivityIcon} tone="crimson"
          foot={`${stats.bySource[0]?.value || 0} buyers collected`}
          onClick={() => goTo('reports')} />
      </div>

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <Card title="Buyers by Platform Source" subtitle="Lead volume across Google Maps, Search, LinkedIn, ImportYeti & Directories">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stats.bySource} margin={{ top: 5, right: 5, left: -22, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="value" name="Buyers" fill="#0f2a3a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="API Export vs. Manual Export & B2B Split" subtitle="Comparing automated API discovery vs. handcrafted prospecting">
          <div className="grid grid-2" style={{ gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', marginBottom: 4 }}>Export Method</div>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={stats.byExportMethod} dataKey="value" nameKey="name" innerRadius={42} outerRadius={66} paddingAngle={3}>
                    {stats.byExportMethod.map((_, i) => <Cell key={i} fill={i === 0 ? '#0f2a3a' : '#e11d2e'} />)}
                  </Pie>
                  <Tooltip {...chartTooltip} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 12, fontSize: 11.5 }}>
                {stats.byExportMethod.map((m, i) => (
                  <span key={m.name}><strong style={{ color: i === 0 ? '#0f2a3a' : '#e11d2e' }}>{m.value}</strong> {m.name}</span>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', marginBottom: 4 }}>Buyer Type</div>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={stats.classification} dataKey="value" nameKey="name" innerRadius={42} outerRadius={66} paddingAngle={3}>
                    {stats.classification.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip {...chartTooltip} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, fontSize: 11.5, flexWrap: 'wrap' }}>
                {stats.classification.map((c) => (
                  <span key={c.name}><strong>{c.value}</strong> {c.name}</span>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <Card title="Outreach Conversion Funnel" subtitle="From raw discovery to verified, classified, contacted buyers">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={stats.outreachFunnel} margin={{ top: 5, right: 10, left: -22, bottom: 0 }}>
              <defs>
                <linearGradient id="funnelRed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e11d2e" stopOpacity={0.32} />
                  <stop offset="100%" stopColor="#e11d2e" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip {...chartTooltip} />
              <Area type="monotone" dataKey="value" name="Buyers" stroke="#e11d2e" strokeWidth={2.5} fill="url(#funnelRed)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Top Target Cities" subtitle="City-level geographic narrowing performance">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.byCity.slice(0, 7)} layout="vertical" margin={{ top: 5, right: 15, left: 25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} width={85} />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="value" name="Buyers" fill="#e11d2e" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-2">
        <Card
          title="Recently Added Buyers"
          subtitle="Latest API & Manual prospects"
          action={<button className="btn btn-soft btn-sm" onClick={() => goTo('leads')}>View all <ArrowRight size={13} /></button>}
        >
          {stats.recentLeads.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Buyer</th><th>Mode</th><th>Email</th><th className="hide-sm">Type</th></tr></thead>
                <tbody>
                  {stats.recentLeads.map((l) => (
                    <tr key={l.id}>
                      <td><div className="cell-main">{l.company}</div><div className="cell-sub">{l.name} · {l.city}, {l.country}</div></td>
                      <td><ExportMethodBadge method={l.exportMethod} /></td>
                      <td><EmailBadge status={l.emailStatus} /></td>
                      <td className="hide-sm"><ClassBadge value={l.classification} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty text="No buyers yet. Run API discovery or add a manual buyer." />}
        </Card>

        <Card title="Recent Pipeline Activity" subtitle="Discovery, validation, classification & outreach audit log">
          {stats.recentActivity.length ? (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {stats.recentActivity.map((a) => (
                <div key={a.id} style={{ display: 'flex', gap: 11, padding: '9px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div className="card-icon" style={{ background: '#fef2f2', color: '#e11d2e', width: 30, height: 30, flex: '0 0 auto' }}>
                    <ActivityIcon size={15} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>{a.message}</div>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{fmtDateTime(a.createdAt)}</div>
                  </div>
                  <Badge tone={a.type === 'email' ? 'blue' : a.type === 'discovery' ? 'red' : 'gray'}>{a.type}</Badge>
                </div>
              ))}
            </div>
          ) : <Empty text="Activity will appear here as you run workflows." />}
        </Card>
      </div>
    </>
  );
}
