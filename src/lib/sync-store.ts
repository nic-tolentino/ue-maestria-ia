import crypto from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { getStorageMode } from "@/lib/comments-store";

export interface SyncPayload {
  version: 1;
  study?: unknown;
  grades?: {
    values: Record<string, string>;
    updatedAt: Record<string, string>;
  };
}

export interface SyncRecord {
  payload: SyncPayload;
  updatedAt: string;
}

const MAX_PAYLOAD_BYTES = 256 * 1024; // 256 KB generous cap

export function normalizeSyncKey(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, "-");
}

export function isValidSyncKey(raw: string): boolean {
  const norm = normalizeSyncKey(raw);
  return norm.length >= 12 && norm.length <= 80 && /^[a-z0-9-]+$/.test(norm);
}

export function hashSyncKey(raw: string): string {
  const norm = normalizeSyncKey(raw);
  return crypto.createHash("sha256").update(norm).digest("hex");
}

export function validateSyncPayload(input: unknown): SyncPayload | null {
  if (!input || typeof input !== "object") return null;
  const obj = input as Partial<SyncPayload>;
  if (obj.version !== 1) return null;

  const serialized = JSON.stringify(obj);
  if (Buffer.byteLength(serialized, "utf8") > MAX_PAYLOAD_BYTES) {
    return null;
  }

  const clean: SyncPayload = { version: 1 };
  if (obj.study !== undefined) {
    clean.study = obj.study;
  }
  if (obj.grades && typeof obj.grades === "object") {
    const values: Record<string, string> = {};
    const updatedAt: Record<string, string> = {};
    if (obj.grades.values && typeof obj.grades.values === "object") {
      for (const [k, v] of Object.entries(obj.grades.values)) {
        if (typeof v === "string" && v.length <= 16) values[k] = v;
      }
    }
    if (obj.grades.updatedAt && typeof obj.grades.updatedAt === "object") {
      for (const [k, v] of Object.entries(obj.grades.updatedAt)) {
        if (typeof v === "string" && v.length <= 40) updatedAt[k] = v;
      }
    }
    clean.grades = { values, updatedAt };
  }
  return clean;
}

// ============================================================================
// NEON POSTGRES DRIVER
// ============================================================================

let neonSchemaReady = false;

function resolveSyncDatabaseUrl(): string | null {
  const dedicated = process.env.SYNC_DATABASE_URL?.trim();
  if (dedicated) return dedicated;
  if (getStorageMode() === "neon" && process.env.DATABASE_URL?.trim()) {
    return process.env.DATABASE_URL.trim();
  }
  return null;
}

async function ensureNeonSyncSchema(dbUrl: string) {
  if (neonSchemaReady) return;
  const sql = neon(dbUrl);
  await sql`
    CREATE TABLE IF NOT EXISTS study_sync_profiles (
      key_hash TEXT PRIMARY KEY,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  neonSchemaReady = true;
}

async function neonGetSync(
  dbUrl: string,
  keyHash: string,
): Promise<SyncRecord | null> {
  await ensureNeonSyncSchema(dbUrl);
  const sql = neon(dbUrl);
  const rows = (await sql`
    SELECT payload, updated_at
    FROM study_sync_profiles
    WHERE key_hash = ${keyHash}
    LIMIT 1
  `) as Array<{ payload: SyncPayload; updated_at: string | Date }>;

  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    payload: row.payload,
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  };
}

async function neonPutSync(
  dbUrl: string,
  keyHash: string,
  payload: SyncPayload,
): Promise<SyncRecord> {
  await ensureNeonSyncSchema(dbUrl);
  const sql = neon(dbUrl);
  const nowIso = new Date().toISOString();
  const jsonStr = JSON.stringify(payload);
  await sql`
    INSERT INTO study_sync_profiles (key_hash, payload, updated_at)
    VALUES (${keyHash}, ${jsonStr}::jsonb, ${nowIso}::timestamptz)
    ON CONFLICT (key_hash)
    DO UPDATE SET payload = EXCLUDED.payload, updated_at = EXCLUDED.updated_at
  `;
  return { payload, updatedAt: nowIso };
}

async function neonDeleteSync(
  dbUrl: string,
  keyHash: string,
): Promise<boolean> {
  await ensureNeonSyncSchema(dbUrl);
  const sql = neon(dbUrl);
  const rows = (await sql`
    DELETE FROM study_sync_profiles
    WHERE key_hash = ${keyHash}
    RETURNING key_hash
  `) as Array<{ key_hash: string }>;
  return rows.length > 0;
}

// ============================================================================
// LOCAL DEV MOCK FILE STORE (.data/sync-profiles.json)
// ============================================================================

const MOCK_DIR = path.join(process.cwd(), ".data");
const MOCK_FILE = path.join(MOCK_DIR, "sync-profiles.json");

async function readMockMap(): Promise<Record<string, SyncRecord>> {
  try {
    const raw = await fs.readFile(MOCK_FILE, "utf8");
    const parsed = JSON.parse(raw) as Record<string, SyncRecord>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function writeMockMap(map: Record<string, SyncRecord>): Promise<void> {
  await fs.mkdir(MOCK_DIR, { recursive: true });
  await fs.writeFile(MOCK_FILE, JSON.stringify(map, null, 2), "utf8");
}

async function mockGetSync(keyHash: string): Promise<SyncRecord | null> {
  const map = await readMockMap();
  return map[keyHash] ?? null;
}

async function mockPutSync(
  keyHash: string,
  payload: SyncPayload,
): Promise<SyncRecord> {
  const map = await readMockMap();
  const rec: SyncRecord = {
    payload,
    updatedAt: new Date().toISOString(),
  };
  map[keyHash] = rec;
  await writeMockMap(map);
  return rec;
}

async function mockDeleteSync(keyHash: string): Promise<boolean> {
  const map = await readMockMap();
  if (!(keyHash in map)) return false;
  delete map[keyHash];
  await writeMockMap(map);
  return true;
}

// ============================================================================
// PUBLIC API
// ============================================================================

export async function getSyncProfile(rawKey: string): Promise<SyncRecord | null> {
  const keyHash = hashSyncKey(rawKey);
  const dbUrl = resolveSyncDatabaseUrl();
  return dbUrl ? neonGetSync(dbUrl, keyHash) : mockGetSync(keyHash);
}

export async function putSyncProfile(
  rawKey: string,
  payload: SyncPayload,
): Promise<SyncRecord> {
  const keyHash = hashSyncKey(rawKey);
  const dbUrl = resolveSyncDatabaseUrl();
  return dbUrl ? neonPutSync(dbUrl, keyHash, payload) : mockPutSync(keyHash, payload);
}

export async function deleteSyncProfile(rawKey: string): Promise<boolean> {
  const keyHash = hashSyncKey(rawKey);
  const dbUrl = resolveSyncDatabaseUrl();
  return dbUrl ? neonDeleteSync(dbUrl, keyHash) : mockDeleteSync(keyHash);
}
