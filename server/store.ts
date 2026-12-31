import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seedLeads } from './data/seed.js';
import type { Activity, EmailRecord, Lead, PresentationMeta, StoreKey } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DATA_DIR = process.env.VERCEL ? path.join(os.tmpdir(), 'gbed-data') : path.join(__dirname, 'data');

export type StoreMap = {
  leads: Lead[];
  emails: EmailRecord[];
  activity: Activity[];
  presentation: PresentationMeta[];
};

export interface DataStore {
  dataDir: string;
  files: Record<StoreKey, string>;
  read: <K extends StoreKey>(key: K) => StoreMap[K];
  write: <K extends StoreKey>(key: K, data: StoreMap[K]) => void;
  update: <K extends StoreKey, R>(key: K, mutator: (data: StoreMap[K]) => R) => Promise<R>;
  logActivity: (type: string, message: string, meta?: Record<string, unknown>) => Promise<unknown>;
}

export function normalizeEmail(email: string): string {
  return String(email || '').trim().toLowerCase();
}

export function normalizeWebsite(website: string): string {
  return String(website || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '');
}

export function isDuplicate(leads: Lead[], candidate: Partial<Lead>): boolean {
  const email = normalizeEmail(candidate.email || '');
  const website = normalizeWebsite(candidate.website || '');
  return leads.some((l) => {
    if (email && normalizeEmail(l.email) === email) return true;
    if (website && normalizeWebsite(l.website) === website) return true;
    return false;
  });
}

export function createStore(dataDir = DEFAULT_DATA_DIR, seedInitial = true): DataStore {
  const files: Record<StoreKey, string> = {
    leads: path.join(dataDir, 'leads.json'),
    emails: path.join(dataDir, 'emails.json'),
    activity: path.join(dataDir, 'activity.json'),
    presentation: path.join(dataDir, 'presentation.json'),
  };

  fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(files.leads)) {
    fs.writeFileSync(files.leads, JSON.stringify(seedInitial ? seedLeads : [], null, 2));
  }
  for (const key of ['emails', 'activity', 'presentation'] as StoreKey[]) {
    if (!fs.existsSync(files[key])) fs.writeFileSync(files[key], '[]');
  }

  let queue: Promise<unknown> = Promise.resolve();

  function read<K extends StoreKey>(key: K): StoreMap[K] {
    try {
      return JSON.parse(fs.readFileSync(files[key], 'utf8')) as StoreMap[K];
    } catch {
      return [] as StoreMap[K];
    }
  }

  function write<K extends StoreKey>(key: K, data: StoreMap[K]): void {
    const tmp = `${files[key]}.tmp.${process.pid}.${Date.now()}`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, files[key]);
  }

  function update<K extends StoreKey, R>(key: K, mutator: (data: StoreMap[K]) => R): Promise<R> {
    const job = queue.then(() => {
      const data = read(key);
      const result = mutator(data);
      write(key, data);
      return result;
    });
    queue = job.catch(() => undefined);
    return job as Promise<R>;
  }

  function logActivity(
    type: string,
    message: string,
    meta: Record<string, unknown> = {}
  ): Promise<unknown> {
    return update('activity', (activity) => {
      activity.unshift({
        id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        type,
        message,
        meta,
        createdAt: new Date().toISOString(),
      });
      if (activity.length > 200) activity.length = 200;
    });
  }

  return { dataDir, files, read, write, update, logActivity };
}
