export const SITE_SESSION_COOKIE = "ue_ai_site_session";
export const SITE_SESSION_TTL_MS = 365 * 24 * 60 * 60 * 1000; // 12 months

const encoder = new TextEncoder();

export interface SitePasswordConfig {
  configured: boolean;
  password: string;
  isDevFallback: boolean;
}

/**
 * Resolves the active student portal password.
 *
 * - In production: requires `SITE_PASSWORD` env var to be set.
 * - In local `development` (`next dev`): if `SITE_PASSWORD` is unset, falls back
 *   to `"dev"` so local development works without extra setup.
 */
export function getSitePasswordConfig(): SitePasswordConfig {
  const configured = process.env.SITE_PASSWORD?.trim();
  if (configured) {
    return { configured: true, password: configured, isDevFallback: false };
  }
  if (process.env.NODE_ENV === "development") {
    return { configured: true, password: "dev", isDevFallback: true };
  }
  return { configured: false, password: "", isDevFallback: false };
}

function constantTimeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function constantTimeEqualStrings(a: string, b: string): boolean {
  return constantTimeEqualBytes(encoder.encode(a), encoder.encode(b));
}

export function verifySitePassword(candidate: string | null | undefined): {
  configured: boolean;
  valid: boolean;
  isDevFallback: boolean;
} {
  const config = getSitePasswordConfig();
  if (!config.configured) {
    return { configured: false, valid: false, isDevFallback: false };
  }
  const input = candidate?.trim() ?? "";
  if (!input) {
    return {
      configured: true,
      valid: false,
      isDevFallback: config.isDevFallback,
    };
  }
  return {
    configured: true,
    valid: constantTimeEqualStrings(config.password, input),
    isDevFallback: config.isDevFallback,
  };
}

async function getSigningKey(): Promise<CryptoKey | null> {
  const config = getSitePasswordConfig();
  const customSecret = process.env.SITE_AUTH_SECRET?.trim();
  const seed = customSecret
    ? `ue-maestria-ia:auth:${customSecret}`
    : config.configured
      ? `ue-maestria-ia:pw:${config.password}`
      : "";

  if (!seed) return null;

  const keyMaterial = await globalThis.crypto.subtle.digest(
    "SHA-256",
    encoder.encode(seed),
  );
  return globalThis.crypto.subtle.importKey(
    "raw",
    keyMaterial,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function signValue(payload: string): Promise<string | null> {
  const key = await getSigningKey();
  if (!key) return null;
  const sig = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payload),
  );
  return toHex(sig);
}

export async function createSiteSessionToken(
  nowMs: number = Date.now(),
): Promise<string | null> {
  const expiresAt = nowMs + SITE_SESSION_TTL_MS;
  const sig = await signValue(`v1:${expiresAt}`);
  if (!sig) return null;
  return `${expiresAt}.${sig}`;
}

export async function verifySiteSessionToken(
  token: string | null | undefined,
  nowMs: number = Date.now(),
): Promise<boolean> {
  if (!token) return false;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return false;

  const expiresRaw = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!/^\d+$/.test(expiresRaw) || !/^[0-9a-f]{64}$/i.test(providedSig)) {
    return false;
  }

  const expiresAt = Number(expiresRaw);
  if (!Number.isFinite(expiresAt) || expiresAt <= nowMs) {
    return false;
  }

  const expectedSig = await signValue(`v1:${expiresAt}`);
  if (!expectedSig) return false;

  return constantTimeEqualStrings(expectedSig, providedSig.toLowerCase());
}

/**
 * Deterministic token for `.ics` calendar feed subscriptions so calendar apps
 * (Apple/Google/Outlook) can refresh without browser cookies, while still
 * revoking access if `SITE_PASSWORD` changes.
 */
export async function createIcsFeedToken(): Promise<string | null> {
  const sig = await signValue("ics-feed:v1");
  return sig ? sig.slice(0, 32) : null;
}

export async function verifyIcsFeedToken(
  candidate: string | null | undefined,
): Promise<boolean> {
  if (!candidate || !/^[0-9a-f]{32}$/i.test(candidate)) return false;
  const expected = await createIcsFeedToken();
  if (!expected) return false;
  return constantTimeEqualStrings(expected, candidate.toLowerCase());
}

/**
 * Ensures redirect targets stay local to this origin (prevents open redirects).
 */
export function sanitizeNextPath(raw: string | null | undefined): string {
  if (!raw || typeof raw !== "string") return "/";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/";
  if (trimmed === "/login" || trimmed.startsWith("/login?")) return "/";
  return trimmed;
}
