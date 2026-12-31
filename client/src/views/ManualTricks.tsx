import { useState } from 'react';
import {
  Linkedin, MapPin, Ship, Factory, BookOpen, Copy, ExternalLink, Plus, CheckCircle2,
  Sparkles, PhoneCall, Globe2,
} from 'lucide-react';
import { api } from '../api';
import { Card, PageHead, Badge } from '../components/ui';
import { GEO, STATE_NAMES } from './Discovery';
import type { SharedProps } from '../types';

const LINKEDIN_TITLES = [
  'Buyer',
  'Assistant Buyer',
  'Senior Buyer',
  'Purchaser',
  'Purchasing Manager',
  'Import Manager',
  'CEO',
];

const PORTALS = [
  {
    name: 'ImportYeti',
    url: 'https://www.importyeti.com/',
    cost: 'Free Tier',
    use: 'Research US importers, total shipments, most recent shipment date, and international suppliers.',
    tip: 'Even US-listed suppliers often import from India — call and verify if they source directly.',
  },
  {
    name: 'ThomasNet',
    url: 'https://www.thomasnet.com/',
    cost: 'Directory',
    use: 'Locate US wholesalers, distributors, and home furnishing businesses.',
    tip: 'If restricted or rate-limited in your region, pivot to Chamber of Commerce & Yellow Pages.',
  },
  {
    name: 'Trade Shows & Exhibitors',
    url: 'https://www.google.com/search?q=home+decor+trade+show+exhibitor+directory+USA',
    cost: 'Free / Paid',
    use: 'Extract active exhibitors and showroom buyers from official trade fair lists.',
    tip: 'Check free sample exhibitor directories before subscribing to paid trade intelligence tools.',
  },
  {
    name: 'Alibaba & IndiaMART',
    url: 'https://www.indiamart.com/',
    cost: 'B2B Portals',
    use: 'Cross-reference buyers, wholesalers, and global importers active in your category.',
    tip: 'Look for verified buyers and cross-check their company website for direct contact details.',
  },
  {
    name: 'US Yellow Pages & Yelp',
    url: 'https://www.yellowpages.com/',
    cost: 'Free',
    use: 'Gather local US showrooms, home decor shops, and multiple phone numbers for cold calling.',
    tip: 'Capture all 2–3 listed phone numbers since one office line may go unanswered.',
  },
  {
    name: 'Chamber of Commerce',
    url: 'https://www.uschamber.com/',
    cost: 'Free',
    use: 'Verify local registered businesses and retail stores by city/state.',
    tip: 'Combine with Google Maps website check -> Contact Us -> support@ or customerservice@.',
  },
];

