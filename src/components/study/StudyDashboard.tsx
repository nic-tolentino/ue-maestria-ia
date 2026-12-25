"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  Brain,
  Check,
  Clock,
  Cloud,
  CloudOff,
  Copy,
  Download,
  Flame,
  HelpCircle,
  Play,
  Sparkles,
  Upload,
} from "lucide-react";
import { MODULE_COLORS, MODULES } from "@/data/modules";
import {
  getStudyPacksForCourse,
  STUDY_COURSE_OUTLINES,
  STUDY_PACKS,
  STUDY_TOPICS,
} from "@/data/study";
import {
  buildDailyQueue,
  buildWeakSpotAiPrompt,
  getCourseMetrics,
  getTopicMetrics,
  getUnlockedPacksMetrics,
  getWeakSpots,
  parseStudyStore,
  type MasteryStatus,
  type StudyProgressStore,
} from "@/lib/study-srs";
import type { CardStatsMap } from "@/lib/study-stats-store";
import type { StudyCard, StudyTopic } from "@/types/study";

interface StudyDashboardProps {
  store: StudyProgressStore;
  cardStats: CardStatsMap;
  syncActive: boolean;
  onOpenSyncModal: () => void;
  onOpenFsrsInfo: () => void;
  onStartDailyReview: () => void;
  onStartHardestCards: (items: Array<{ topic: StudyTopic; card: StudyCard }>) => void;
  onOpenTopic: (topic: StudyTopic, mode?: "summary" | "practice") => void;
  onJumpToSection: (topic: StudyTopic, sectionId: string) => void;
  onSelectCourse: (courseId: string) => void;
  onImportStore: (next: StudyProgressStore) => void;
}

function statusPillClass(status: MasteryStatus): string {
  switch (status) {
    case "Sólido":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "En progreso":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "Inicial":
      return "bg-amber-100 text-amber-900 border-amber-200";
    default:
      return "bg-slate-100 text-slate-500 border-slate-200";
  }
}

