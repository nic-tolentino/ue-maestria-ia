import {
  loadStudyStore,
  mergeStudyStores,
  parseStudyStore,
  saveStudyStore,
  type StudyProgressStore,
} from "@/lib/study-srs";

export const SYNC_CONFIG_KEY = "ue-sync-config-v1";
export const GRADES_STORAGE_KEY = "ue-ai-personal-grades-v1";
const GRADES_META_KEY = "ue-ai-personal-grades-meta-v1";

export interface SyncConfig {
  syncKey: string;
  syncStudy: boolean;
  syncGrades: boolean;
  lastSyncedAt: string | null;
}

export interface GradesBundle {
  values: Record<string, string>;
  updatedAt: Record<string, string>;
}

interface RemoteSyncPayload {
  version: 1;
  study?: unknown;
  grades?: GradesBundle;
}

const WORDS_A = [
  "sol",
  "nube",
  "rio",
  "faro",
  "ola",
  "brisa",
  "luna",
  "roble",
  "cima",
  "valle",
  "coral",
  "arena",
  "cielo",
  "monte",
  "viento",
  "trigo",
];

const WORDS_B = [
  "lince",
  "zorro",
  "halcon",
  "delfin",
  "panda",
  "tigre",
  "buho",
  "koala",
  "garza",
  "nutria",
  "puma",
  "cisne",
  "ciervo",
  "orca",
  "lobo",
  "gaviota",
];

const ALPHANUM = "abcdefghjkmnpqrstuvwxyz23456789";

function secureRandomInt(max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

export function generateFriendlySyncKey(): string {
  const w1 = WORDS_A[secureRandomInt(WORDS_A.length)];
  const w2 = WORDS_B[secureRandomInt(WORDS_B.length)];
  const num = String(1000 + secureRandomInt(9000));
  let tail = "";
  for (let i = 0; i < 4; i++) {
    tail += ALPHANUM[secureRandomInt(ALPHANUM.length)];
  }
  return `${w1}-${w2}-${num}-${tail}`;
}

export function normalizeClientSyncKey(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, "-");
}

export function isValidClientSyncKey(raw: string): boolean {
  const norm = normalizeClientSyncKey(raw);
  return norm.length >= 12 && norm.length <= 80 && /^[a-z0-9-]+$/.test(norm);
}

export function loadSyncConfig(): SyncConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SYNC_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SyncConfig>;
    if (!parsed || typeof parsed.syncKey !== "string" || !parsed.syncKey) {
      return null;
    }
    return {
      syncKey: parsed.syncKey,
      syncStudy: parsed.syncStudy !== false,
      syncGrades: parsed.syncGrades !== false,
      lastSyncedAt:
        typeof parsed.lastSyncedAt === "string" ? parsed.lastSyncedAt : null,
    };
  } catch {
    return null;
  }
}

export function saveSyncConfig(config: SyncConfig | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!config) {
      window.localStorage.removeItem(SYNC_CONFIG_KEY);
    } else {
      window.localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(config));
    }
  } catch {
    // ignore storage issues
  }
}

export function loadLocalGradesBundle(): GradesBundle {
  if (typeof window === "undefined") return { values: {}, updatedAt: {} };
  try {
    const rawValues = window.localStorage.getItem(GRADES_STORAGE_KEY);
    const rawMeta = window.localStorage.getItem(GRADES_META_KEY);
    const values =
      rawValues && typeof JSON.parse(rawValues) === "object"
        ? (JSON.parse(rawValues) as Record<string, string>)
        : {};
    const updatedAt =
      rawMeta && typeof JSON.parse(rawMeta) === "object"
        ? (JSON.parse(rawMeta) as Record<string, string>)
        : {};
    return { values, updatedAt };
  } catch {
    return { values: {}, updatedAt: {} };
  }
}

export function saveLocalGradesBundle(bundle: GradesBundle): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      GRADES_STORAGE_KEY,
      JSON.stringify(bundle.values),
    );
    window.localStorage.setItem(
      GRADES_META_KEY,
      JSON.stringify(bundle.updatedAt),
    );
  } catch {
    // ignore
  }
}

export function touchLocalGradeTimestamp(itemId: string): void {
  if (typeof window === "undefined") return;
  const bundle = loadLocalGradesBundle();
  bundle.updatedAt[itemId] = new Date().toISOString();
  try {
    window.localStorage.setItem(
      GRADES_META_KEY,
      JSON.stringify(bundle.updatedAt),
    );
  } catch {
    // ignore
  }
}

