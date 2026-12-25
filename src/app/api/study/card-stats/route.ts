import { NextRequest, NextResponse } from "next/server";
import {
  getAllCardStats,
  isValidCardId,
  isValidGrade,
  recordCardGradeStat,
} from "@/lib/study-stats-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stats = await getAllCardStats();
    return NextResponse.json({ stats });
  } catch (err) {
    console.error("GET /api/study/card-stats error:", err);
    return NextResponse.json(
      { error: "No se pudieron cargar las estadísticas de preguntas." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { cardId?: unknown; grade?: unknown };
    if (!isValidCardId(body?.cardId) || !isValidGrade(body?.grade)) {
      return NextResponse.json(
        { error: "Parámetros inválidos (cardId o grade)." },
        { status: 400 },
      );
    }

    const stats = await recordCardGradeStat(body.cardId, body.grade);
    return NextResponse.json({ cardId: body.cardId, stats });
  } catch (err) {
    console.error("POST /api/study/card-stats error:", err);
    return NextResponse.json(
      { error: "No se pudo guardar la valoración anónima." },
      { status: 500 },
    );
  }
}