export default function ManualTricks({
  notify, refresh, runBusy, activeProduct, setActiveProduct, activeCountry, setActiveCountry,
}: SharedProps) {
  const [title, setTitle] = useState('Buyer');
  const [liKeyword, setLiKeyword] = useState(activeProduct);
  const [country, setCountry] = useState(activeCountry);
  const [stateCode, setStateCode] = useState(Object.keys(GEO[activeCountry] || GEO['United States'])[0]);
  const [city, setCity] = useState((GEO[activeCountry] || GEO['United States'])[Object.keys(GEO[activeCountry] || GEO['United States'])[0]][0]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    secondaryPhone: '',
    website: '',
    source: 'Google Maps',
    notes: '',
  });

  const states = Object.keys(GEO[country] || {});
  const cities = GEO[country]?.[stateCode] || [];
  const stateName = STATE_NAMES[stateCode] || stateCode;

  const linkedinQuery = `"${title}" AND "${liKeyword}"`;
  const linkedinUrl = `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${title} ${liKeyword} ${country}`)}`;
  const mapsQuery = `${activeProduct === 'Singing Bowls' ? 'home decor showrooms' : `${activeProduct} showrooms`} in ${city}, ${stateName}, ${country}`;
  const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(mapsQuery)}`;
  const googleContactQuery = `"${city}" "${stateName}" "${activeProduct}" ("contact us" OR "support@" OR "customerservice@" OR "wholesale")`;
  const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(googleContactQuery)}`;
  const chatGptPrompt = `What are the top 10 methods and directories to search verified B2B buyers, showrooms, wholesalers, and importers for ${activeProduct} in ${country}? Include free portals and cold outreach tips.`;

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      notify('info', 'Copied to clipboard', text.slice(0, 70));
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      notify('error', 'Clipboard blocked', 'Copy the text manually from the box.');
    }
  };

  const quickSave = async () => {
    if (!form.name.trim() || !form.company.trim()) {
      notify('error', 'Missing details', 'Contact name and showroom/company name are required.');
      return;
    }
    try {
      await runBusy('Saving manual buyer to CRM…', () =>
        api.post('/leads', {
          ...form,
          product: activeProduct,
          city,
          state: stateCode,
          country,
          exportMethod: 'manual',
        })
      );
      notify('success', 'Manual buyer logged', `${form.company} added with duplicate check passed.`);
      setForm({ name: '', company: '', email: '', phone: '', secondaryPhone: '', website: '', source: form.source, notes: '' });
      await refresh();
    } catch (err) {
      notify('error', 'Could not save buyer', (err as Error).message);
    }
  };

  return (
    <>
      <PageHead
        title="Manual Export Tricks (Non-IT Playbook)"
        subtitle="Step-by-step manual buyer search methods from the training video: LinkedIn People filters, Country → State → City Google Maps narrowing, ImportYeti, Directories & Cold Calling."
      />

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <Card title="1. LinkedIn Buyer Search Builder" subtitle="Filter People by title + product + country, then connect (2–3/day) or enrich with Lusha/Apollo">
          <div className="form-grid" style={{ marginBottom: 12 }}>
            <div className="field">
              <label className="label">Decision-Maker Title</label>
              <select className="select" value={title} onChange={(e) => setTitle(e.target.value)}>
                {LINKEDIN_TITLES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label">Product Keyword</label>
              <input className="input" value={liKeyword} onChange={(e) => setLiKeyword(e.target.value)} placeholder="e.g. Home Decor, Lamps, Singing Bowls" />
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
            {['Home Decor', 'Singing Bowls', 'Lamps'].map((kw) => (
              <button key={kw} type="button" className={`chip ${liKeyword === kw ? 'selected' : ''}`} onClick={() => setLiKeyword(kw)}>
                {kw}
              </button>
            ))}
          </div>
          <div className="query-box" style={{ marginBottom: 10 }}>{linkedinQuery} · Location: {country}</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => copyText('li', linkedinQuery)}>
              <Copy size={13} /> {copiedKey === 'li' ? 'Copied' : 'Copy Query'}
            </button>
            <a className="btn btn-primary btn-sm" href={linkedinUrl} target="_blank" rel="noreferrer">
              <Linkedin size={13} /> Open LinkedIn People <ExternalLink size={12} />
            </a>
          </div>
          <div className="callout blue">
            <Sparkles size={15} />
            <div>
              <strong>Video Tips:</strong> Ensure your own LinkedIn profile looks complete and export-ready before sending 2–3 connection requests daily. If "Singing Bowls" yields too few results, broaden to <strong>Home Decor</strong> or <strong>Lamps</strong>, or use Lusha / Apollo extensions (within free monthly limits).
            </div>
          </div>
        </Card>

        <Card title="2. Google Maps & Search Geo-Narrowing" subtitle="Never search a whole country at once — drill Country → State → City to uncover showrooms">
          <div className="form-grid" style={{ marginBottom: 12 }}>
            <div className="field">
              <label className="label">Country</label>
              <select className="select" value={country} onChange={(e) => {
                const c = e.target.value;
                setCountry(c);
                setActiveCountry(c);
                const s = Object.keys(GEO[c] || {})[0] || '';
                setStateCode(s);
                setCity(GEO[c]?.[s]?.[0] || '');
              }}>
                {Object.keys(GEO).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label">State / Region</label>
              <select className="select" value={stateCode} onChange={(e) => {
                const s = e.target.value;
                setStateCode(s);
                setCity(GEO[country]?.[s]?.[0] || '');
              }}>
                {states.map((s) => <option key={s} value={s}>{STATE_NAMES[s] || s}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label">City</label>
              <select className="select" value={city} onChange={(e) => setCity(e.target.value)}>
                {cities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label">Product Focus</label>
              <input className="input" value={activeProduct} onChange={(e) => setActiveProduct(e.target.value)} />
            </div>
          </div>

          <div className="field" style={{ marginBottom: 10 }}>
            <label className="label">Google Maps Showroom Query</label>
            <div className="query-box">{mapsQuery}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => copyText('maps', mapsQuery)}>
                <Copy size={13} /> {copiedKey === 'maps' ? 'Copied' : 'Copy Maps Query'}
              </button>
              <a className="btn btn-primary btn-sm" href={mapsUrl} target="_blank" rel="noreferrer">
                <MapPin size={13} /> Search Google Maps <ExternalLink size={12} />
              </a>
            </div>
          </div>

          <div className="field">
            <label className="label">Website Contact-Us Email Finder Query</label>
            <div className="query-box">{googleContactQuery}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => copyText('gsearch', googleContactQuery)}>
                <Copy size={13} /> {copiedKey === 'gsearch' ? 'Copied' : 'Copy Google Query'}
              </button>
              <a className="btn btn-soft btn-sm" href={googleUrl} target="_blank" rel="noreferrer">
                <Globe2 size={13} /> Open Google Search <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <Card title="3. Quick-Log Found Buyer (Live Duplicate Check)" subtitle="Paste showroom details from Google Maps, Contact Us pages, or LinkedIn straight into your CRM">
          <div className="form-grid" style={{ marginBottom: 12 }}>
            <div className="field">
              <label className="label">Company / Showroom Name *</label>
              <input className="input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="e.g. Lighting Plus Houston" />
            </div>
            <div className="field">
              <label className="label">Contact / Buyer Name *</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Showroom Manager" />
            </div>
            <div className="field">
              <label className="label">Email ID (support@, sales@, buyer)</label>
              <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="support@showroom.com" />
            </div>
            <div className="field">
              <label className="label">Website</label>
              <input className="input" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="showroom.com" />
            </div>
            <div className="field">
              <label className="label">Primary Phone (for Cold Calling)</label>
              <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 713-555-0100" />
            </div>
            <div className="field">
              <label className="label">Secondary / Alt Phone</label>
              <input className="input" value={form.secondaryPhone} onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })} placeholder="+1 713-555-0101" />
            </div>
            <div className="field">
              <label className="label">Source Platform</label>
              <select className="select" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                {['Google Maps', 'LinkedIn', 'ImportYeti', 'ThomasNet', 'Trade Shows', 'US Business Directories', 'Alibaba', 'IndiaMART', 'Manual Entry'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label">Location Logged</label>
              <input className="input" value={`${city}, ${stateCode}, ${country}`} readOnly />
            </div>
          </div>
          <div className="field" style={{ marginBottom: 12 }}>
            <label className="label">Call / Research Notes</label>
            <input className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="e.g. Found 3 phone lines on Contact Us page; ask for purchasing manager" />
          </div>
          <button className="btn btn-primary" onClick={quickSave}><Plus size={14} /> Save Manual Buyer to Database</button>
        </Card>

        <Card title="4. ChatGPT Prompt & Cold Calling Checklist" subtitle="AI brainstorming + phone follow-up workflow demonstrated in the video">
          <div className="field" style={{ marginBottom: 14 }}>
            <label className="label">ChatGPT Buyer-Method Discovery Prompt</label>
            <div className="query-box">{chatGptPrompt}</div>
            <div style={{ marginTop: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => copyText('gpt', chatGptPrompt)}>
                <Copy size={13} /> {copiedKey === 'gpt' ? 'Copied' : 'Copy Prompt'}
              </button>
            </div>
          </div>

          <div className="divider" />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <PhoneCall size={16} color="#10b981" style={{ marginTop: 2, flex: '0 0 auto' }} />
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700 }}>Cold Calling Backup Strategy</div>
                <div className="hint">
                  When a showroom website hides direct buyer emails and only lists a phone number (or 2–3 numbers), log all numbers, call sequentially across time zones (e.g. US has 4 standard time zones), and request the purchasing email during the call.
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <CheckCircle2 size={16} color="#e11d2e" style={{ marginTop: 2, flex: '0 0 auto' }} />
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700 }}>Always Maintain One Central Database</div>
                <div className="hint">
                  Copy every verified contact into this CRM / Excel sheet so your team avoids re-searching and prevents duplicate outreach.
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="5. Top Trade Portals & Business Directories (from Video Walkthrough)" subtitle="Evaluate free sample listings first before paying for premium directories">
        <div className="grid grid-3">
          {PORTALS.map((p) => (
            <div key={p.name} style={{ border: '1px solid var(--line)', borderRadius: 14, padding: 15, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <strong style={{ fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                  {p.name === 'ImportYeti' ? <Ship size={15} color="#e11d2e" /> : p.name === 'ThomasNet' ? <Factory size={15} color="#0f2a3a" /> : <BookOpen size={15} color="#e11d2e" />}
                  {p.name}
                </strong>
                <Badge tone="gray">{p.cost}</Badge>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-soft)', lineHeight: 1.5 }}>{p.use}</div>
              <div className="hint" style={{ background: '#f8fafc', padding: '7px 9px', borderRadius: 8 }}>{p.tip}</div>
              <div style={{ marginTop: 'auto', paddingTop: 4 }}>
                <a className="btn btn-soft btn-sm" href={p.url} target="_blank" rel="noreferrer">
                  Open Portal <ExternalLink size={12} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
