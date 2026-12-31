import { useMemo, useState } from 'react';
import {
  Search, ShieldCheck, Sparkles, Send, Trash2, Download, Mail,
  X, Filter, ChevronLeft, ChevronRight, UserRound, PhoneCall,
} from 'lucide-react';
import { api } from '../api';
import {
  Card, PageHead, Empty, EmailBadge, ClassBadge, ExportMethodBadge, ColdCallBadge,
  Badge, ConfidenceBar, StatCard, fmtDate, downloadLeadsCsv,
} from '../components/ui';
import type { ColdCallStatus, Lead, SharedProps } from '../types';

const PAGE_SIZE = 10;

export default function Leads({ leads, notify, refresh, runBusy, goTo }: SharedProps) {
  const [q, setQ] = useState('');
  const [source, setSource] = useState('all');
  const [exportMethod, setExportMethod] = useState('all');
  const [country, setCountry] = useState('all');
  const [classification, setClassification] = useState('all');
  const [emailStatus, setEmailStatus] = useState('all');
  const [emailed, setEmailed] = useState('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [detail, setDetail] = useState<Lead | null>(null);
  const [editCallStatus, setEditCallStatus] = useState<ColdCallStatus>('not_called');
  const [editNotes, setEditNotes] = useState('');

  const sources = useMemo(() => [...new Set(leads.map((l) => l.source))].sort(), [leads]);
  const countries = useMemo(() => [...new Set(leads.map((l) => l.country).filter(Boolean))].sort(), [leads]);

  const filtered = useMemo(() => {
    const needle = q.toLowerCase();
    return leads.filter((l) => {
      if (
        needle &&
        ![l.name, l.company, l.email, l.phone, l.secondaryPhone, l.city, l.state, l.country, l.product]
          .join(' ')
          .toLowerCase()
          .includes(needle)
      ) return false;
      if (source !== 'all' && l.source !== source) return false;
      if (exportMethod !== 'all' && l.exportMethod !== exportMethod) return false;
      if (country !== 'all' && l.country !== country) return false;
      if (classification !== 'all' && l.classification !== classification) return false;
      if (emailStatus !== 'all' && l.emailStatus !== emailStatus) return false;
      if (emailed === 'true' && !l.emailed) return false;
      if (emailed === 'false' && l.emailed) return false;
      return true;
    });
  }, [leads, q, source, exportMethod, country, classification, emailStatus, emailed]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const selectedIds = [...selected];

  const openDetail = (l: Lead) => {
    setDetail(l);
    setEditCallStatus(l.coldCallStatus || 'not_called');
    setEditNotes(l.notes || '');
  };

  const saveDetail = async () => {
    if (!detail) return;
    try {
      const updated = await runBusy('Updating buyer record…', () =>
        api.patch<Lead>(`/leads/${detail.id}`, { coldCallStatus: editCallStatus, notes: editNotes })
      );
      setDetail(updated);
      notify('success', 'Buyer updated', `${updated.company} notes & cold-call status saved.`);
      await refresh();
    } catch (err) {
      notify('error', 'Update failed', (err as Error).message);
    }
  };

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    const ids = pageRows.map((l) => l.id);
    const allSelected = ids.every((id) => selected.has(id));
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (allSelected ? next.delete(id) : next.add(id)));
      return next;
    });
  };

  const runValidation = async () => {
    try {
      const res = await runBusy('Validating email addresses (DNS + MX lookup)…', () =>
        api.post<{ checked: number; valid: number; invalid: number; suspect: number }>(
          '/validation/run',
          selectedIds.length ? { ids: selectedIds } : {}
        )
      );
      notify('success', 'Validation complete', `${res.valid} valid · ${res.suspect} suspect · ${res.invalid} invalid.`);
      await refresh();
    } catch (err) {
      notify('error', 'Validation failed', (err as Error).message);
    }
  };

  const runClassification = async () => {
    try {
      const res = await runBusy('Classifying buyers…', () =>
        api.post<{ engine: string; classified: number; business: number; individual: number }>(
          '/classify/run',
          selectedIds.length ? { ids: selectedIds } : {}
        )
      );
      notify('success', 'Classification complete', `${res.engine} · ${res.business} business · ${res.individual} individual.`);
      await refresh();
    } catch (err) {
      notify('error', 'Classification failed', (err as Error).message);
    }
  };

  const removeInvalid = async () => {
    const invalidCount = leads.filter((l) => l.emailStatus === 'invalid').length;
    if (!invalidCount) return notify('info', 'Nothing to remove', 'No invalid emails found.');
    try {
      const res = await runBusy(`Removing ${invalidCount} invalid buyers…`, () =>
        api.delete<{ removed: number }>('/leads/invalid')
      );
      notify('success', 'Cleanup complete', `${res.removed} invalid buyer(s) removed.`);
      setSelected(new Set());
      await refresh();
    } catch (err) {
      notify('error', 'Cleanup failed', (err as Error).message);
    }
  };

  const removeOne = async (lead: Lead) => {
    try {
      await runBusy('Removing buyer…', () => api.delete(`/leads/${lead.id}`));
      setDetail(null);
      notify('success', 'Buyer removed', lead.company);
      await refresh();
    } catch (err) {
      notify('error', 'Could not remove buyer', (err as Error).message);
    }
  };

  return (
    <>
      <PageHead
        title="Buyers / Leads CRM"
        subtitle={`${leads.length} organized buyer records across API Export & Manual Export. Export to Excel/CSV or run bulk validation, AI classification & outreach.`}
      >
        <button className="btn btn-ghost" onClick={() => downloadLeadsCsv(filtered, 'export-buyers')}>
          <Download size={14} /> Export Excel CSV
        </button>
        <button className="btn btn-primary" onClick={() => goTo('discovery')}>Find more buyers</button>
      </PageHead>

      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        <StatCard label="Showing" value={filtered.length} icon={Filter} tone="teal" foot={`of ${leads.length} total buyers`} />
        <StatCard label="Selected" value={selected.size} icon={UserRound} tone="crimson" foot="Ready for bulk actions" />
        <StatCard label="Valid Emails" value={filtered.filter((l) => l.emailStatus === 'valid').length} icon={Mail} tone="green" foot="Deliverable contacts" />
        <StatCard label="Cold Called" value={filtered.filter((l) => l.coldCallStatus !== 'not_called').length} icon={PhoneCall} tone="blue" foot="Phone follow-up tracked" />
      </div>

      <Card title="Buyer Database" subtitle="Click any company row to view full details, secondary phone numbers, and update cold-calling notes">
        <div className="form-row filter-row" style={{ marginBottom: 12 }}>
          <div className="field field-search">
            <div style={{ position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: 11, top: 10, color: '#94a3b8' }} />
              <input
                className="input"
                style={{ paddingLeft: 33 }}
                value={q}
                onChange={(e) => { setQ(e.target.value); setCurrentPage(1); }}
                placeholder="Search buyer, company, email, phone, city…"
              />
            </div>
          </div>
          <div className="field">
            <select className="select" value={exportMethod} onChange={(e) => { setExportMethod(e.target.value); setCurrentPage(1); }}>
              <option value="all">API + Manual</option>
              <option value="api">API Export</option>
              <option value="manual">Manual Export</option>
            </select>
          </div>
          <div className="field">
            <select className="select" value={country} onChange={(e) => { setCountry(e.target.value); setCurrentPage(1); }}>
              <option value="all">All countries</option>
              {countries.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <select className="select" value={source} onChange={(e) => { setSource(e.target.value); setCurrentPage(1); }}>
              <option value="all">All sources</option>
              {sources.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="field">
            <select className="select" value={classification} onChange={(e) => { setClassification(e.target.value); setCurrentPage(1); }}>
              <option value="all">All types</option>
              <option value="business">Business (B2B)</option>
              <option value="individual">Individual</option>
              <option value="unclassified">Unclassified</option>
            </select>
          </div>
          <div className="field">
            <select className="select" value={emailStatus} onChange={(e) => { setEmailStatus(e.target.value); setCurrentPage(1); }}>
              <option value="all">All emails</option>
              <option value="valid">Valid</option>
              <option value="suspect">Suspect</option>
              <option value="invalid">Invalid</option>
              <option value="unchecked">Unchecked</option>
            </select>
          </div>
          <div className="field">
            <select className="select" value={emailed} onChange={(e) => { setEmailed(e.target.value); setCurrentPage(1); }}>
              <option value="all">All outreach</option>
              <option value="false">Not emailed</option>
              <option value="true">Emailed</option>
            </select>
          </div>
        </div>

        <div className="form-row" style={{ marginBottom: 14, padding: '10px 12px', background: '#f8fafc', borderRadius: 10 }}>
          <span style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600, marginRight: 4 }}>Bulk actions:</span>
          <button className="btn btn-ghost btn-sm" onClick={runValidation}><ShieldCheck size={13} /> Validate emails</button>
          <button className="btn btn-ghost btn-sm" onClick={runClassification}><Sparkles size={13} /> AI classify</button>
          <button className="btn btn-ghost btn-sm" onClick={() => {
            const ids = selectedIds.length ? selectedIds : filtered.filter((l) => l.emailStatus === 'valid' && !l.emailed).map((l) => l.id);
            if (!ids.length) return notify('info', 'No recipients', 'Select buyers or validate emails first.');
            goTo('outreach', { leadIds: ids });
          }}><Send size={13} /> Send email</button>
          <button className="btn btn-danger btn-sm" onClick={removeInvalid}><Trash2 size={13} /> Remove invalid</button>
          {selected.size > 0 && <button className="btn btn-ghost btn-sm" onClick={() => setSelected(new Set())}>Clear ({selected.size})</button>}
        </div>

        {pageRows.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th className="hide-sm" style={{ width: 34 }}>
                    <input type="checkbox" className="checkbox" checked={pageRows.length > 0 && pageRows.every((l) => selected.has(l.id))} onChange={toggleAll} />
                  </th>
                  <th>Buyer</th>
                  <th>Contact</th>
                  <th className="hide-sm">Location</th>
                  <th className="hide-sm">Mode / Source</th>
                  <th className="hide-sm">Type</th>
                  <th>Email Health</th>
                  <th>Outreach</th>
                  <th style={{ width: 50 }} />
                </tr>
              </thead>
              <tbody>
                {pageRows.map((l) => (
                  <tr key={l.id} className={selected.has(l.id) ? 'selected-row' : ''}>
                    <td className="hide-sm"><input type="checkbox" className="checkbox" checked={selected.has(l.id)} onChange={() => toggle(l.id)} /></td>
                    <td onClick={() => openDetail(l)} style={{ cursor: 'pointer' }}>
                      <div className="cell-main">{l.company}</div>
                      <div className="cell-sub">{l.name} · {l.product}</div>
                    </td>
                    <td>
                      <div className="cell-email">{l.email || '—'}</div>
                      <div className="cell-sub">{l.phone || 'No phone'}{l.secondaryPhone ? ` / ${l.secondaryPhone}` : ''}</div>
                    </td>
                    <td className="hide-sm">
                      <div>{l.city || '—'}{l.state ? `, ${l.state}` : ''}</div>
                      <div className="cell-sub">{l.country}</div>
                    </td>
                    <td className="hide-sm">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
                        <ExportMethodBadge method={l.exportMethod} />
                        <span className="cell-sub">{l.source}</span>
                      </div>
                    </td>
                    <td className="hide-sm"><ClassBadge value={l.classification} /></td>
                    <td><EmailBadge status={l.emailStatus} /></td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
                        {l.emailed ? <Badge tone="blue" dot>Emailed</Badge> : <Badge tone="gray">Pending email</Badge>}
                        <ColdCallBadge status={l.coldCallStatus} />
                      </div>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button className="icon-btn" title="Send email" onClick={() => goTo('outreach', { leadIds: [l.id] })}><Send size={14} /></button>
                        <button className="icon-btn danger" title="Delete" onClick={() => removeOne(l)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty icon={Search} title="No buyers match your filters" text="Try clearing filters or running API/Manual discovery." />}

        <div className="pagination">
          <span>Showing {filtered.length ? (safePage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length}</span>
          <div className="page-btns">
            <button className="btn btn-ghost btn-sm" disabled={safePage <= 1} onClick={() => setCurrentPage((p) => p - 1)}><ChevronLeft size={14} /></button>
            <span style={{ padding: '6px 10px', fontSize: 12 }}>Page {safePage} / {totalPages}</span>
            <button className="btn btn-ghost btn-sm" disabled={safePage >= totalPages} onClick={() => setCurrentPage((p) => p + 1)}><ChevronRight size={14} /></button>
          </div>
        </div>
      </Card>

      {detail && (
        <div className="modal-backdrop" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>{detail.company}</h3>
              <button className="icon-btn" onClick={() => setDetail(null)}><X size={16} /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                <ExportMethodBadge method={detail.exportMethod} />
                <ClassBadge value={detail.classification} />
                <EmailBadge status={detail.emailStatus} />
                {detail.emailed && <Badge tone="blue" dot>Emailed</Badge>}
              </div>
              <dl className="kv">
                <dt>Contact</dt><dd>{detail.name}</dd>
                <dt>Email</dt><dd>{detail.email || '—'}</dd>
                <dt>Primary Phone</dt><dd>{detail.phone || '—'}</dd>
                <dt>Secondary Phone</dt><dd>{detail.secondaryPhone || '—'}</dd>
                <dt>Website</dt><dd>{detail.website || '—'}</dd>
                <dt>Location</dt><dd>{detail.city}, {detail.state}, {detail.country}</dd>
                <dt>Source</dt><dd>{detail.source}</dd>
                <dt>Product</dt><dd>{detail.product}</dd>
                <dt>Added</dt><dd>{fmtDate(detail.dateAdded)}</dd>
              </dl>

              {detail.classificationReason && (
                <>
                  <div className="divider" />
                  <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>AI Classification Confidence</div>
                  <ConfidenceBar value={detail.classificationConfidence} />
                  <p className="hint" style={{ marginTop: 6 }}>{detail.classificationReason}</p>
                </>
              )}

              <div className="divider" />
              <div className="form-grid">
                <div className="field">
                  <label className="label">Cold Call Status</label>
                  <select className="select" value={editCallStatus} onChange={(e) => setEditCallStatus(e.target.value as ColdCallStatus)}>
                    <option value="not_called">Not called</option>
                    <option value="called">Called</option>
                    <option value="interested">Interested</option>
                    <option value="no_answer">No answer</option>
                  </select>
                </div>
                <div className="field">
                  <label className="label">Notes</label>
                  <input className="input" value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Call outcome or follow-up note" />
                </div>
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn btn-danger" onClick={() => removeOne(detail)}><Trash2 size={14} /> Remove</button>
              <button className="btn btn-ghost" onClick={saveDetail}>Save Notes</button>
              <button className="btn btn-primary" onClick={() => { const id = detail.id; setDetail(null); goTo('outreach', { leadIds: [id] }); }}>
                <Send size={14} /> Send Email
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
