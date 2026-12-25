import { promises as fs } from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { getStorageMode } from "@/lib/comments-store";

export interface CardDifficultyStats {
  wrong: number;
  hard: number;
  good: number;
  easy: number;
  total: number;
}

export type CardStatsMap = Record<string, CardDifficultyStats>;

const CARD_ID_REGEX = /^[a-z0-9][a-z0-9_-]{2,80}$/i;

export function isValidCardId(cardId: unknown): cardId is string {
  return typeof cardId === "string" && CARD_ID_REGEX.test(cardId);
}

export function isValidGrade(grade: unknown): grade is 1 | 2 | 3 | 4 {
  return grade === 1 || grade === 2 || grade === 3 || grade === 4;
}

function toStats(
  wrong: number,
  hard: number,
  good: number,
  easy: number,
): CardDifficultyStats {
  const w = Math.max(0, Number(wrong) || 0);
  const h = Math.max(0, Number(hard) || 0);
  const g = Math.max(0, Number(good) || 0);
  const e = Math.max(0, Number(easy) || 0);
  return { wrong: w, hard: h, good: g, easy: e, total: w + h + g + e };
}

function resolveStatsDatabaseUrl(): string | null {
  const dedicated = process.env.SYNC_DATABASE_URL?.trim();
  if (dedicated) return dedicated;
  if (getStorageMode() === "neon" && process.env.DATABASE_URL?.trim()) {
    return process.env.DATABASE_URL.trim();
  }
  return null;
}

// ============================================================================
// NEON POSTGRES DRIVER
// ============================================================================

let neonStatsSchemaReady = false;

async function ensureNeonStatsSchema(dbUrl: string) {
  if (neonStatsSchemaReady) return;
  const sql = neon(dbUrl);
  await sql`
    CREATE TABLE IF NOT EXISTS study_card_stats (
      card_id TEXT PRIMARY KEY,
      wrong_count INTEGER NOT NULL DEFAULT 0,
      hard_count INTEGER NOT NULL DEFAULT 0,
      good_count INTEGER NOT NULL DEFAULT 0,
      easy_count INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  neonStatsSchemaReady = true;
}

interface RawStatRow {
  card_id: string;
  wrong_count: number;
  hard_count: number;
  good_count: number;
  easy_count: number;
}

async function neonGetAllStats(dbUrl: string): Promise<CardStatsMap> {
  await ensureNeonStatsSchema(dbUrl);
  const sql = neon(dbUrl);
  const rows = (await sql`
    SELECT card_id, wrong_count, hard_count, good_count, easy_count
    FROM study_card_stats
  `) as RawStatRow[];

  const map: CardStatsMap = {};
  for (const r of rows) {
    map[r.card_id] = toStats(
      r.wrong_count,
      r.hard_count,
      r.good_count,
      r.easy_count,
    );
  }
  return map;
}

async function neonRecordStat(
  dbUrl: string,
  cardId: string,
  grade: 1 | 2 | 3 | 4,
): Promise<CardDifficultyStats> {
  await ensureNeonStatsSchema(dbUrl);
  const sql = neon(dbUrl);
  const w = grade === 1 ? 1 : 0;
  const h = grade === 2 ? 1 : 0;
  const g = grade === 3 ? 1 : 0;
  const e = grade === 4 ? 1 : 0;

  const rows = (await sql`
    INSERT INTO study_card_stats (
      card_id, wrong_count, hard_count, good_count, easy_count, updated_at
    )
    VALUES (${cardId}, ${w}, ${h}, ${g}, ${e}, NOW())
    ON CONFLICT (card_id)
    DO UPDATE SET
      wrong_count = study_card_stats.wrong_count + ${w},
      hard_count  = study_card_stats.hard_count  + ${h},
      good_count  = study_card_stats.good_count  + ${g},
      easy_count  = study_card_stats.easy_count  + ${e},
      updated_at  = NOW()
    RETURNING card_id, wrong_count, hard_count, good_count, easy_count
  `) as RawStatRow[];

  const r = rows[0];
  return toStats(r.wrong_count, r.hard_count, r.good_count, r.easy_count);
}

// ============================================================================
// LOCAL DEV MOCK FILE STORE (.data/study-card-stats.json)
// ============================================================================

const MOCK_DIR = path.join(process.cwd(), ".data");
const MOCK_FILE = path.join(MOCK_DIR, "study-card-stats.json");

async function readMockStats(): Promise<CardStatsMap> {
  try {
    const raw = await fs.readFile(MOCK_FILE, "utf8");
    const parsed = JSON.parse(raw) as CardStatsMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function writeMockStats(map: CardStatsMap): Promise<void> {
  await fs.mkdir(MOCK_DIR, { recursive: true });
  await fs.writeFile(MOCK_FILE, JSON.stringify(map, null, 2), "utf8");
}

async function mockRecordStat(
  cardId: string,
  grade: 1 | 2 | 3 | 4,
): Promise<CardDifficultyStats> {
  const map = await readMockStats();
  const prev = map[cardId] ?? { wrong: 0, hard: 0, good: 0, easy: 0, total: 0 };
  const next = toStats(
    prev.wrong + (grade === 1 ? 1 : 0),
    prev.hard + (grade === 2 ? 1 : 0),
    prev.good + (grade === 3 ? 1 : 0),
    prev.easy + (grade === 4 ? 1 : 0),
  );
  map[cardId] = next;
  await writeMockStats(map);
  return next;
}

// ============================================================================
// PUBLIC API
// ============================================================================

export async function getAllCardStats(): Promise<CardStatsMap> {
  const dbUrl = resolveStatsDatabaseUrl();
  return dbUrl ? neonGetAllStats(dbUrl) : readMockStats();
}

export async function recordCardGradeStat(
  cardId: string,
  grade: 1 | 2 | 3 | 4,
): Promise<CardDifficultyStats> {
  const dbUrl = resolveStatsDatabaseUrl();
  return dbUrl ? neonRecordStat(dbUrl, cardId, grade) : mockRecordStat(cardId, grade);
}
