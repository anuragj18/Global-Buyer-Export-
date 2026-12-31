import { useEffect, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Download, Activity as ActivityIcon, Database, HardDrive, ShieldCheck, History } from 'lucide-react';
import { api } from '../api';
import { Card, PageHead, StatCard, Badge, Empty, fmtDateTime, downloadLeadsCsv } from '../components/ui';
import type { SharedProps, Activity, Lead } from '../types';

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#94a3b8'];

export default function Reports({ stats, leads, notify, runBusy }: SharedProps) {
  const [activity, setActivity] = useState<Activity[]>([]);

  useEffect(() => {
    api.get<Activity[]>('/activity').then(setActivity).catch(() => undefined);
  }, [leads.length]);

  const exportCsv = async () => {
    try {
      await runBusy('Preparing Excel-ready CSV export…', async () => {
        const data = await api.get<Lead[]>('/leads');
        downloadLeadsCsv(data, 'buyer-database');
      });
      notify('success', 'Excel CSV exported', `${leads.length} buyers downloaded.`);
    } catch (err) {
      notify('error', 'Export failed', (err as Error).message);
    }
  };

  const tooltip = { contentStyle: { borderRadius: 10, border: '1px solid #e5eaf2', fontSize: 12 } };

  return (
    <>
      <PageHead title="Reports & Excel Export" subtitle="Pipeline analytics, API vs Manual comparison, country coverage, and complete audit log.">
        <button className="btn btn-primary" onClick={exportCsv}><Download size={14} /> Export Excel-Ready CSV</button>
      </PageHead>

      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        <StatCard label="Buyers Stored" value={leads.length} icon={Database} tone="teal" foot={`${stats?.apiExportLeads ?? 0} API · ${stats?.manualExportLeads ?? 0} Manual`} />
        <StatCard label="Duplicates Blocked" value={stats?.duplicatesBlocked ?? 0} icon={ShieldCheck} tone="amber" foot="Email & website dedup" />
        <StatCard label="Activity Events" value={activity.length} icon={History} tone="crimson" foot="Logged pipeline actions" />
        <StatCard label="Emails Dispatched" value={(stats?.emailsSent ?? 0) + (stats?.demoSent ?? 0)} icon={HardDrive} tone="blue" foot={`${stats?.contactedBuyers ?? 0} unique buyers contacted`} />
      </div>

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <Card title="Buyers by Target City" subtitle="City-level distribution">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stats?.byCity.slice(0, 8) || []} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltip} />
              <Bar dataKey="value" name="Buyers" fill="#0f2a3a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Buyers by Country & Product" subtitle="International reach across markets">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stats?.byCountry || []} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltip} />
              <Bar dataKey="value" name="Buyers" fill="#e11d2e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <Card title="Email Health Breakdown" subtitle="Deliverability distribution">
          <div className="split-chart">
            <div className="split-chart-plot">
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={stats?.emailHealth || []} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={3}>
                    {(stats?.emailHealth || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip {...tooltip} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="split-chart-legend">
              {(stats?.emailHealth || []).map((h, i) => (
                <div key={h.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 3, background: COLORS[i % COLORS.length] }} />
                  <span style={{ flex: 1, color: '#64748b' }}>{h.name}</span><strong>{h.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card title="Outreach Funnel" subtitle="Discovered → Valid Email → Classified B2B → Contacted">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={stats?.outreachFunnel || []} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eef2f7" />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} width={95} />
              <Tooltip {...tooltip} />
              <Bar dataKey="value" name="Buyers" fill="#10b981" radius={[0, 5, 5, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card title="Complete Activity Log" subtitle="Audit history of discovery, imports, validation, classification & outreach">
        {activity.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Event</th><th className="hide-sm">Type</th><th>Metadata</th><th>Time</th></tr></thead>
              <tbody>
                {activity.slice(0, 40).map((a) => (
                  <tr key={a.id}>
                    <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><ActivityIcon size={14} color="#64748b" /><span className="cell-main">{a.message}</span></div></td>
                    <td className="hide-sm"><Badge tone={a.type === 'email' ? 'blue' : a.type === 'discovery' ? 'red' : a.type === 'classification' ? 'green' : 'gray'}>{a.type}</Badge></td>
                    <td><span className="hint">{Object.entries(a.meta || {}).map(([k, v]) => `${k}: ${String(v)}`).join(' · ') || '—'}</span></td>
                    <td>{fmtDateTime(a.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty icon={ActivityIcon} text="Activity will appear as you run workflows." />}
      </Card>
    </>
  );
}
