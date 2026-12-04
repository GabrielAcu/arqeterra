import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { neon } from '@neondatabase/serverless';
import type { Database, Property, SiteSettings } from '@/types/property';
import { SEED_DB } from './seed';

const DB_PATH = process.env.VERCEL
  ? path.join(os.tmpdir(), 'arqeterra-db.json')
  : path.join(process.cwd(), 'data', 'db.json');

const STORE_KEY = 'arqeterra_db_v1';
let neonReady = false;

function getNeonUrl(): string {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
}

async function getNeonClient() {
  const url = getNeonUrl();
  if (!url) return null;
  const sql = neon(url);
  if (!neonReady) {
    await sql`
      CREATE TABLE IF NOT EXISTS arqeterra_store (
        key TEXT PRIMARY KEY,
        value JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    neonReady = true;
  }
  return sql;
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
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`
      SELECT value FROM arqeterra_store WHERE key = ${STORE_KEY} LIMIT 1
    `;
    if (rows.length > 0 && rows[0]?.value) {
      const val = rows[0].value as Database | string;
      return typeof val === 'string' ? (JSON.parse(val) as Database) : val;
    }
    const seedJson = JSON.stringify(SEED_DB);
    await sql`
      INSERT INTO arqeterra_store (key, value)
      VALUES (${STORE_KEY}, ${seedJson}::jsonb)
      ON CONFLICT (key) DO NOTHING
    `;
    return structuredClone(SEED_DB);
  }

  await ensureDbFile();
  const raw = await fs.readFile(DB_PATH, 'utf-8');
  return JSON.parse(raw) as Database;
}

export async function saveDB(db: Database): Promise<void> {
  const sql = await getNeonClient();
  if (sql) {
    const json = JSON.stringify(db);
    await sql`
      INSERT INTO arqeterra_store (key, value, updated_at)
      VALUES (${STORE_KEY}, ${json}::jsonb, NOW())
      ON CONFLICT (key)
      DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    `;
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

export async function getPropertyByIdOrSlug(
  idOrSlug: string
): Promise<Property | null> {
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
  return {
    ...db.settings,
    whatsapp: db.settings.whatsapp || '5491128745163',
  };
}

export async function updateSettings(
  patch: Partial<SiteSettings>
): Promise<SiteSettings> {
  const db = await getDB();
  db.settings = { ...db.settings, ...patch };
  await saveDB(db);
  return db.settings;
}
