"use client";

import {
  BookOpen,
  Brain,
  ExternalLink,
  FileText,
  HelpCircle,
  Layers,
  Lock,
  Shuffle,
  Sparkles,
  Unlock,
  Users,
} from "lucide-react";
import { MODULE_COLORS, MODULES } from "@/data/modules";
import {
  getCardsMetrics,
  getCourseExamInfo,
  getPackMetrics,
  getTopicMetrics,
  getUnitRapidRevisionCount,
  getUnlockedPacksMetrics,
  isPackUnlocked,
  type CachedConceptRun,
  type MasteryStatus,
  type StudyProgressStore,
} from "@/lib/study-srs";
import type {
  StudyQuestionPack,
  StudyTopic,
  StudyUnitOutline,
} from "@/types/study";

interface StudyUnitViewProps {
  courseId: string;
  unit: StudyUnitOutline;
  topics: StudyTopic[];
  packs: StudyQuestionPack[];
  store: StudyProgressStore;
  cachedUnitRevision?: CachedConceptRun | null;
  onStartUnitRapidRevision?: () => void;
  onOpenCachedUnitSummary?: (cached: CachedConceptRun) => void;
  onOpenTopic: (topic: StudyTopic, mode?: "summary" | "practice") => void;
  onTogglePack: (packId: string, unlocked: boolean) => void;
  onPracticePack: (pack: StudyQuestionPack) => void;
  onOpenFsrsInfo: () => void;
}

function pillClass(status: MasteryStatus): string {
  switch (status) {
    case "Sólido":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "En progreso":
      return "border-sky-200 bg-sky-50 text-sky-800";
    case "Inicial":
      return "border-amber-200 bg-amber-50 text-amber-900";
    default:
      return "border-slate-200 bg-slate-50 text-slate-500";
  }
}

function packKindMeta(kind: StudyQuestionPack["kind"]): {
  label: string;
  cls: string;
} {
  switch (kind) {
    case "companion":
      return {
        label: "Banco compañero",
        cls: "bg-amber-100 text-amber-900",
      };
    case "discrimination":
      return {
        label: "Discriminación (X vs. Y)",
        cls: "bg-violet-100 text-violet-900",
      };
    default:
      return {
        label: "Profundización",
        cls: "bg-indigo-100 text-indigo-900",
      };
  }
}

