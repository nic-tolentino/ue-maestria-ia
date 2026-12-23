import { NextRequest, NextResponse } from "next/server";
import { notifyStudyFeedback } from "@/lib/notifications";
import { checkRateLimit } from "@/lib/rate-limit";

const VALID_REASONS = new Set([
  "Respuesta incorrecta o ambigua",
  "Errata o traducción",
  "Falta contexto o error en el resumen",
  "Otro problema",
]);

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(request, "study:feedback", 10, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Has enviado varios avisos seguidos. Espera unos minutos." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  try {
    const body = (await request.json()) as {
      topicId?: string;
      topicTitle?: string;
      sectionLabel?: string;
      cardId?: string;
      cardPrompt?: string;
      reason?: string;
      details?: string;
      reporter?: string;
    };

    const topicId = (body.topicId ?? "").trim().slice(0, 64);
    const topicTitle = (body.topicTitle ?? "").trim().slice(0, 160);
    const reason = (body.reason ?? "").trim();
    const details = (body.details ?? "").trim().slice(0, 800);

    if (!topicId || !VALID_REASONS.has(reason)) {
      return NextResponse.json(
        { error: "Selecciona un motivo válido para el aviso." },
        { status: 400 },
      );
    }

    if (details.length < 4) {
      return NextResponse.json(
        { error: "Añade una breve explicación (mínimo 4 caracteres)." },
        { status: 400 },
      );
    }

    await notifyStudyFeedback({
      topicId,
      topicTitle: topicTitle || topicId,
      sectionLabel: body.sectionLabel?.trim().slice(0, 160) || undefined,
      cardId: body.cardId?.trim().slice(0, 64) || undefined,
      cardPrompt: body.cardPrompt?.trim().slice(0, 200) || undefined,
      reason,
      details,
      reporter: body.reporter?.trim().slice(0, 60) || undefined,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[study:feedback]", err);
    return NextResponse.json(
      { error: "No se pudo enviar el aviso en este momento." },
      { status: 500 },
    );
  }
}
