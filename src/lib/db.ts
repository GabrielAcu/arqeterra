import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import type { Database, Property, SiteSettings } from '@/types/property';
import { SEED_DB } from './seed';

const DB_PATH = process.env.VERCEL
  ? path.join(os.tmpdir(), 'arqeterra-db.json')
  : path.join(process.cwd(), 'data', 'db.json');

const KV_URL =
  process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
const KV_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
const KV_KEY = 'arqeterra:db:v1';

async function kvGet(): Promise<Database | null> {
  if (!KV_URL || !KV_TOKEN) return null;
  const res = await fetch(`${KV_URL}/get/${encodeURIComponent(KV_KEY)}`, {
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { result?: string | null };
  if (!data?.result) return null;
  return JSON.parse(data.result) as Database;
}

async function kvSet(db: Database): Promise<void> {
  if (!KV_URL || !KV_TOKEN) return;
  await fetch(`${KV_URL}/set/${encodeURIComponent(KV_KEY)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(JSON.stringify(db)),
  });
}

async function ensureDbFile(): Promise<void> {
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(SEED_DB, null, 2), 'utf-8');
  }
}

export async function getDB(): Promise<Database> {
  if (KV_URL && KV_TOKEN) {
    const remote = await kvGet();
    if (remote && Array.isArray(remote.properties)) return remote;
    await kvSet(SEED_DB);
    return structuredClone(SEED_DB);
  }
  await ensureDbFile();
  const raw = await fs.readFile(DB_PATH, 'utf-8');
  return JSON.parse(raw) as Database;
}

export async function saveDB(db: Database): Promise<void> {
  if (KV_URL && KV_TOKEN) {
    await kvSet(db);
    return;
  }
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export async function getPublishedProperties(): Promise<Property[]> {
  const db = await getDB();
  return db.properties.filter((p) => p.published);
}

export async function getAllProperties(): Promise<Property[]> {
  const db = await getDB();
  return db.properties;
}

export async function getPropertyByIdOrSlug(idOrSlug: string): Promise<Property | null> {
  const db = await getDB();
  return (
    db.properties.find((p) => p.id === idOrSlug || p.slug === idOrSlug) ?? null
  );
}

export async function createProperty(
  payload: Omit<Property, 'id' | 'slug' | 'createdAt' | 'updatedAt'> & {
    id?: string;
    slug?: string;
  }
): Promise<Property> {
  const db = await getDB();
  const now = new Date().toISOString();
  const id = payload.id || `prop-${Date.now()}`;
  const baseSlug = slugify(
    payload.slug || `${payload.name} ${payload.locality || ''}`
  );
  const slug = db.properties.some((p) => p.slug === baseSlug)
    ? `${baseSlug}-${Date.now().toString().slice(-4)}`
    : baseSlug || id;

  const created: Property = {
    ...payload,
    id,
    slug,
    createdAt: now,
    updatedAt: now,
  };
  db.properties.unshift(created);
  await saveDB(db);
  return created;
}

export async function updateProperty(
  id: string,
  patch: Partial<Property>
): Promise<Property | null> {
  const db = await getDB();
  const idx = db.properties.findIndex((p) => p.id === id || p.slug === id);
  if (idx === -1) return null;

  const updated: Property = {
    ...db.properties[idx],
    ...patch,
    id: db.properties[idx].id,
    updatedAt: new Date().toISOString(),
  };
  db.properties[idx] = updated;
  await saveDB(db);
  return updated;
}

export async function deleteProperty(id: string): Promise<boolean> {
  const db = await getDB();
  const before = db.properties.length;
  db.properties = db.properties.filter((p) => p.id !== id && p.slug !== id);
  if (db.properties.length === before) return false;
  await saveDB(db);
  return true;
}

export async function removeDemoProperties(): Promise<number> {
  const db = await getDB();
  const before = db.properties.length;
  db.properties = db.properties.filter((p) => !p.id.startsWith('demo-'));
  const removed = before - db.properties.length;
  if (removed > 0) await saveDB(db);
  return removed;
}

export async function getSettings(): Promise<SiteSettings> {
  const db = await getDB();
  return db.settings;
}

export async function updateSettings(
  patch: Partial<SiteSettings>
): Promise<SiteSettings> {
  const db = await getDB();
  db.settings = { ...db.settings, ...patch };
  await saveDB(db);
  return db.settings;
}
