import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard, Search, Compass, Users, ShieldCheck, Sparkles, Send,
  BarChart3, Settings2, CheckCircle2, AlertCircle, X, RefreshCw,
  ArrowUpRight, ArrowLeft, ArrowRight, Globe2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { api } from './api';
import { downloadLeadsCsv } from './components/ui';
import type { Config, Lead, NotifyFn, SharedProps, Stats } from './types';
import Overview from './views/Overview';
import Discovery from './views/Discovery';
import ManualTricks from './views/ManualTricks';
import Leads from './views/Leads';
import Validation from './views/Validation';
import Classification from './views/Classification';
import Outreach from './views/Outreach';
import Reports from './views/Reports';
import Integrations from './views/Integrations';

type PageId =
  | 'overview' | 'discovery' | 'manual' | 'leads'
  | 'validation' | 'classification' | 'outreach' | 'reports' | 'integrations';

const NAV: Array<{ id: PageId; label: string; icon: LucideIcon; eyebrow: string; title: string; subtitle: string }> = [
  {
    id: 'overview',
    label: 'Overview',
    icon: LayoutDashboard,
    eyebrow: 'Global Export Command Center',
    title: 'Smarter Discovery. Faster Outreach. Global Reach.',
    subtitle: 'Automate API Export buyer discovery and execute Manual Export tricks across target countries — turning scattered trade contacts into verified B2B outreach.',
  },
  {
    id: 'discovery',
    label: 'API Discovery',
    icon: Search,
    eyebrow: 'Module 01 · API Export Pipeline',
    title: 'Automated Multi-Source Buyer Discovery',
    subtitle: 'Scan Google Maps, Search, LinkedIn, ImportYeti & Directories using Country → State → City narrowing and CSV/Excel import.',
  },
  {
    id: 'manual',
    label: 'Manual Tricks',
    icon: Compass,
    eyebrow: 'Module 02 · Non-IT Playbook',
    title: 'Manual Export Tricks & Geo-Narrowing',
    subtitle: 'Step-by-step LinkedIn People search, city-level Google Maps showrooms, Contact-Us extraction, ChatGPT prompts & Cold Calling.',
  },
  {
    id: 'leads',
    label: 'Buyers CRM',
    icon: Users,
    eyebrow: 'Module 03 · Central Database',
    title: 'Verified Global Buyers & Cold Call CRM',
    subtitle: 'Filter API vs. Manual buyers, manage primary & secondary phone lines, track cold-calling notes, and export Excel-ready CSV files.',
  },
  {
    id: 'validation',
    label: 'Validation',
    icon: ShieldCheck,
    eyebrow: 'Module 04 · Deliverability Guard',
    title: 'Email Validation & MX Verification',
    subtitle: 'Verify email syntax, block disposable domains, run live DNS MX checks, and purge invalid addresses to prevent spam flags.',
  },
  {
    id: 'classification',
    label: 'AI Classify',
    icon: Sparkles,
    eyebrow: 'Module 05 · Gemini AI Intelligence',
    title: 'B2B Business vs. Individual Classification',
    subtitle: 'Automatically distinguish wholesale showrooms, importers & retailers from individual consumers using Gemini AI or heuristic signals.',
  },
  {
    id: 'outreach',
    label: 'Outreach',
    icon: Send,
    eyebrow: 'Module 06 · Gmail & Presentation PDF',
    title: 'Personalized Buyer Outreach Campaigns',
    subtitle: 'Send customized export pitches with your Product Presentation PDF attached while preventing duplicate contact spam.',
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: BarChart3,
    eyebrow: 'Module 07 · Analytics & Audit Log',
    title: 'Pipeline Reporting & Excel Data Export',
    subtitle: 'Analyze target cities, country coverage, email health, outreach conversion funnel, and complete system activity logs.',
  },
  {
    id: 'integrations',
    label: 'Integrations',
    icon: Settings2,
    eyebrow: 'Module 08 · System & Video Blueprint',
    title: 'Live API Connectors & Training Map',
    subtitle: 'Inspect Gemini AI, Serper/Google CSE discovery, Gmail OAuth2/SMTP status, and full alignment with the training video.',
  },
];

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  msg: string;
}

