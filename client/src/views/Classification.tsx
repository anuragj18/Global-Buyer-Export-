import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Sparkles, WandSparkles, CheckCircle2, AlertCircle, Building2, UserRound } from 'lucide-react';
import { api } from '../api';
import { Card, PageHead, StatCard, ClassBadge, EmailBadge, ConfidenceBar, Empty, Badge } from '../components/ui';
import type { SharedProps } from '../types';

interface ClassifyRun {
  engine: string;
  classified: number;
  business: number;
  individual: number;
}

const COLORS = ['#e11d2e', '#0f2a3a', '#cbd5e1'];

export default function Classification({ leads, stats, config, notify, refresh, runBusy, goTo }: SharedProps) {
  const [run, setRun] = useState<ClassifyRun | null>(null);
  const unclassified = leads.filter((l) => l.classification === 'unclassified');

  const classify = async (ids?: string[]) => {
    try {
      const res = await runBusy('Running B2B vs Individual buyer classification…', () =>
        api.post<ClassifyRun>('/classify/run', ids && ids.length ? { ids } : {})
      );
      setRun(res);
      notify('success', 'Classification complete', `${res.engine} · ${res.business} business, ${res.individual} individual.`);
      await refresh();
    } catch (err) {
      notify('error', 'Classification failed', (err as Error).message);
    }
  };

  const distribution = [
    { name: 'Business', value: stats?.businessBuyers ?? 0 },
    { name: 'Individual', value: stats?.individualBuyers ?? 0 },
    { name: 'Unclassified', value: stats?.unclassified ?? 0 },
  ].filter((d) => d.value > 0);

  return (
    <>
      <PageHead title="Gemini AI Classification" subtitle="Separate wholesale/retail B2B buyers (showrooms, importers, stores) from individual consumers.">
        <button className="btn btn-ghost" onClick={() => unclassified.length ? classify(unclassified.map((l) => l.id)) : notify('info', 'Nothing pending', 'All buyers are classified.')}>
          Classify unclassified ({unclassified.length})
        </button>
        <button className="btn btn-primary" onClick={() => classify()}><Sparkles size={14} /> Run AI classification</button>
      </PageHead>

      <div className={`callout ${config?.gemini ? 'green' : 'amber'}`} style={{ marginBottom: 16 }}>
        {config?.gemini ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
        <div>
          {config?.gemini
            ? <>Gemini AI is connected using <strong>{config.geminiModel}</strong>. Classification runs via the Generative Language API.</>
            : <>Running in built-in <strong>Heuristic B2B Classifier fallback</strong> (corporate domain + showroom/wholesale signal scoring). Add <span className="code">GEMINI_API_KEY</span> to <span className="code">.env</span> for live Gemini AI classification.</>}
        </div>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        <StatCard label="Business Buyers (B2B)" value={stats?.businessBuyers ?? 0} icon={Building2} tone="crimson" foot="Priority export prospects" />
        <StatCard label="Individual Buyers" value={stats?.individualBuyers ?? 0} icon={UserRound} tone="teal" foot="Personal email / solo buyer" />
        <StatCard label="Unclassified" value={stats?.unclassified ?? 0} icon={WandSparkles} tone="amber" foot="Pending review" />
        <StatCard label="Total Classified" value={(stats?.businessBuyers ?? 0) + (stats?.individualBuyers ?? 0)} icon={CheckCircle2} tone="green" foot={`of ${leads.length} total buyers`} />
      </div>

      {run && (
        <div className="callout green" style={{ marginBottom: 16 }}>
          <CheckCircle2 size={16} />
          <div><strong>Engine:</strong> {run.engine} · {run.classified} buyers processed ({run.business} Business, {run.individual} Individual).</div>
        </div>
      )}

      <div className="grid split-grid" style={{ marginBottom: 16 }}>
        <Card title="Buyer Classification Split" subtitle="B2B export readiness">
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie data={distribution} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={3}>
                {distribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            {distribution.map((d, i) => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5 }}>
                <span style={{ width: 9, height: 9, borderRadius: 3, background: COLORS[i % COLORS.length] }} />
                {d.name} <strong>{d.value}</strong>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Classified Buyers" subtitle="Confidence score and reasoning">
          {leads.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Company</th><th>Email</th><th>Type</th><th>Confidence</th><th className="hide-sm">Reasoning</th></tr></thead>
                <tbody>
                  {leads.slice(0, 15).map((l) => (
                    <tr key={l.id}>
                      <td><div className="cell-main">{l.company}</div><div className="cell-sub">{l.name}</div></td>
                      <td>
                        <div className="cell-email" style={{ maxWidth: 190, overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.email || '—'}</div>
                        <div className="cell-sub"><EmailBadge status={l.emailStatus} /></div>
                      </td>
                      <td><ClassBadge value={l.classification} /></td>
                      <td><ConfidenceBar value={l.classificationConfidence} /></td>
                      <td className="hide-sm" style={{ maxWidth: 260 }}><span className="hint">{l.classificationReason || 'Pending classification'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty text="No buyers to classify." />}
        </Card>
      </div>

      <div className="callout red">
        <Badge tone="red">Next Step</Badge>
        <div>
          Filter for validated Business (B2B) buyers and launch personalized outreach with your product presentation in{' '}
          <button className="btn btn-soft btn-sm" style={{ marginLeft: 4 }} onClick={() => goTo('outreach')}>Outreach / Gmail</button>
        </div>
      </div>
    </>
  );
}
