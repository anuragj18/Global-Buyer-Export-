import { useRef, useState } from 'react';
import {
  Search, MapPin, Upload, UserPlus, Sparkles, CheckCircle2, AlertCircle,
  Globe2, Linkedin, Building2, FileText, Plus, X,
  Facebook, Ship, Factory, CalendarDays, BookOpen, ChevronRight,
} from 'lucide-react';
import { api } from '../api';
import { Card, PageHead, Empty } from '../components/ui';
import type { SharedProps, Lead } from '../types';

const SOURCES = [
  { name: 'Google Maps', icon: MapPin },
  { name: 'Google Search', icon: Globe2 },
  { name: 'LinkedIn', icon: Linkedin },
  { name: 'Facebook', icon: Facebook },
  { name: 'Business Directories', icon: Building2 },
  { name: 'Company Websites', icon: FileText },
  { name: 'ImportYeti', icon: Ship },
  { name: 'ThomasNet', icon: Factory },
  { name: 'Trade Shows', icon: CalendarDays },
  { name: 'US Business Directories', icon: BookOpen },
];

const PRODUCT_PRESETS = ['Singing Bowls', 'Home Decor', 'Lamps & Lighting', 'Brass Handicrafts', 'Wooden Wall Art'];

export const GEO: Record<string, Record<string, string[]>> = {
  'United States': {
    TX: ['Houston', 'Dallas', 'Austin', 'San Antonio', 'Fort Worth'],
    CA: ['Los Angeles', 'San Francisco', 'San Diego', 'Sacramento'],
    NY: ['New York', 'Buffalo', 'Rochester', 'Albany'],
    FL: ['Miami', 'Orlando', 'Tampa', 'Jacksonville'],
    IL: ['Chicago', 'Naperville', 'Rockford', 'Springfield'],
    WA: ['Seattle', 'Tacoma', 'Spokane', 'Bellevue'],
    GA: ['Atlanta', 'Savannah', 'Augusta'],
  },
  'United Kingdom': {
    ENG: ['London', 'Manchester', 'Birmingham', 'Leeds'],
    SCT: ['Glasgow', 'Edinburgh', 'Aberdeen'],
  },
  Canada: {
    ON: ['Toronto', 'Ottawa', 'Mississauga'],
    BC: ['Vancouver', 'Victoria', 'Surrey'],
    AB: ['Calgary', 'Edmonton'],
  },
  Australia: {
    NSW: ['Sydney', 'Newcastle', 'Wollongong'],
    VIC: ['Melbourne', 'Geelong'],
    QLD: ['Brisbane', 'Gold Coast'],
  },
  'United Arab Emirates': {
    DXB: ['Dubai', 'Sharjah', 'Abu Dhabi'],
  },
  Germany: {
    BY: ['Munich', 'Nuremberg', 'Augsburg'],
    BE: ['Berlin', 'Potsdam'],
    NW: ['Cologne', 'Düsseldorf', 'Dortmund'],
  },
};

export const STATE_NAMES: Record<string, string> = {
  TX: 'Texas', CA: 'California', NY: 'New York', FL: 'Florida', IL: 'Illinois',
  WA: 'Washington', GA: 'Georgia',
  ON: 'Ontario', BC: 'British Columbia', AB: 'Alberta',
  ENG: 'England', SCT: 'Scotland',
  NSW: 'New South Wales', VIC: 'Victoria', QLD: 'Queensland',
  DXB: 'Dubai', BY: 'Bavaria', BE: 'Berlin', NW: 'North Rhine-Westphalia',
};

interface DiscoveryResponse {
  engine: string;
  query: string;
  results: number;
  contactsFound: number;
  fallback: boolean;
  added: number;
  duplicates: number;
  leads: Lead[];
}

interface NewLead {
  name: string;
  company: string;
  email: string;
  phone: string;
  secondaryPhone: string;
  website: string;
  city: string;
  state: string;
  country: string;
  notes: string;
}