export default function App() {
  const [page, setPage] = useState<PageId>('overview');
  const [stats, setStats] = useState<Stats | null>(null);
  const [config, setConfig] = useState<Config | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [preselect, setPreselect] = useState<string[]>([]);
  const [activeProduct, setActiveProduct] = useState('Singing Bowls');
  const [activeCountry, setActiveCountry] = useState('United States');

  const notify: NotifyFn = useCallback((type, title, msg = '') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((t) => [...t, { id, type, title, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5500);
  }, []);

  const load = useCallback(async () => {
    try {
      const [s, c, l] = await Promise.all([
        api.get<Stats>('/stats'),
        api.get<Config>('/config'),
        api.get<Lead[]>('/leads'),
      ]);
      setStats(s);
      setConfig(c);
      setLeads(l);
    } catch {
      notify('error', 'Cannot reach the API', 'Start the backend server on port 5001 (npm run dev).');
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const runBusy = useCallback(async <T,>(message: string, fn: () => Promise<T>): Promise<T> => {
    setBusy(message);
    try {
      return await fn();
    } finally {
      setBusy(null);
    }
  }, []);

  const goTo = useCallback((id: string, opts: { leadIds?: string[] } = {}) => {
    if (opts.leadIds) setPreselect(opts.leadIds);
    setPage(id as PageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentIdx = Math.max(0, NAV.findIndex((n) => n.id === page));
  const currentMeta = NAV[currentIdx];
  const prevPage = NAV[(currentIdx - 1 + NAV.length) % NAV.length];
  const nextPage = NAV[(currentIdx + 1) % NAV.length];
  const progressPct = Math.round(((currentIdx + 1) / NAV.length) * 100);

  const shared: SharedProps = {
    notify,
    refresh: load,
    runBusy,
    goTo,
    config,
    stats,
    leads,
    activeProduct,
    setActiveProduct,
    activeCountry,
    setActiveCountry,
  };

  let content;
  switch (page) {
    case 'discovery':
      content = <Discovery {...shared} />;
      break;
    case 'manual':
      content = <ManualTricks {...shared} />;
      break;
    case 'leads':
      content = <Leads {...shared} />;
      break;
    case 'validation':
      content = <Validation {...shared} />;
      break;
    case 'classification':
      content = <Classification {...shared} />;
      break;
    case 'outreach':
      content = <Outreach {...shared} preselect={preselect} setPreselect={setPreselect} />;
      break;
    case 'reports':
      content = <Reports {...shared} />;
      break;
    case 'integrations':
      content = <Integrations {...shared} />;
      break;
    default:
      content = <Overview {...shared} />;
  }

  return (
    <div className="app-canvas">
      <section className={`hero-shell ${page === 'overview' ? '' : 'compact'}`}>
        {/* Top Reference Header Row with Inverted White Brand Notch */}
        <div className="hero-topbar">
          <div className="hero-topbar-left">
            <span className="dark-pill">
              <Globe2 size={13} color="#fca5a5" /> {activeProduct} · {activeCountry}
            </span>
            <span className={`dark-pill ${config?.gemini ? 'on' : 'warn'}`}>
              <span className="dot" /> Gemini {!config ? '…' : config.gemini ? 'Live' : 'Heuristic'}
            </span>
            <span className={`dark-pill ${config?.mail === 'demo' ? 'warn' : 'on'}`}>
              <span className="dot" /> Mail: {!config ? '…' : config.mail === 'demo' ? 'Demo' : config.mail.toUpperCase()}
            </span>
          </div>

          <div className="brand-notch" onClick={() => goTo('overview')} style={{ cursor: 'pointer' }}>
            <img src="/logo.png" alt="NexTrade Logo" className="brand-logo-img" />
            <div>
              <div className="brand-name">NexTrade</div>
              <div className="brand-sub">EXPORT LOGISTICS</div>
            </div>
          </div>

          <div className="hero-topbar-right">
            <button
              className="icon-btn"
              style={{ color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.16)', background: 'rgba(15,29,39,0.65)', borderRadius: '50%' }}
              title="Refresh data"
              onClick={load}
            >
              <RefreshCw size={14} />
            </button>
            <button
              className="cta-pill cta-pill-white"
              onClick={() => {
                downloadLeadsCsv(leads, 'export-buyers');
                notify('success', 'Excel CSV Ready', `Downloaded ${leads.length} buyers.`);
              }}
            >
              Export CSV
              <span className="cta-circle"><ArrowUpRight size={13} /></span>
            </button>
            <button
              className="cta-pill cta-pill-red"
              onClick={() => goTo(page === 'discovery' ? 'outreach' : 'discovery')}
            >
              {page === 'discovery' ? 'Send Outreach' : 'Find Buyers'}
              <span className="cta-circle"><ArrowUpRight size={13} /></span>
            </button>
          </div>
        </div>

        {/* Frosted Navigation Pill Strip */}
        <div className="hero-nav-row">
          <nav className="glass-nav" aria-label="Dashboard sections">
            {NAV.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className={`glass-nav-btn ${page === id ? 'active' : ''}`}
                onClick={() => goTo(id)}
              >
                <Icon size={14} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Hero Headline & Actions */}
        <div className="hero-body">
          <div className="hero-copy">
            <div className="hero-eyebrow">{currentMeta.eyebrow}</div>
            <h1 className="hero-headline">{currentMeta.title}</h1>
            <p className="hero-desc">{currentMeta.subtitle}</p>
            {page === 'overview' && (
              <div className="hero-actions">
                <button className="cta-pill cta-pill-white" onClick={() => goTo('manual')}>
                  See How It Works
                  <span className="cta-circle"><ArrowUpRight size={13} /></span>
                </button>
                <button className="cta-pill cta-pill-red" onClick={() => goTo('discovery')}>
                  Launch API Discovery
                  <span className="cta-circle"><ArrowUpRight size={13} /></span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Hero Footer Metrics + Inverted Bottom-Right Pager Cutout */}
        <div className="hero-footer">
          {page === 'overview' ? (
            <div className="hero-metrics">
              <div>
                <div className="hero-metric-num">{stats?.totalLeads ?? 32}+</div>
                <div className="hero-metric-label">Verified Global Buyer Leads</div>
              </div>
              <div>
                <div className="hero-metric-num">{stats?.businessBuyers ?? 29}+</div>
                <div className="hero-metric-label">B2B Showrooms &amp; Importers</div>
              </div>
              <div>
                <div className="hero-metric-num">{stats?.bySource.length ?? 10}+</div>
                <div className="hero-metric-label">Discovery &amp; Directory Sources</div>
              </div>
              <div>
                <div className="hero-metric-num">{stats?.byCountry.length ?? 4}+</div>
                <div className="hero-metric-label">Global Export Destinations</div>
              </div>
            </div>
          ) : (
            <div style={{ paddingBottom: 16, display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 12, color: '#cbd5e1' }}>
              <span><strong style={{ color: '#fff' }}>{stats?.totalLeads ?? 0}</strong> Buyers</span>
              <span><strong style={{ color: '#10b981' }}>{stats?.validEmails ?? 0}</strong> Valid Emails</span>
              <span><strong style={{ color: '#fca5a5' }}>{stats?.businessBuyers ?? 0}</strong> B2B</span>
              <span><strong style={{ color: '#f59e0b' }}>{stats?.duplicatesBlocked ?? 0}</strong> Duplicates Blocked</span>
            </div>
          )}

          <div className="hero-pager-cutout" aria-label="Module Stepper">
            <button
              className="pager-arrow"
              title={`Previous: ${prevPage.label}`}
              onClick={() => goTo(prevPage.id)}
            >
              <ArrowLeft size={14} />
            </button>
            <button
              className="pager-arrow"
              title={`Next: ${nextPage.label}`}
              onClick={() => goTo(nextPage.id)}
            >
              <ArrowRight size={14} />
            </button>
            <div className="pager-track">
              <span style={{ width: `${progressPct}%` }} />
            </div>
            <span className="pager-index">{String(currentIdx + 1).padStart(2, '0')}</span>
          </div>
        </div>
      </section>

      <main className="page-content">{content}</main>

      {busy && (
        <div className="loading-overlay">
          <div className="loading-box"><span className="spinner dark" /> {busy}</div>
        </div>
      )}

      <div className="toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              {t.type === 'error' ? <AlertCircle size={16} color="#e11d2e" /> : <CheckCircle2 size={16} color="#10b981" />}
              <div style={{ flex: 1 }}>
                <div className="toast-title">{t.title}</div>
                {t.msg && <div className="toast-msg">{t.msg}</div>}
              </div>
              <button className="icon-btn" style={{ color: '#94a3b8' }} onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}>
                <X size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
