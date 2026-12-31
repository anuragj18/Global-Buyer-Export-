import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Send, Search, Paperclip, Upload, Trash2, CheckCircle2, AlertCircle,
  Mail, FileText, Sparkles, Eye,
} from 'lucide-react';
import { api } from '../api';
import { Card, PageHead, Badge, EmailBadge, ClassBadge, Empty, StatCard, fmtDateTime } from '../components/ui';
import type { EmailRecord, Lead, PresentationMeta, SharedProps } from '../types';

interface Props extends SharedProps {
  preselect: string[];
  setPreselect: (ids: string[]) => void;
}

interface SendResult {
  leadId: string;
  email: string;
  status: 'sent' | 'demo-sent' | 'failed' | 'skipped';
  detail: string;
}

interface SendResponse {
  mode: string;
  results: SendResult[];
}

const DEFAULT_SUBJECT = 'Handcrafted {{product}} Export Partnership — for {{company}}';
const DEFAULT_BODY = `Dear {{name}},

I hope you are doing well.

We are an India-based manufacturer and exporter specializing in {{product}} and curated home decor items. While researching leading showrooms and buyers in {{city}}, {{country}}, we came across {{company}} and believe our range aligns closely with your product assortment.

I have attached our Product Presentation PDF with catalog specifications, MOQ details, and export terms for your review. Would you be open to exploring sample pricing for {{company}}?

Best regards,
{{sender_name}}`;

function renderPreview(template: string, lead?: Lead): string {
  if (!lead) return template;
  return template
    .replace(/\{\{\s*name\s*\}\}/gi, lead.name || 'Buyer')
    .replace(/\{\{\s*company\s*\}\}/gi, lead.company || 'Company')
    .replace(/\{\{\s*product\s*\}\}/gi, lead.product || 'Singing Bowls')
    .replace(/\{\{\s*city\s*\}\}/gi, lead.city || 'City')
    .replace(/\{\{\s*country\s*\}\}/gi, lead.country || 'Country')
    .replace(/\{\{\s*sender_name\s*\}\}/gi, 'NexTrade Exports Team');
}