export function mergeGradesBundles(
  local: GradesBundle,
  remote: GradesBundle,
): GradesBundle {
  const allKeys = new Set([
    ...Object.keys(local.values),
    ...Object.keys(remote.values),
    ...Object.keys(local.updatedAt),
    ...Object.keys(remote.updatedAt),
  ]);

  const values: Record<string, string> = {};
  const updatedAt: Record<string, string> = {};

  for (const k of allKeys) {
    const lVal = local.values[k];
    const rVal = remote.values[k];
    const lTs = local.updatedAt[k] ? Date.parse(local.updatedAt[k]) : 0;
    const rTs = remote.updatedAt[k] ? Date.parse(remote.updatedAt[k]) : 0;

    let chosenVal: string | undefined;
    let chosenTs: string | undefined;

    if (rTs > lTs) {
      chosenVal = rVal;
      chosenTs = remote.updatedAt[k];
    } else if (lTs > rTs) {
      chosenVal = lVal;
      chosenTs = local.updatedAt[k];
    } else {
      // Equal or missing timestamps: prefer whichever side actually has a grade
      chosenVal = lVal !== undefined && lVal !== "" ? lVal : rVal;
      chosenTs = local.updatedAt[k] ?? remote.updatedAt[k];
    }

    if (chosenVal !== undefined && chosenVal !== "") {
      values[k] = chosenVal;
    }
    if (chosenTs) {
      updatedAt[k] = chosenTs;
    }
  }

  return { values, updatedAt };
}

export interface SyncResult {
  ok: boolean;
  error?: string;
  updatedAt?: string;
  mergedStudy?: StudyProgressStore;
  mergedGrades?: GradesBundle;
  remoteExisted?: boolean;
}

/**
 * Pulls remote anonymous blob, merges ONLY opted-in slices (study and/or grades)
 * conflict-free, writes merged data locally, and pushes updated blob back.
 */
export async function performDeviceSync(
  config: SyncConfig,
  studyOverride?: StudyProgressStore,
): Promise<SyncResult> {
  const syncKey = normalizeClientSyncKey(config.syncKey);
  if (!isValidClientSyncKey(syncKey)) {
    return {
      ok: false,
      error: "El código debe tener al menos 12 caracteres (letras, números o guiones).",
    };
  }
  if (!config.syncStudy && !config.syncGrades) {
    return {
      ok: false,
      error: "Selecciona al menos un tipo de datos para sincronizar (Estudio o Notas).",
    };
  }

  try {
    // 1. Pull remote state
    const getRes = await fetch("/api/sync", {
      method: "GET",
      headers: { "X-Sync-Key": syncKey },
      cache: "no-store",
    });

    if (!getRes.ok) {
      const errData = (await getRes.json().catch(() => ({}))) as {
        error?: string;
      };
      return {
        ok: false,
        error: errData.error ?? "No se pudo conectar con la sincronización.",
      };
    }

    const remoteData = (await getRes.json()) as {
      exists: boolean;
      payload: RemoteSyncPayload | null;
      updatedAt: string | null;
    };

    const nextPayload: RemoteSyncPayload = {
      version: 1,
    };

    let mergedStudy: StudyProgressStore | undefined;
    let mergedGrades: GradesBundle | undefined;

    // 2. Merge Study (only if opted in)
    if (config.syncStudy) {
      const localStudy = studyOverride ?? loadStudyStore();
      const remoteStudy = remoteData.payload?.study
        ? parseStudyStore(JSON.stringify(remoteData.payload.study))
        : null;

      mergedStudy = remoteStudy
        ? mergeStudyStores(localStudy, remoteStudy)
        : localStudy;

      saveStudyStore(mergedStudy);
      nextPayload.study = mergedStudy;
    }

    // 3. Merge Grades (only if opted in)
    if (config.syncGrades) {
      const localGrades = loadLocalGradesBundle();
      const remoteGrades = remoteData.payload?.grades;
      mergedGrades = remoteGrades
        ? mergeGradesBundles(localGrades, remoteGrades)
        : localGrades;

      saveLocalGradesBundle(mergedGrades);
      nextPayload.grades = mergedGrades;
    }

    // 4. Push merged state back (keepalive ensures phone tab lock/close finishes push)
    const putRes = await fetch("/api/sync", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Sync-Key": syncKey,
      },
      body: JSON.stringify({ payload: nextPayload }),
      keepalive: true,
    });

    if (!putRes.ok) {
      const errData = (await putRes.json().catch(() => ({}))) as {
        error?: string;
      };
      return {
        ok: false,
        error: errData.error ?? "Error al guardar la sincronización.",
      };
    }

    const putData = (await putRes.json()) as { ok: boolean; updatedAt: string };
    const updatedConfig: SyncConfig = {
      ...config,
      syncKey,
      lastSyncedAt: putData.updatedAt,
    };
    saveSyncConfig(updatedConfig);

    return {
      ok: true,
      updatedAt: putData.updatedAt,
      mergedStudy,
      mergedGrades,
      remoteExisted: remoteData.exists,
    };
  } catch {
    return {
      ok: false,
      error: "Sin conexión en este momento. Tus datos siguen guardados localmente.",
    };
  }
}

export async function deleteRemoteSyncProfile(
  syncKey: string,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/sync", {
      method: "DELETE",
      headers: { "X-Sync-Key": normalizeClientSyncKey(syncKey) },
    });
    if (!res.ok) {
      return { ok: false, error: "No se pudo borrar la copia en la nube." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Sin conexión para borrar la copia remota." };
  }
}