export function StudyDashboard({
  store,
  cardStats,
  syncActive,
  onOpenSyncModal,
  onOpenFsrsInfo,
  onStartDailyReview,
  onStartHardestCards,
  onOpenTopic,
  onJumpToSection,
  onSelectCourse,
  onImportStore,
}: StudyDashboardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);

  const now = new Date();
  const dailyQueue = buildDailyQueue(
    STUDY_TOPICS,
    store,
    now,
    20,
    STUDY_PACKS,
  );
  const weakDueCount = dailyQueue.filter((q) => q.reason === "weak").length;
  const scheduledDueCount = dailyQueue.length - weakDueCount;
  const totalSeenCards = Object.values(store.cards).filter(
    (c) => c.reps > 0,
  ).length;
  const estMinutes = Math.max(1, Math.ceil(dailyQueue.length * 0.4));

  const weakSpots = getWeakSpots(STUDY_TOPICS, store, now, STUDY_PACKS);

  // Community highest-failure cards: require >= 5 recorded attempts & >= 35% failure rate (separate from Hard)
  const communityHardest = STUDY_TOPICS.flatMap((topic) =>
    topic.cards.map((card) => {
      const s = cardStats[card.id];
      if (!s || s.total < 5) return null;
      const failRate = s.wrong / s.total;
      if (failRate < 0.35) return null;
      return { topic, card, stats: s, failRate };
    }),
  )
    .filter(
      (
        item,
      ): item is {
        topic: StudyTopic;
        card: StudyCard;
        stats: CardStatsMap[string];
        failRate: number;
      } => Boolean(item),
    )
    .sort((a, b) => b.failRate - a.failRate || b.stats.wrong - a.stats.wrong)
    .slice(0, 10);

  const recentTopics = store.recentTopics
    .map((entry) => ({
      entry,
      topic: STUDY_TOPICS.find((t) => t.id === entry.topicId),
    }))
    .filter(
      (item): item is { entry: { topicId: string; viewedAt: string }; topic: StudyTopic } =>
        Boolean(item.topic),
    );

  const handleCopyPrompt = async (id: string, promptText: string) => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedId(id);
      setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 2000);
    } catch {
      // fallback ignored
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStamp = now.toISOString().slice(0, 10);
    a.href = url;
    a.download = `ue-estudio-progreso-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg("Progreso exportado (.json).");
    setTimeout(() => setBackupMsg(null), 2500);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseStudyStore(text);
      if (!parsed) {
        setBackupMsg("Archivo no válido (se esperaba un respaldo FSRS v1).");
      } else {
        onImportStore(parsed);
        setBackupMsg("Progreso importado correctamente.");
      }
    } catch {
      setBackupMsg("Error al leer el archivo.");
    } finally {
      e.target.value = "";
      setTimeout(() => setBackupMsg(null), 3000);
    }
  };

  return (
    <div className="space-y-5">
      {/* 1. Daily Practice Hero */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                <Sparkles className="h-3 w-3" />
                Repaso espaciado (FSRS)
              </span>
              {store.streak.count > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                  <Flame className="h-3 w-3 text-amber-600" />
                  Racha: {store.streak.count}{" "}
                  {store.streak.count === 1 ? "día" : "días"}
                </span>
              )}
            </div>

            <h2 className="mt-2.5 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
              {dailyQueue.length > 0
                ? `${dailyQueue.length} ${dailyQueue.length === 1 ? "repaso" : "repasos"} para hoy`
                : totalSeenCards === 0
                  ? "Empieza estudiando un tema"
                  : "¡Estás al día con tus repasos!"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {dailyQueue.length > 0 ? (
                <>
                  Sesión estimada de <strong>~{estMinutes} min</strong> solo con
                  tarjetas que ya estudiaste
                  {weakDueCount > 0 ? (
                    <>
                      {" "}
                      ({weakDueCount}{" "}
                      {weakDueCount === 1 ? "punto débil" : "puntos débiles"} ·{" "}
                      {scheduledDueCount}{" "}
                      {scheduledDueCount === 1 ? "programado" : "programados"})
                    </>
                  ) : null}
                  .{" "}
                  {syncActive
                    ? "Sincronización anónima activa entre tus dispositivos."
                    : "Guardado localmente en este navegador."}
                </>
              ) : totalSeenCards === 0 ? (
                "Abre un tema, lee el resumen y practica sus tarjetas para ir añadiéndolas automáticamente a tu rutina diaria FSRS."
              ) : (
                "Todas las tarjetas que ya estudiaste están consolidadas por hoy. Abre otro tema para añadir más tarjetas a tu rutina o vuelve mañana."
              )}
            </p>
          </div>

          <div className="flex flex-col items-stretch gap-2 sm:items-end">
            <button
              type="button"
              disabled={dailyQueue.length === 0}
              onClick={onStartDailyReview}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Empezar práctica diaria</span>
            </button>

            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={onOpenSyncModal}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  syncActive
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {syncActive ? (
                  <Cloud className="h-3 w-3 text-emerald-600" />
                ) : (
                  <CloudOff className="h-3 w-3 text-slate-400" />
                )}
                <span>{syncActive ? "Sincronizado" : "Sincronizar"}</span>
              </button>
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50"
                title="Descargar copia de seguridad de tu progreso FSRS"
              >
                <Download className="h-3 w-3" />
                <span>JSON</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50"
                title="Restaurar progreso desde un archivo JSON"
              >
                <Upload className="h-3 w-3" />
                <span>Importar</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
            {backupMsg && (
              <p className="text-[11px] font-medium text-emerald-700">
                {backupMsg}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 2. Progress by Course (1st Semester) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-950">
              Recuerdo estimado en el examen · 1º Semestre
            </h3>
            <p className="text-xs text-slate-500">
              Estimación FSRS si no vuelves a repasar (las tarjetas sin evaluar
              cuentan como 0 %).
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenFsrsInfo}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>¿Qué significa el %? (FSRS)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {STUDY_COURSE_OUTLINES.map((outline) => {
            const mod = MODULES.find((m) => m.id === outline.courseId);
            if (!mod) return null;
            const modColors = MODULE_COLORS[mod.color];
            const courseTopics = STUDY_TOPICS.filter(
              (t) => t.courseId === outline.courseId,
            );
            const metrics = getCourseMetrics(
              outline.courseId,
              STUDY_TOPICS,
              store,
              now,
            );
            const coursePacks = getStudyPacksForCourse(outline.courseId);
            const packsSummary = getUnlockedPacksMetrics(
              coursePacks,
              store,
              now,
            );
            const hasTopics = courseTopics.length > 0;

            return (
              <button
                key={outline.courseId}
                type="button"
                onClick={() => onSelectCourse(outline.courseId)}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                  hasTopics
                    ? "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                    : "border-dashed border-slate-200 bg-slate-50/40 hover:bg-slate-50"
                }`}
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${modColors.dot}`}
                    />
                    <span className="text-sm font-bold text-slate-900">
                      {mod.shortName}
                    </span>
                  </div>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusPillClass(metrics.status)}`}
                  >
                    {hasTopics ? metrics.status : "Sin temas aún"}
                  </span>
                </div>

                {hasTopics ? (
                  <div className="mt-3 w-full">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span
                        className="font-semibold text-slate-700"
                        title="Estimación si no vuelves a repasar. Las tarjetas sin evaluar cuentan como 0."
                      >
                        Recuerdo en examen (Core)
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        {metrics.examRecallPct} %
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${metrics.examRecallPct}%` }}
                      />
                    </div>
                    {packsSummary.unlockedCount > 0 && (
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-violet-800">
                        <span className="font-semibold">
                          +{packsSummary.unlockedCount}{" "}
                          {packsSummary.unlockedCount === 1
                            ? "pack activo"
                            : "packs activos"}
                        </span>
                        <span className="font-mono font-bold">
                          {packsSummary.metrics.examRecallPct} % (
                          {packsSummary.metrics.seenCount}/
                          {packsSummary.metrics.totalCards})
                        </span>
                      </div>
                    )}
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span>
                        {metrics.seenCount > 0
                          ? `Hoy ${metrics.todayRecallPct}% · Cobertura ${metrics.seenCount}/${metrics.totalCards}`
                          : `Cobertura 0/${metrics.totalCards} tarjetas`}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {metrics.dueCount > 0 && (
                          <span className="font-semibold text-red-600">
                            {metrics.dueCount}{" "}
                            {metrics.dueCount === 1 ? "repaso hoy" : "repasos hoy"}
                          </span>
                        )}
                        {metrics.newCount > 0 && (
                          <span className="font-semibold text-indigo-700">
                            {metrics.newCount}{" "}
                            {metrics.newCount === 1 ? "nueva" : "nuevas"}
                          </span>
                        )}
                        {metrics.dueCount === 0 && metrics.newCount === 0 && (
                          <span className="font-semibold text-emerald-700">
                            Al día
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-400">
                    {outline.units.length} unidades en plan · Haz clic para
                    explorar el temario
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Weak Spots (Actionable Study Priorities + Copy AI Prompt) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600" />
            <h3 className="text-base font-bold text-slate-950">
              Puntos débiles (dónde enfocar estudio)
            </h3>
          </div>
          {weakSpots.length > 0 && (
            <button
              type="button"
              onClick={() =>
                handleCopyPrompt("all-weak", buildWeakSpotAiPrompt(weakSpots))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-100"
            >
              {copiedId === "all-weak" ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>¡Prompt copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar prompt para IA</span>
                </>
              )}
            </button>
          )}
        </div>

        {weakSpots.length > 0 ? (
          <div className="space-y-2.5">
            {weakSpots.map((spot) => {
              const key = `${spot.topic?.id ?? spot.pack?.id ?? "spot"}::${spot.sectionId}`;
              return (
                <div
                  key={key}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200/80 bg-rose-50/40 p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-slate-900">
                        {spot.sectionTitle}
                      </span>
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                        Examen {spot.avgMasteryPct} % · {spot.totalMisses}{" "}
                        {spot.totalMisses === 1 ? "fallo" : "fallos"}
                      </span>
                      {spot.activeHighConfCount > 0 && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          {spot.activeHighConfCount}{" "}
                          {spot.activeHighConfCount === 1
                            ? "error de alta confianza"
                            : "errores de alta confianza"}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {spot.sourceLabel} —{" "}
                      {spot.weakCards.map((w) => w.card.topic).join(", ")}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {spot.topic && (
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToSection(spot.topic!, spot.sectionId)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        Ver teoría
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyPrompt(key, buildWeakSpotAiPrompt([spot]))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50"
                      title="Copia un prompt listo para pedir más explicaciones y preguntas"
                    >
                      {copiedId === key ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedId === key ? "Copiado" : "Prompt IA"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-xs leading-relaxed text-slate-600">
            Todavía no hay puntos débiles registrados. En cuanto falles una
            pregunta o marques una tarjeta como <em>Otra vez</em>, aparecerá
            aquí con acceso directo a la teoría y un botón para generar más
            preguntas de refuerzo.
          </p>
        )}

        {communityHardest.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-amber-700" />
                <div>
                  <h4 className="text-xs font-bold text-amber-950">
                    Preguntas más exigentes para la clase (
                    {communityHardest.length})
                  </h4>
                  <p className="text-[11px] text-amber-900/80">
                    Las preguntas con mayor porcentaje de fallos o marcadas como
                    «Difícil» por el grupo.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onStartHardestCards(
                    communityHardest.map(({ topic, card }) => ({
                      topic,
                      card,
                    })),
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
              >
                <Brain className="h-3.5 w-3.5" />
                <span>Practicar las más difíciles</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 4. Recently Viewed / Ready-to-Study Topics */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-3 flex items-center gap-2">
          <Clock className="h-4 w-4 text-slate-500" />
          <h3 className="text-base font-bold text-slate-950">
            {recentTopics.length > 0
              ? "Temas vistos recientemente"
              : "Temas disponibles para empezar"}
          </h3>
        </div>

        <div className="space-y-2.5">
          {(recentTopics.length > 0
            ? recentTopics.map((r) => r.topic)
            : STUDY_TOPICS
          ).map((topic) => {
            const mod = MODULES.find((m) => m.id === topic.courseId);
            const metrics = getTopicMetrics(topic, store, now);
            return (
              <div
                key={topic.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-bold text-slate-700">
                      {mod?.shortName ?? topic.courseId}
                    </span>
                    <span>·</span>
                    <span>{topic.unitTitle}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusPillClass(metrics.status)}`}
                    >
                      {metrics.masteryPct} % · {metrics.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    Tema {topic.topicNumber} · {topic.title}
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
      </section>
    </div>
  );
}