export default function Outreach({ leads, config, notify, refresh, runBusy, preselect, setPreselect }: Props) {
  const [subject, setSubject] = useState(DEFAULT_SUBJECT);
  const [body, setBody] = useState(DEFAULT_BODY);
  const [selected, setSelected] = useState<Set<string>>(new Set(preselect));
  const [search, setSearch] = useState('');
  const [onlyB2B, setOnlyB2B] = useState(false);
  const [skipAlreadyEmailed, setSkipAlreadyEmailed] = useState(true);
  const [attachment, setAttachment] = useState<PresentationMeta | null>(null);
  const [includeAttachment, setIncludeAttachment] = useState(true);
  const [sendResult, setSendResult] = useState<SendResponse | null>(null);
  const [history, setHistory] = useState<EmailRecord[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (preselect.length) setSelected(new Set(preselect));
  }, [preselect]);

  const loadExtras = async () => {
    try {
      const [meta, hist] = await Promise.all([
        api.get<PresentationMeta | null>('/presentation'),
        api.get<EmailRecord[]>('/outreach/history'),
      ]);
      setAttachment(meta);
      setHistory(hist);
    } catch {
      // Handled by global refresh errors
    }
  };
  useEffect(() => { loadExtras(); }, []);

  const candidates = useMemo(() => {
    const needle = search.toLowerCase();
    return leads
      .filter((l) => l.email && l.emailStatus !== 'invalid')
      .filter((l) => !onlyB2B || l.classification === 'business')
      .filter((l) => !needle || [l.company, l.name, l.email, l.city, l.country].join(' ').toLowerCase().includes(needle));
  }, [leads, search, onlyB2B]);

  const previewLead = useMemo(
    () => leads.find((l) => selected.has(l.id)) || candidates[0],
    [leads, selected, candidates]
  );

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const uploadPresentation = async (file?: File) => {
    if (!file) return;
    try {
      const meta = await runBusy('Uploading Product Presentation PDF…', () => api.upload<PresentationMeta>('/presentation', file));
      setAttachment(meta);
      notify('success', 'Presentation uploaded', meta.filename);
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      notify('error', 'Upload failed', (err as Error).message);
    }
  };

  const deletePresentation = async () => {
    try {
      await runBusy('Removing presentation…', () => api.delete('/presentation'));
      setAttachment(null);
      notify('success', 'Presentation removed');
    } catch (err) {
      notify('error', 'Could not remove presentation', (err as Error).message);
    }
  };

  const send = async () => {
    const ids = [...selected];
    if (!ids.length) return notify('error', 'No recipients', 'Select at least one buyer.');
    if (!subject.trim() || !body.trim()) return notify('error', 'Message incomplete', 'Subject and message body are required.');
    if (includeAttachment && !attachment) {
      return notify('error', 'No presentation uploaded', 'Upload a Presentation PDF or disable the attachment toggle.');
    }
    try {
      const res = await runBusy(`Processing outreach for ${ids.length} buyer(s)…`, () =>
        api.post<SendResponse>('/outreach/send', { ids, subject, body, includeAttachment, skipAlreadyEmailed })
      );
      setSendResult(res);
      const ok = res.results.filter((r) => r.status === 'sent' || r.status === 'demo-sent').length;
      const skipped = res.results.filter((r) => r.status === 'skipped').length;
      notify('success', 'Outreach processed', `${ok} sent (${res.mode}), ${skipped} skipped.`);
      setPreselect([]);
      await Promise.all([refresh(), loadExtras()]);
    } catch (err) {
      notify('error', 'Sending failed', (err as Error).message);
    }
  };

  const modeLabel = config?.mail === 'demo' ? 'Demo Mode' : config?.mail === 'smtp' ? 'Gmail SMTP' : 'Gmail OAuth API';

  return (
    <>
      <PageHead title="Outreach / Gmail Sender" subtitle="Send personalized export pitches with your Presentation PDF attached while preventing duplicate spam.">
        <Badge tone={config?.mail === 'demo' ? 'amber' : 'green'} dot>{modeLabel}</Badge>
        <button className="btn btn-primary" onClick={send}>
          <Send size={14} /> Send {selected.size ? `to ${selected.size}` : ''}
        </button>
      </PageHead>

      {config?.mail === 'demo' && (
        <div className="callout amber" style={{ marginBottom: 16 }}>
          <AlertCircle size={16} />
          <div>
            <strong>Demo Send Mode:</strong> No Gmail/SMTP credentials detected in <span className="code">.env</span>, so outreach attempts are safely simulated and logged in Email History without external delivery.
          </div>
        </div>
      )}

      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        <StatCard label="Selected" value={selected.size} icon={Mail} tone="crimson" foot="Recipients queued" />
        <StatCard label="Emails Logged" value={history.length} icon={Send} tone="teal" foot="Total history records" />
        <StatCard label="Live Sent" value={history.filter((h) => h.status === 'sent').length} icon={CheckCircle2} tone="green" foot="Via Gmail / SMTP" />
        <StatCard label="Demo Sent" value={history.filter((h) => h.status === 'demo-sent').length} icon={Sparkles} tone="amber" foot="Simulated outreach" />
      </div>

      <div className="grid compose-grid" style={{ marginBottom: 16 }}>
        <Card title="Compose Export Pitch" subtitle="Variables: {{name}}, {{company}}, {{product}}, {{city}}, {{country}}, {{sender_name}}">
          <div className="field" style={{ marginBottom: 12 }}>
            <label className="label">Subject</label>
            <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div className="field" style={{ marginBottom: 14 }}>
            <label className="label">Message Body</label>
            <textarea className="textarea" style={{ minHeight: 210 }} value={body} onChange={(e) => setBody(e.target.value)} />
          </div>

          {previewLead && (
            <div style={{ background: '#f8fafc', border: '1px solid var(--line)', borderRadius: 12, padding: 12, marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <Eye size={13} /> Live Preview for {previewLead.company} ({previewLead.email})
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>{renderPreview(subject, previewLead)}</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-soft)', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{renderPreview(body, previewLead)}</div>
            </div>
          )}

          <div className="divider" />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 12.5, marginBottom: 4 }}>Product Presentation PDF (Video 10:26)</div>
              {attachment ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileText size={15} color="#e11d2e" />
                  <a href={attachment.url} target="_blank" rel="noreferrer" className="cell-email">{attachment.filename}</a>
                  <button className="icon-btn danger" title="Remove" onClick={deletePresentation}><Trash2 size={14} /></button>
                </div>
              ) : (
                <span className="hint">No presentation PDF uploaded yet.</span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label className="label" style={{ margin: 0 }}>Attach PDF</label>
              <label className="switch">
                <input type="checkbox" checked={includeAttachment} onChange={(e) => setIncludeAttachment(e.target.checked)} />
                <span className="slider" />
              </label>
              <input ref={fileRef} type="file" accept=".pdf,application/pdf" style={{ display: 'none' }} onChange={(e) => uploadPresentation(e.target.files?.[0])} />
              <button className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()}><Upload size={13} /> Upload PDF</button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingTop: 10, borderTop: '1px solid var(--line-soft)' }}>
            <span className="hint"><strong>Anti-Spam Guard:</strong> Skip buyers who were already emailed</span>
            <label className="switch">
              <input type="checkbox" checked={skipAlreadyEmailed} onChange={(e) => setSkipAlreadyEmailed(e.target.checked)} />
              <span className="slider" />
            </label>
          </div>
        </Card>

        <Card title="Select Recipients" subtitle={`${candidates.length} non-invalid buyer email(s)`}>
          <div style={{ position: 'relative', marginBottom: 10 }}>
            <Search size={15} style={{ position: 'absolute', left: 11, top: 10, color: '#94a3b8' }} />
            <input className="input" style={{ paddingLeft: 33 }} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search buyers, city, country…" />
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <button className="btn btn-soft btn-sm" onClick={() => setSelected(new Set(candidates.filter((c) => !c.emailed).map((l) => l.id)))}>
              Select Uncontacted ({candidates.filter((c) => !c.emailed).length})
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setSelected(new Set())}>Clear</button>
            <button type="button" className={`chip ${onlyB2B ? 'selected' : ''}`} onClick={() => setOnlyB2B(!onlyB2B)}>
              B2B Only
            </button>
          </div>
          <div style={{ maxHeight: 450, overflowY: 'auto', border: '1px solid var(--line)', borderRadius: 10 }}>
            {candidates.length ? candidates.map((l) => (
              <label key={l.id} style={{
                display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 12px',
                borderBottom: '1px solid #f1f5f9', cursor: 'pointer',
                background: selected.has(l.id) ? 'var(--primary-soft)' : 'transparent',
              }}>
                <input type="checkbox" className="checkbox" style={{ marginTop: 2 }} checked={selected.has(l.id)} onChange={() => toggle(l.id)} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="cell-main" style={{ fontSize: 12 }}>{l.company} {l.emailed && <Badge tone="blue">Already emailed</Badge>}</div>
                  <div className="cell-sub" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.email} · {l.city}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
                  <EmailBadge status={l.emailStatus} />
                  <ClassBadge value={l.classification} />
                </div>
              </label>
            )) : <Empty text="No eligible buyers found." />}
          </div>
        </Card>
      </div>

      {sendResult && (
        <Card title="Last Outreach Dispatch" subtitle={`Mode: ${sendResult.mode}`} style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <Badge tone="green">{sendResult.results.filter((r) => r.status === 'sent').length} sent</Badge>
            <Badge tone="amber">{sendResult.results.filter((r) => r.status === 'demo-sent').length} demo</Badge>
            <Badge tone="red">{sendResult.results.filter((r) => r.status === 'failed').length} failed</Badge>
            <Badge tone="gray">{sendResult.results.filter((r) => r.status === 'skipped').length} skipped</Badge>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Email</th><th>Status</th><th>Detail</th></tr></thead>
              <tbody>
                {sendResult.results.map((r, i) => (
                  <tr key={`${r.leadId}_${i}`}>
                    <td className="cell-email">{r.email || '—'}</td>
                    <td><Badge tone={r.status === 'sent' ? 'green' : r.status === 'demo-sent' ? 'amber' : r.status === 'failed' ? 'red' : 'gray'}>{r.status}</Badge></td>
                    <td className="hint">{r.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Card title="Email History & Duplicate Tracking" subtitle="Audit trail of every outreach attempt">
        {history.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Buyer</th><th>Email</th><th>Subject</th><th className="hide-sm">Attachment</th><th>Status</th><th className="hide-sm">Sent</th></tr></thead>
              <tbody>
                {history.slice(0, 25).map((h) => (
                  <tr key={h.id}>
                    <td><div className="cell-main">{h.company}</div><div className="cell-sub">{h.name}</div></td>
                    <td className="cell-email">{h.email}</td>
                    <td style={{ maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.subject}</td>
                    <td className="hide-sm">{h.attachment ? <><Paperclip size={12} style={{ verticalAlign: -2 }} /> {h.attachment}</> : '—'}</td>
                    <td><Badge tone={h.status === 'sent' ? 'green' : h.status === 'demo-sent' ? 'amber' : h.status === 'skipped' ? 'gray' : 'red'}>{h.status}</Badge></td>
                    <td className="hide-sm">{fmtDateTime(h.sentAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty icon={Mail} text="No outreach history yet. Select buyers and send your first email above." />}
      </Card>
    </>
  );
}
