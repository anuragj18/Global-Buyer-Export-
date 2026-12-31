import { CheckCircle2, AlertCircle, Globe2, Mail, Database, ArrowRight, Sparkles } from 'lucide-react';
import { PageHead, Card, Badge } from '../components/ui';
import type { SharedProps } from '../types';

export default function Integrations({ config, stats, goTo }: SharedProps) {
  const integrations = [
    {
      title: 'Gemini AI Classifier',
      icon: Sparkles,
      ok: Boolean(config?.gemini),
      description: 'Classifies buyers into Business (B2B) vs Individual contacts.',
      env: ['GEMINI_API_KEY', 'GEMINI_MODEL'],
      note: config?.gemini ? `Connected with ${config.geminiModel}.` : 'Using heuristic B2B fallback. Add GEMINI_API_KEY to .env for live Gemini calls.',
    },
    {
      title: 'API Buyer Discovery',
      icon: Globe2,
      ok: config?.discovery === 'api',
      description: 'Scans search engines, maps, directories, and scrapes company contact pages.',
      env: ['SERPER_API_KEY', 'GOOGLE_CSE_KEY', 'GOOGLE_CSE_CX'],
      note: config?.discovery === 'api' ? 'Live search API active.' : 'Keyless DuckDuckGo + website scraping mode (with offline sample fallback).',
    },
    {
      title: 'Gmail / SMTP Outreach',
      icon: Mail,
      ok: config?.mail !== 'demo',
      description: 'Sends personalized export pitches with your Presentation PDF attached.',
      env: ['SMTP_USER', 'SMTP_PASS', 'GMAIL_CLIENT_ID', 'GMAIL_CLIENT_SECRET', 'GMAIL_REFRESH_TOKEN'],
      note: config?.mail === 'demo' ? 'Demo mode: sends are recorded safely without external email delivery.' : `Active sender mode: ${config?.mail}.`,
    },
    {
      title: 'Local JSON & Excel Pipeline',
      icon: Database,
      ok: true,
      description: 'Persists leads, email history, presentation uploads & activity locally.',
      env: ['PORT'],
      note: `server/data/leads.json — ${stats?.totalLeads ?? 0} buyer records stored (${stats?.duplicatesBlocked ?? 0} duplicates blocked).`,
    },
  ];

  return (
    <>
      <PageHead title="Integrations & Video Blueprint" subtitle="Live connection health, .env setup guide, and exact alignment with the training video." />

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        {integrations.map(({ title, icon: Icon, ok, description, env, note }) => (
          <Card key={title}>
            <div style={{ display: 'flex', gap: 13, alignItems: 'flex-start' }}>
              <div className="card-icon" style={{ background: ok ? '#ecfdf5' : '#fef2f2', color: ok ? '#10b981' : '#e11d2e' }}>
                <Icon size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <h3 className="card-title">{title}</h3>
                  <Badge tone={ok ? 'green' : 'amber'} dot>{ok ? 'Connected' : 'Fallback / Demo'}</Badge>
                </div>
                <p className="card-sub" style={{ marginBottom: 10 }}>{description}</p>
                <div className={`callout ${ok ? 'green' : 'amber'}`}>
                  {ok ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                  <div>{note}</div>
                </div>
                {env.length > 0 && (
                  <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {env.map((e) => <span key={e} className="code">{e}</span>)}
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-2">
        <Card title="Quick Setup (.env)" subtitle="Upgrade from Demo / Heuristic mode to full live APIs">
          <ol style={{ paddingLeft: 18, lineHeight: 1.9, fontSize: 12.5, margin: 0 }}>
            <li>Copy <span className="code">.env.example</span> to <span className="code">.env</span> in the workspace root.</li>
            <li>Set <span className="code">GEMINI_API_KEY=...</span> for live Gemini AI buyer classification.</li>
            <li>Optionally set <span className="code">SERPER_API_KEY=...</span> (or Google CSE keys) for Google SERP discovery.</li>
            <li>Optionally set Gmail SMTP (<span className="code">SMTP_USER</span> + <span className="code">SMTP_PASS</span>) or Gmail OAuth2 tokens for live email dispatch.</li>
            <li>Restart the app with <span className="code">npm run dev</span>.</li>
          </ol>
        </Card>

        <Card title="100% Training Video Module Coverage" subtitle="API Export + Manual Export Tricks mapped directly to dashboard features">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {[
              ['1. Buyer Discovery (API Export)', 'Multi-platform scanning across Google Maps, Search, LinkedIn, ImportYeti, ThomasNet & Trade Shows'],
              ['2. Manual Export Playbook', 'Dedicated LinkedIn People builder, Country → State → City Google Maps narrowing & Portal directory'],
              ['3. Data Extraction & Cold Calling', 'Name, company, email, primary + secondary phone numbers & cold-call status tracking'],
              ['4. Email Validation Module', 'Syntax, disposable blocklist & DNS MX checks to prevent bounces'],
              ['5. Gemini AI Classification', 'Business (B2B showroom/wholesaler/importer) vs Individual segmentation'],
              ['6. Gmail Sender & Presentation PDF', 'Personalized outreach with product PDF attachment & duplicate-send protection'],
              ['7. Duplicate Prevention & Storage', 'Email + normalized website deduplication across API, manual & CSV uploads'],
              ['8. Web Reporting & Excel CSV', 'Live charts, API vs Manual analytics, activity audit log & BOM-safe Excel CSV export'],
            ].map(([name, desc]) => (
              <div key={name} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <CheckCircle2 size={15} color="#10b981" style={{ marginTop: 2, flex: '0 0 auto' }} />
                <div><strong style={{ fontSize: 12.5 }}>{name}</strong><div className="hint">{desc}</div></div>
              </div>
            ))}
          </div>
          <button className="btn btn-primary btn-sm" style={{ marginTop: 16 }} onClick={() => goTo('overview')}>
            Back to Overview <ArrowRight size={13} />
          </button>
        </Card>
      </div>
    </>
  );
}
