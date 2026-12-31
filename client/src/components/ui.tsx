import type { CSSProperties, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { Classification, ColdCallStatus, EmailStatus, ExportMethod, Lead } from '../types';

export function PageHead({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h2 className="page-title">{title}</h2>
        {subtitle && <p className="page-sub">{subtitle}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}

export function Card({
  title,
  subtitle,
  action,
  children,
  className = '',
  style,
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`card ${className}`} style={style}>
      {(title || action) && (
        <div className="card-head">
          <div>
            {title && <h3 className="card-title">{title}</h3>}
            {subtitle && <p className="card-sub">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

const TONES: Record<string, [string, string]> = {
  crimson: ['#e11d2e', '#fef2f2'],
  teal: ['#0f2a3a', '#eef5f8'],
  green: ['#10b981', '#ecfdf5'],
  amber: ['#f59e0b', '#fffbeb'],
  red: ['#e11d2e', '#fef2f2'],
  blue: ['#0284c7', '#f0f9ff'],
};

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'teal',
  foot,
  onClick,
}: {
  label: string;
  value: ReactNode;
  icon?: LucideIcon;
  tone?: string;
  foot?: ReactNode;
  onClick?: () => void;
}) {
  const mappedTone = tone === 'indigo' || tone === 'violet' ? 'teal' : tone;
  const [color, soft] = TONES[mappedTone] || TONES.teal;
  return (
    <div className="card stat-card" style={{ cursor: onClick ? 'pointer' : undefined }} onClick={onClick}>
      <div className="stat-glow" style={{ background: color }} />
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <div className="card-icon" style={{ background: soft, color }}>
            <Icon size={18} />
          </div>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {foot && <div className="stat-foot">{foot}</div>}
    </div>
  );
}

export function Badge({ children, tone = 'gray', dot = false }: { children: ReactNode; tone?: string; dot?: boolean }) {
  const resolved = tone === 'indigo' ? 'teal' : tone === 'violet' ? 'red' : tone;
  return (
    <span className={`badge badge-${resolved}`}>
      {dot && <span className="dot" />}
      {children}
    </span>
  );
}

export function EmailBadge({ status }: { status: EmailStatus }) {
  const map: Record<EmailStatus, [string, string]> = {
    valid: ['green', 'Valid'],
    invalid: ['red', 'Invalid'],
    suspect: ['amber', 'Suspect'],
    unchecked: ['gray', 'Unchecked'],
  };
  const [tone, text] = map[status] || map.unchecked;
  return <Badge tone={tone} dot>{text}</Badge>;
}

export function ClassBadge({ value }: { value: Classification }) {
  if (value === 'business') return <Badge tone="red">Business (B2B)</Badge>;
  if (value === 'individual') return <Badge tone="blue">Individual</Badge>;
  return <Badge tone="gray">Unclassified</Badge>;
}

export function ExportMethodBadge({ method }: { method: ExportMethod }) {
  return method === 'api'
    ? <Badge tone="dark">API Export</Badge>
    : <Badge tone="amber">Manual Export</Badge>;
}

export function ColdCallBadge({ status }: { status: ColdCallStatus }) {
  const map: Record<ColdCallStatus, [string, string]> = {
    not_called: ['gray', 'Not called'],
    called: ['blue', 'Called'],
    interested: ['green', 'Interested'],
    no_answer: ['amber', 'No answer'],
  };
  const [tone, text] = map[status] || map.not_called;
  return <Badge tone={tone}>{text}</Badge>;
}

export function Empty({ icon: Icon, title = 'Nothing here yet', text }: { icon?: LucideIcon; title?: string; text?: string }) {
  return (
    <div className="empty">
      {Icon && (
        <div style={{
          width: 52, height: 52, borderRadius: 16, background: 'var(--line-soft)',
          display: 'grid', placeItems: 'center', marginBottom: 4, border: '1px solid var(--line)',
        }}>
          <Icon size={24} style={{ opacity: 0.45 }} />
        </div>
      )}
      {title && <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-soft)' }}>{title}</div>}
      {text && <p>{text}</p>}
    </div>
  );
}

export function Spinner({ dark = false }: { dark?: boolean }) {
  return <span className={`spinner ${dark ? 'dark' : ''}`} />;
}

export function ConfidenceBar({ value }: { value: number | null }) {
  const pct = Math.round((Number(value) || 0) * 100);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div className="progress confidence-bar">
        <span style={{ width: `${pct}%`, background: pct >= 85 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#e11d2e' }} />
      </div>
      <span style={{ fontSize: 11, color: '#64748b' }}>{pct}%</span>
    </div>
  );
}

export function fmtDate(value?: string | null): string {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return '—';
  }
}

export function fmtDateTime(value?: string | null): string {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleString(undefined, {
      month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export function downloadLeadsCsv(leads: Lead[], prefix = 'buyers') {
  const headers = [
    'Name', 'Company', 'Email', 'Primary Phone', 'Secondary Phone', 'Website',
    'Source', 'Export Method', 'Product', 'City', 'State', 'Country',
    'Classification', 'Email Status', 'Emailed', 'Cold Call Status', 'Notes',
  ];
  const rows = leads.map((l) => [
    l.name, l.company, l.email, l.phone, l.secondaryPhone || '', l.website,
    l.source, l.exportMethod, l.product, l.city, l.state, l.country,
    l.classification, l.emailStatus, l.emailed ? 'yes' : 'no', l.coldCallStatus, l.notes || '',
  ]);
  const escape = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map(escape).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${prefix}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
