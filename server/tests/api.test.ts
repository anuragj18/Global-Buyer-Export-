import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Server } from 'node:http';
import { createApp } from '../index.js';

describe('Global Buyer Export Dashboard API', () => {
  let tmpDir: string;
  let server: Server;
  let baseUrl: string;

  before(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gbed-test-'));
    const app = createApp({
      dataDir: path.join(tmpDir, 'data'),
      uploadDir: path.join(tmpDir, 'uploads'),
      seedInitial: true,
      skipDnsValidation: true,
      offlineFallbackDiscovery: true,
    });
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('reports health, config, and accurate initial stats', async () => {
    const health = await fetch(`${baseUrl}/api/health`).then((r) => r.json());
    assert.equal(health.ok, true);

    const stats = await fetch(`${baseUrl}/api/stats`).then((r) => r.json());
    const leads = await fetch(`${baseUrl}/api/leads`).then((r) => r.json());
    assert.equal(stats.totalLeads, leads.length);
    assert.equal(stats.apiExportLeads + stats.manualExportLeads, leads.length);
    assert.equal(
      stats.contactedBuyers,
      leads.filter((l: { emailed: boolean }) => l.emailed).length
    );
  });

  it('adds a manual buyer and blocks duplicate email or website', async () => {
    const res1 = await fetch(`${baseUrl}/api/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Elena Rostova',
        company: 'Aura Sound Showroom',
        email: 'elena@aurasoundshowroom.com',
        phone: '+1 713-555-9901',
        secondaryPhone: '+1 713-555-9902',
        website: 'https://www.aurasoundshowroom.com/contact',
        source: 'Google Maps',
        exportMethod: 'manual',
        product: 'Singing Bowls',
        city: 'Houston',
        state: 'TX',
        country: 'United States',
      }),
    });
    assert.equal(res1.status, 201);
    const created = await res1.json();
    assert.equal(created.exportMethod, 'manual');
    assert.equal(created.secondaryPhone, '+1 713-555-9902');

    // Duplicate email rejected
    const dupEmail = await fetch(`${baseUrl}/api/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Other Person',
        company: 'Different Co',
        email: 'ELENA@aurasoundshowroom.com',
      }),
    });
    assert.equal(dupEmail.status, 409);

    // Duplicate website rejected
    const dupSite = await fetch(`${baseUrl}/api/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Other Person',
        company: 'Different Co',
        email: 'unique@otherdomain.com',
        website: 'aurasoundshowroom.com',
      }),
    });
    assert.equal(dupSite.status, 409);
  });

  it('runs API discovery, validation, AI classification, and anti-spam outreach', async () => {
    const disc = await fetch(`${baseUrl}/api/discovery/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product: 'Singing Bowls',
        location: 'Austin, TX, United States',
        sources: ['Google Search', 'ImportYeti'],
        limit: 4,
      }),
    }).then((r) => r.json());
    assert.equal(disc.added, 4);
    assert.equal(disc.leads[0].exportMethod, 'api');

    const ids = disc.leads.map((l: { id: string }) => l.id);
    const val = await fetch(`${baseUrl}/api/validation/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    }).then((r) => r.json());
    assert.equal(val.checked, 4);
    assert.equal(val.valid, 4);

    const cls = await fetch(`${baseUrl}/api/classify/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    }).then((r) => r.json());
    assert.equal(cls.classified, 4);
    assert.equal(cls.business, 4);

    const send1 = await fetch(`${baseUrl}/api/outreach/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ids: [ids[0]],
        subject: 'Export offer for {{company}}',
        body: 'Hello {{name}}, we supply {{product}} to {{city}}.',
        includeAttachment: false,
      }),
    }).then((r) => r.json());
    assert.equal(send1.mode, 'demo');
    assert.equal(send1.results[0].status, 'demo-sent');

    // Second send to same buyer prevented by duplicate outreach protection
    const send2 = await fetch(`${baseUrl}/api/outreach/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ids: [ids[0]],
        subject: 'Followup',
        body: 'Hello again',
        includeAttachment: false,
      }),
    }).then((r) => r.json());
    assert.equal(send2.results[0].status, 'skipped');
  });

  it('imports CSV and cleans up invalid leads', async () => {
    const csv = [
      'name,company,email,phone,website,source,product,city,state,country',
      'Ravi Kumar,Apex Decor Import,ravi@apexdecorimport.com,+1 404-555-0100,apexdecorimport.com,LinkedIn,Home Decor,Atlanta,GA,United States',
      'Bad Lead,Broken Domain,bad@mailinator.com,+1 404-555-0101,brokendomain.com,Google Search,Home Decor,Atlanta,GA,United States',
    ].join('\n');

    const form = new FormData();
    form.append('file', new Blob([csv], { type: 'text/csv' }), 'buyers.csv');
    const up = await fetch(`${baseUrl}/api/leads/upload`, {
      method: 'POST',
      body: form,
    }).then((r) => r.json());
    assert.equal(up.added, 2);

    // Run validation on all unchecked
    await fetch(`${baseUrl}/api/validation/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    const cleanup = await fetch(`${baseUrl}/api/leads/invalid`, {
      method: 'DELETE',
    }).then((r) => r.json());
    assert.ok(cleanup.removed >= 2);
  });
});