const EMPTY_LEAD: NewLead = {
  name: '', company: '', email: '', phone: '', secondaryPhone: '',
  website: '', city: '', state: '', country: 'United States', notes: '',
};

export default function Discovery({
  notify, refresh, runBusy, config, goTo, activeProduct, setActiveProduct, activeCountry, setActiveCountry,
}: SharedProps) {
  const [country, setCountry] = useState(activeCountry);
  const [stateCode, setStateCode] = useState(Object.keys(GEO[activeCountry] || GEO['United States'])[0]);
  const [city, setCity] = useState((GEO[activeCountry] || GEO['United States'])[Object.keys(GEO[activeCountry] || GEO['United States'])[0]][0]);
  const [customLocation, setCustomLocation] = useState('');
  const [sources, setSources] = useState<string[]>(['Google Maps', 'Google Search', 'ImportYeti']);
  const [limit, setLimit] = useState(8);
  const [result, setResult] = useState<DiscoveryResponse | null>(null);
  const [csvInfo, setCsvInfo] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [newLead, setNewLead] = useState<NewLead>(EMPTY_LEAD);
  const fileRef = useRef<HTMLInputElement>(null);

  const states = Object.keys(GEO[country] || {});
  const cities = GEO[country]?.[stateCode] || [];
  const stateLabel = STATE_NAMES[stateCode] || stateCode;
  const location = customLocation.trim()
    ? customLocation.trim()
    : city
      ? [city, stateLabel, country].join(', ')
      : [stateLabel, country].join(', ');

  const onCountry = (c: string) => {
    setCountry(c);
    setActiveCountry(c);
    const firstState = Object.keys(GEO[c] || {})[0] || '';
    setStateCode(firstState);
    setCity(GEO[c]?.[firstState]?.[0] || '');
    setCustomLocation('');
  };

  const onState = (s: string) => {
    setStateCode(s);
    setCity(GEO[country]?.[s]?.[0] || '');
    setCustomLocation('');
  };

  const toggleSource = (name: string) =>
    setSources((prev) => (prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]));

  const runSearch = async () => {
    if (!sources.length) {
      notify('error', 'No sources selected', 'Select at least one platform to search.');
      return;
    }
    try {
      const res = await runBusy(`Scanning ${sources.length} source(s) for ${activeProduct} buyers…`, () =>
        api.post<DiscoveryResponse>('/discovery/search', { product: activeProduct, location, sources, limit })
      );
      setResult(res);
      notify(
        'success',
        `Added ${res.added} new buyer(s)`,
        `${res.duplicates} duplicates blocked · ${res.engine}`
      );
      await refresh();
    } catch (err) {
      notify('error', 'Discovery failed', (err as Error).message);
    }
  };

  const handleCsv = async (file?: File) => {
    if (!file) return;
    try {
      const res = await runBusy('Importing leads from CSV/Excel…', () =>
        api.upload<{ added: number; duplicates: number }>('/leads/upload', file)
      );
      const msg = `${res.added} buyers imported, ${res.duplicates} duplicates skipped.`;
      setCsvInfo(msg);
      notify('success', 'CSV imported', msg);
      await refresh();
    } catch (err) {
      notify('error', 'Import failed', (err as Error).message);
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const addLead = async () => {
    if (!newLead.name.trim() || !newLead.company.trim()) {
      notify('error', 'Missing details', 'Contact name and company name are required.');
      return;
    }
    try {
      await runBusy('Adding buyer…', () =>
        api.post('/leads', { ...newLead, product: activeProduct, exportMethod: 'manual', source: 'Manual Entry' })
      );
      notify('success', 'Buyer added', `${newLead.company} saved to database.`);
      setShowModal(false);
      setNewLead(EMPTY_LEAD);
      await refresh();
    } catch (err) {
      notify('error', 'Could not add buyer', (err as Error).message);
    }
  };

  return (
    <>
      <PageHead
        title="API Buyer Discovery"
        subtitle="Automate multi-platform buyer discovery with Country → State → City narrowing, duplicate protection, and CSV/Excel import."
      >
        <button className="btn btn-ghost" onClick={() => setShowModal(true)}><UserPlus size={14} /> Add manually</button>
        <button className="btn btn-primary" onClick={runSearch}><Search size={14} /> Find buyers (API)</button>
      </PageHead>

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <Card title="Search Criteria & Geo-Narrowing" subtitle="Pick one focus product and narrow down Country → State → City">
          <div className="field" style={{ marginBottom: 12 }}>
            <label className="label">Product / Category</label>
            <input
              className="input"
              value={activeProduct}
              onChange={(e) => setActiveProduct(e.target.value)}
              placeholder="e.g. Singing Bowls"
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {PRODUCT_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`chip ${activeProduct === p ? 'selected' : ''}`}
                  onClick={() => setActiveProduct(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="field" style={{ marginBottom: 12 }}>
            <label className="label">Target Market — Country → State → City</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <select className="select" value={country} onChange={(e) => onCountry(e.target.value)}>
                {Object.keys(GEO).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronRight size={14} color="#94a3b8" style={{ flex: '0 0 auto' }} />
              <select className="select" value={stateCode} onChange={(e) => onState(e.target.value)}>
                {states.map((s) => <option key={s} value={s}>{STATE_NAMES[s] || s}</option>)}
              </select>
              <ChevronRight size={14} color="#94a3b8" style={{ flex: '0 0 auto' }} />
              <select className="select" value={cities.includes(city) ? city : ''} onChange={(e) => { setCity(e.target.value); setCustomLocation(''); }}>
                <option value="">All cities…</option>
                {cities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <span className="hint">
              Video trick: Searching a single city (e.g. United States → Texas → Houston) yields far more direct showrooms and contactable buyers than a country-wide query.
            </span>
          </div>

          <div className="field" style={{ marginBottom: 14 }}>
            <label className="label">Custom Location Override (optional)</label>
            <input
              className="input"
              value={customLocation}
              onChange={(e) => setCustomLocation(e.target.value)}
              placeholder="e.g. Portland, OR, United States"
            />
            <span className="hint">Active query location: <strong>{location || '—'}</strong></span>
          </div>

          <div className="field" style={{ marginBottom: 14 }}>
            <label className="label">Discovery Sources ({sources.length} selected)</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {SOURCES.map(({ name, icon: Icon }) => (
                <button key={name} type="button" className={`chip ${sources.includes(name) ? 'selected' : ''}`} onClick={() => toggleSource(name)}>
                  <Icon size={13} /> {name}
                </button>
              ))}
            </div>
          </div>

          <div className="form-row filter-row">
            <div className="field">
              <label className="label">Max Results</label>
              <select className="select" value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
                {[5, 8, 12, 20].map((n) => <option key={n} value={n}>{n} buyers</option>)}
              </select>
            </div>
            <div className="form-grow">
              <div className="callout blue">
                {config?.discovery === 'api'
                  ? <><CheckCircle2 size={15} /> Live Search API active (Serper / Google CSE).</>
                  : <><AlertCircle size={15} /> Keyless mode: DuckDuckGo + website contact scraping, with built-in sample fallback when offline.</>}
              </div>
            </div>
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card title="Import Excel / CSV Lead File" subtitle="Upload spreadsheets collected manually or exported from external portals">
            <input ref={fileRef} type="file" accept=".csv,text/csv" style={{ display: 'none' }} onChange={(e) => handleCsv(e.target.files?.[0])} />
            <button
              className="btn btn-ghost"
              style={{ width: '100%', padding: '18px', borderStyle: 'dashed' }}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={18} /> Choose CSV file to import
            </button>
            <p className="hint" style={{ marginTop: 10, textAlign: 'center' }}>
              Columns: name, company, email, phone, secondaryPhone, website, source, exportMethod, product, city, state, country.<br />
              Duplicate email addresses or websites are skipped automatically.
            </p>
            {csvInfo && <div className="callout green" style={{ marginTop: 10 }}><CheckCircle2 size={15} /> {csvInfo}</div>}
          </Card>

          <Card title="Export Discovery Workflow (from Video)" subtitle="How API Export turns scattered data into outreach-ready buyers">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                ['Select 1 Product Category', 'Start focused (e.g. Singing Bowls or Home Decor) before scaling to all items.'],
                ['Multi-Source API Scanning', 'Pull showrooms, importers, wholesalers & wellness stores across platforms.'],
                ['Contact Page Scraping', 'Extract company name, buyer name, primary/secondary phone & email IDs.'],
                ['Duplicate Prevention', 'Block repeated websites and email IDs so you never spam the same buyer.'],
              ].map(([title, text], i) => (
                <div key={title} style={{ display: 'flex', gap: 10 }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%', background: '#fef2f2', color: '#e11d2e',
                    display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 700, flex: '0 0 auto',
                  }}>{i + 1}</div>
                  <div><div style={{ fontSize: 12.5, fontWeight: 600 }}>{title}</div><div className="hint">{text}</div></div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {result && (
        <Card title="Last Discovery Run" subtitle="Freshly extracted buyers added to your CRM">
          <div className="grid grid-4" style={{ marginBottom: 14 }}>
            <div className="stat-inline"><strong>{result.results}</strong><span>raw search results</span></div>
            <div className="stat-inline"><strong style={{ color: '#10b981' }}>{result.added}</strong><span>new buyers added</span></div>
            <div className="stat-inline"><strong style={{ color: '#f59e0b' }}>{result.duplicates}</strong><span>duplicates blocked</span></div>
            <div className="stat-inline"><strong>{result.contactsFound}</strong><span>sites scraped</span></div>
          </div>
          <div className="callout blue" style={{ marginBottom: 12 }}>
            <Sparkles size={15} />
            <div>Engine: <strong>{result.engine}</strong> · Query: <span className="code">{result.query}</span></div>
          </div>
          {result.leads.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Company</th><th>Contact</th><th>Email</th><th className="hide-sm">Phone</th><th>Location</th></tr></thead>
                <tbody>
                  {result.leads.slice(0, 12).map((l) => (
                    <tr key={l.id}>
                      <td className="cell-main">{l.company}</td>
                      <td>{l.name}</td>
                      <td className="cell-email">{l.email || '—'}</td>
                      <td className="hide-sm">{l.phone || '—'}</td>
                      <td>{l.city}, {l.state}, {l.country}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty title="No new buyers added" text="All extracted entries were duplicates. Try a different city or keyword." />}
          <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={() => goTo('leads')}>Open CRM Table</button>
            <button className="btn btn-ghost btn-sm" onClick={() => goTo('validation')}>Validate Emails</button>
          </div>
        </Card>
      )}

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3><Plus size={16} style={{ verticalAlign: -3, marginRight: 6 }} /> Add Buyer Manually</h3>
              <button className="icon-btn" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                {([
                  ['name', 'Contact Name *'],
                  ['company', 'Company / Showroom Name *'],
                  ['email', 'Email ID (e.g. support@...)'],
                  ['phone', 'Primary Phone Number'],
                  ['secondaryPhone', 'Secondary Phone Number'],
                  ['website', 'Website'],
                  ['city', 'City'],
                  ['state', 'State'],
                  ['country', 'Country'],
                ] as Array<[keyof NewLead, string]>).map(([key, label]) => (
                  <div className="field" key={key}>
                    <label className="label">{label}</label>
                    <input className="input" value={newLead[key]} onChange={(e) => setNewLead({ ...newLead, [key]: e.target.value })} />
                  </div>
                ))}
              </div>
              <div className="field" style={{ marginTop: 12 }}>
                <label className="label">Notes (e.g. showroom hours, contact person)</label>
                <input className="input" value={newLead.notes} onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })} />
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addLead}>Save Buyer</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