export function StudyUnitView({
  courseId,
  unit,
  topics,
  packs,
  store,
  cachedUnitRevision,
  onStartUnitRapidRevision,
  onOpenCachedUnitSummary,
  onOpenTopic,
  onTogglePack,
  onPracticePack,
  onOpenFsrsInfo,
}: StudyUnitViewProps) {
  const mod = MODULES.find((m) => m.id === courseId);
  const colors = mod ? MODULE_COLORS[mod.color] : MODULE_COLORS.indigo;
  const now = new Date();
  const { examDate } = getCourseExamInfo(courseId, now);

  const coreCards = topics.flatMap((t) => t.cards);
  const coreMetrics = getCardsMetrics(coreCards, store, now, examDate);
  const unlockedPacksSummary = getUnlockedPacksMetrics(packs, store, now);
  const unitRapidCount = getUnitRapidRevisionCount(topics, 10);

  const companionGuides = (unit.resources ?? []).filter(
    (r) => r.kind !== "pdf",
  );
  const officialPdfs = (unit.resources ?? []).filter((r) => r.kind === "pdf");

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Unit Hero Card */}
      <header className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-semibold ${colors.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${colors.dot}`} />
            {mod?.shortName ?? courseId}
          </span>
          <span className="text-slate-400">›</span>
          <span className="font-semibold text-slate-600">
            Unidad {unit.unitNumber}
          </span>
        </div>

        <h2 className="mt-2.5 text-lg font-bold tracking-tight text-slate-950 sm:text-2xl">
          Unidad {unit.unitNumber} · {unit.title}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
          Elige cómo estudiar esta unidad: guías interactivas del portal, guías
          compartidas por compañeros o PDFs oficiales de Canvas, y desbloquea
          packs opcionales de preguntas FSRS cuando quieras profundizar.
        </p>

        {/* Separate Core Mastery vs Optional Packs Strip */}
        {(coreMetrics.totalCards > 0 || unlockedPacksSummary.unlockedCount > 0) && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {coreMetrics.totalCards > 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={onOpenFsrsInfo}
                    className="inline-flex items-center gap-1 font-bold text-slate-800 hover:text-indigo-700"
                    title="Estimación si no vuelves a repasar. Las tarjetas sin evaluar cuentan como 0."
                  >
                    <span>Recuerdo en examen (Core)</span>
                    <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                  <span className="font-mono font-bold text-slate-950">
                    {coreMetrics.examRecallPct} %
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${coreMetrics.examRecallPct}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  {coreMetrics.seenCount > 0
                    ? `Recuerdo hoy ${coreMetrics.todayRecallPct}% · `
                    : ""}
                  Cobertura {coreMetrics.seenCount}/{coreMetrics.totalCards}
                  {coreMetrics.dueCount > 0
                    ? ` · ${coreMetrics.dueCount} repasos hoy`
                    : ""}
                </p>
              </div>
            )}

            {packs.length > 0 && (
              <div className="rounded-xl border border-violet-200/80 bg-violet-50/40 p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-violet-950">
                    <Layers className="h-3.5 w-3.5 text-violet-600" />
                    <span>
                      Packs opcionales ({unlockedPacksSummary.unlockedCount}/
                      {packs.length} activos)
                    </span>
                  </span>
                  {unlockedPacksSummary.unlockedCount > 0 && (
                    <span className="font-mono font-bold text-violet-950">
                      {unlockedPacksSummary.metrics.masteryPct} %
                    </span>
                  )}
                </div>
                {unlockedPacksSummary.unlockedCount > 0 ? (
                  <>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-violet-200/70">
                      <div
                        className="h-full rounded-full bg-violet-600 transition-all"
                        style={{
                          width: `${unlockedPacksSummary.metrics.masteryPct}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-violet-900/80">
                      {unlockedPacksSummary.metrics.seenCount}/
                      {unlockedPacksSummary.metrics.totalCards} tarjetas extra
                      estudiadas (no alteran tu % base)
                    </p>
                  </>
                ) : (
                  <p className="mt-1.5 text-[11px] text-violet-900/80">
                    Ningún pack extra desbloqueado aún. Activa uno abajo para
                    añadir variedad o casos avanzados sin alterar tu % base.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Unit-Level Pre-Exam Rapid Revision (~10 core concepts per Tema) */}
        {topics.length >= 2 &&
          unitRapidCount >= 3 &&
          onStartUnitRapidRevision && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/60 p-3.5">
              <div className="flex min-w-0 flex-1 items-start gap-2.5">
                <Shuffle className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <div className="min-w-0 text-xs leading-relaxed text-teal-950">
                  <p className="font-bold">
                    Repaso exprés de la Unidad {unit.unitNumber} (~10 conceptos
                    clave por tema)
                  </p>
                  <p className="mt-0.5 text-teal-900/85">
                    {unitRapidCount} conceptos repartidos entre todos los
                    apartados de los {topics.length} temas con corrección
                    inmediata y resumen guardado por tema y apartado (sin
                    impacto en FSRS).
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {cachedUnitRevision && onOpenCachedUnitSummary && (
                  <button
                    type="button"
                    onClick={() => onOpenCachedUnitSummary(cachedUnitRevision)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-white px-3 py-2 text-xs font-semibold text-teal-900 transition hover:bg-teal-50"
                    title="Reabre el resumen guardado de tu último repaso exprés de unidad"
                  >
                    <span>
                      Último resumen ({cachedUnitRevision.correct}/
                      {cachedUnitRevision.total})
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onStartUnitRapidRevision}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-800"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>Repaso exprés ({unitRapidCount})</span>
                </button>
              </div>
            </div>
          )}
      </header>

      {/* 1. Portal Interactive Topics (Core) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <div className="mb-3 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-950 sm:text-base">
            Temas interactivos del portal (Base del examen)
          </h3>
        </div>

        {topics.length > 0 ? (
          <div className="space-y-2.5">
            {topics.map((topic) => {
              const m = getTopicMetrics(topic, store, now);
              return (
                <div
                  key={topic.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-mono font-bold text-slate-500">
                        {topic.sourcePdf}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${pillClass(m.status)}`}
                      >
                        {m.masteryPct} % · {m.seenCount}/{m.totalCards} tarj.
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-950">
                      Tema {topic.topicNumber} · {topic.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {topic.subtitle}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenTopic(topic, "summary")}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Resumen</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTopic(topic, "practice")}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                    >
                      <Brain className="h-3.5 w-3.5" />
                      <span>Practicar ({topic.cards.length})</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-xs leading-relaxed text-slate-600">
            Aún no hemos generado los resúmenes interactivos propios de esta
            unidad en el portal ({unit.plannedTopics ?? "varios"} PDFs
            oficiales). Mientras tanto, puedes usar las guías compartidas y PDFs
            oficiales de abajo.
          </p>
        )}
      </section>

      {/* 2. Classmate Guides & Official Canvas PDFs */}
      {(companionGuides.length > 0 || officialPdfs.length > 0) && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
          <div className="mb-3 flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-600" />
            <h3 className="text-sm font-bold text-slate-950 sm:text-base">
              Guías de compañeros y material oficial
            </h3>
          </div>

          {companionGuides.length > 0 && (
            <div className="mb-4 space-y-2.5">
              {companionGuides.map((res) => (
                <div
                  key={res.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-900">
                        <Sparkles className="h-3 w-3" />
                        Guía de compañero
                      </span>
                      <span className="font-semibold text-slate-600">
                        por {res.author}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-950">
                      {res.title}
                    </p>
                    {res.description && (
                      <p className="mt-0.5 text-xs text-slate-600">
                        {res.description}
                      </p>
                    )}
                  </div>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-amber-700"
                  >
                    <span>Abrir guía</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>
          )}

          {officialPdfs.length > 0 && (
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                PDFs oficiales en Canvas
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {officialPdfs.map((pdf) => (
                  <a
                    key={pdf.id}
                    href={pdf.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-100/80"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{pdf.title}</span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 3. Unlockable / Pausable Question Packs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <div className="mb-1 flex items-center gap-2">
          <Layers className="h-4 w-4 text-violet-600" />
          <h3 className="text-sm font-bold text-slate-950 sm:text-base">
            Packs de preguntas opcionales (desbloqueables)
          </h3>
        </div>
        <p className="mb-4 text-xs text-slate-500">
          Desbloquea packs extra para practicar casos avanzados, discriminación
          entre conceptos o bancos de compañeros. Desbloquear un pack lo habilita
          para practicar (sus tarjetas entran en <strong>Práctica diaria</strong>{" "}
          una vez que las practicas por primera vez). Al pausarlo, dejan de salir
          sin perder tu historial FSRS.
        </p>

        {packs.length > 0 ? (
          <div className="space-y-3">
            {packs.map((pack) => {
              const unlocked = isPackUnlocked(store, pack.id);
              const metrics = getPackMetrics(pack, store, now);
              const meta = packKindMeta(pack.kind);

              return (
                <div
                  key={pack.id}
                  className={`rounded-xl border p-4 transition ${
                    unlocked
                      ? "border-violet-300 bg-violet-50/40"
                      : "border-slate-200 bg-slate-50/50"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span
                          className={`rounded-full px-2 py-0.5 font-bold ${meta.cls}`}
                        >
                          {meta.label}
                        </span>
                        <span className="font-mono font-semibold text-slate-500">
                          {pack.cards.length} tarjetas
                        </span>
                        {pack.author && (
                          <span className="text-slate-500">· {pack.author}</span>
                        )}
                        {unlocked ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            <Unlock className="h-2.5 w-2.5" />
                            Activo en FSRS
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            <Lock className="h-2.5 w-2.5" />
                            {metrics.seenCount > 0 ? "Pausado" : "Bloqueado"}
                          </span>
                        )}
                      </div>

                      <h4 className="mt-1.5 text-sm font-bold text-slate-950">
                        {pack.title}
                      </h4>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {pack.subtitle}
                      </p>

                      {metrics.seenCount > 0 && (
                        <div className="mt-2.5 max-w-xs">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-600">
                              Progreso del pack ({metrics.seenCount}/
                              {metrics.totalCards})
                            </span>
                            <span className="font-mono font-bold text-violet-900">
                              {metrics.examRecallPct} %
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-violet-600"
                              style={{ width: `${metrics.examRecallPct}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {!unlocked && metrics.dueCount > 0 && (
                        <p className="mt-2 text-[11px] font-semibold text-amber-800">
                          Al reactivar este pack volverán {metrics.dueCount}{" "}
                          {metrics.dueCount === 1
                            ? "repaso pendiente"
                            : "repasos pendientes"}{" "}
                          a tu práctica diaria.
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {unlocked && (
                        <button
                          type="button"
                          onClick={() => onPracticePack(pack)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-800"
                        >
                          <Brain className="h-3.5 w-3.5" />
                          <span>Practicar pack</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onTogglePack(pack.id, !unlocked)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                          unlocked
                            ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                            : "border-violet-300 bg-violet-600 text-white hover:bg-violet-700"
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            <span>Pausar pack</span>
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3.5 w-3.5" />
                            <span>Desbloquear pack</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-xs leading-relaxed text-slate-500">
            Todavía no hay packs opcionales para esta unidad. En cuanto
            importemos las preguntas de las guías de compañeros o creemos packs
            de profundización, aparecerán aquí listos para desbloquear.
          </p>
        )}
      </section>
    </div>
  );
}
