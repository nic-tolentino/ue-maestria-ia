import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  deleteSyncProfile,
  getSyncProfile,
  isValidSyncKey,
  putSyncProfile,
  validateSyncPayload,
} from "@/lib/sync-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function extractKey(request: NextRequest): string | null {
  const key = request.headers.get("x-sync-key");
  if (!key || !isValidSyncKey(key)) return null;
  return key;
}

export async function GET(request: NextRequest) {
  const rate = checkRateLimit(request, "sync:get", 60, 5 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Demasiadas peticiones de sincronización. Inténtalo en un momento." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const syncKey = extractKey(request);
  if (!syncKey) {
    return NextResponse.json(
      { error: "Código de sincronización inválido (mínimo 12 caracteres alfanuméricos o guiones)." },
      { status: 400 },
    );
  }

  try {
    const rec = await getSyncProfile(syncKey);
    if (!rec) {
      return NextResponse.json(
        { exists: false, payload: null, updatedAt: null },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json(
      {
        exists: true,
        payload: rec.payload,
        updatedAt: rec.updatedAt,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[sync:GET]", err);
    return NextResponse.json(
      { error: "No se pudo consultar la sincronización en este momento." },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  const rate = checkRateLimit(request, "sync:put", 60, 5 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Demasiadas peticiones de sincronización. Inténtalo en un momento." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const syncKey = extractKey(request);
  if (!syncKey) {
    return NextResponse.json(
      { error: "Código de sincronización inválido." },
      { status: 400 },
    );
  }

  try {
    const body = (await request.json()) as { payload?: unknown };
    const clean = validateSyncPayload(body?.payload);
    if (!clean) {
      return NextResponse.json(
        { error: "Formato de datos de sincronización inválido o demasiado grande." },
        { status: 400 },
      );
    }

    const saved = await putSyncProfile(syncKey, clean);
    return NextResponse.json({
      ok: true,
      updatedAt: saved.updatedAt,
    });
  } catch (err) {
    console.error("[sync:PUT]", err);
    return NextResponse.json(
      { error: "No se pudo guardar la sincronización en este momento." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const rate = checkRateLimit(request, "sync:delete", 15, 5 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Demasiadas peticiones. Inténtalo en un momento." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const syncKey = extractKey(request);
  if (!syncKey) {
    return NextResponse.json(
      { error: "Código de sincronización inválido." },
      { status: 400 },
    );
  }

  try {
    const deleted = await deleteSyncProfile(syncKey);
    return NextResponse.json({ ok: true, deleted });
  } catch (err) {
    console.error("[sync:DELETE]", err);
    return NextResponse.json(
      { error: "No se pudo borrar la copia en la nube." },
      { status: 500 },
    );
  }
}
