"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Flag,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { MODULES } from "@/data/modules";
import {
  getCardVariantIndex,
  isCardReviewedToday,
  previewCardIntervals,
  type AnswerConfidence,
  type GradeCardOptions,
  type StudyGrade,
  type StudyProgressStore,
} from "@/lib/study-srs";
import type {
  CardDifficultyStats,
  CardStatsMap,
} from "@/lib/study-stats-store";
import type {
  StudyCard,
  StudyMatchCard,
  StudyMatchPair,
  StudyMcqCard,
  StudyMultiSelectCard,
  StudyQuestionPack,
  StudyTopic,
} from "@/types/study";
import type { ReportTarget } from "./ReportIssueModal";

export interface PracticeQueueItem {
  topic?: StudyTopic;
  pack?: StudyQuestionPack;
  card: StudyCard;
  reason?: "weak" | "due" | "new";
}

interface ResolvedMcqPayload {
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  optionRationales?: [string, string, string, string];
  variantNumber: number; // 0 = primary, 1+ = transfer variant
}

/** Frozen snapshot per card presentation so mid-card FSRS updates never remount or alter feedback. */
interface FrozenCardPresentation {
  item: PracticeQueueItem;
  priorReps: number;
  isFreePractice: boolean;
  intervals: Record<StudyGrade, string>;
  resolvedMcq: ResolvedMcqPayload | null;
}

interface TopicPracticeModalProps {
  items: PracticeQueueItem[];
  store: StudyProgressStore;
  cardStats: CardStatsMap;
  mode: "topic" | "daily" | "pretest";
  title: string;
  onGradeCard: (
    cardId: string,
    grade: StudyGrade,
    options?: GradeCardOptions,
  ) => void;
  onRecordPretestExposure?: (cardIds: string[]) => void;
  onResolveTheoryTarget?: (
    item: PracticeQueueItem,
  ) => { topic: StudyTopic; sectionId: string } | null;
  onJumpToSection: (topic: StudyTopic, sectionId: string) => void;
  onReportIssue: (target: ReportTarget) => void;
  onClose: () => void;
}

/** Unbiased Fisher-Yates shuffle returning a new array. */
function shuffleArray<T>(source: readonly T[]): T[] {
  const arr = [...source];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Shuffle index permutation [0..length-1]; optionally avoid exact match to another order. */
function shuffleOrder(length: number, avoidSameAs?: number[]): number[] {
  const arr = shuffleArray(Array.from({ length }, (_, i) => i));
  if (
    length > 1 &&
    avoidSameAs &&
    arr.every((v, idx) => v === avoidSameAs[idx])
  ) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

function resolveMcqSnapshot(
  card: StudyMcqCard,
  store: StudyProgressStore,
  isPretest: boolean,
): ResolvedMcqPayload {
  if (isPretest || !card.variants || card.variants.length === 0) {
    return {
      prompt: card.prompt,
      options: card.options,
      correctIndex: card.correctIndex,
      explanation: card.explanation,
      optionRationales: card.optionRationales,
      variantNumber: 0,
    };
  }
  const idx = getCardVariantIndex(store, card.id, card.variants.length);
  if (idx === 0) {
    return {
      prompt: card.prompt,
      options: card.options,
      correctIndex: card.correctIndex,
      explanation: card.explanation,
      optionRationales: card.optionRationales,
      variantNumber: 0,
    };
  }
  const v = card.variants[idx - 1];
  return {
    prompt: v.prompt,
    options: v.options,
    correctIndex: v.correctIndex,
    explanation: v.explanation,
    optionRationales: v.optionRationales,
    variantNumber: idx,
  };
}

function buildFrozenDeck(
  items: PracticeQueueItem[],
  store: StudyProgressStore,
  mode: "topic" | "daily" | "pretest",
): FrozenCardPresentation[] {
  const isPretest = mode === "pretest";
  const ordered = isPretest ? [...items] : shuffleArray(items);
  const now = new Date();

  return ordered.map((item) => {
    const card = item.card;
    const priorReps = store.cards[card.id]?.reps ?? 0;
    const isFreePractice = !isPretest && isCardReviewedToday(store, card.id, now);
    const intervals = previewCardIntervals(store, card.id, now);
    const resolvedMcq =
      card.type === "mcq" ? resolveMcqSnapshot(card, store, isPretest) : null;

    return {
      item,
      priorReps,
      isFreePractice,
      intervals,
      resolvedMcq,
    };
  });
}

/* -------------------------------------------------------------------------- */
/* Optional 1-Tap Pre-Answer Confidence Selector                              */
/* -------------------------------------------------------------------------- */

function ConfidencePicker({
  confidence,
  onChange,
}: {
  confidence: AnswerConfidence | null;
  onChange: (next: AnswerConfidence | null) => void;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-[11px]">
      <span className="font-medium text-slate-600">
        Seguridad antes de responder{" "}
        <span className="text-slate-400">(opcional · calibra errores)</span>:
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange(confidence === "high" ? null : "high")}
          className={`rounded-lg border px-2.5 py-1 font-semibold transition ${
            confidence === "high"
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          Seguro
        </button>
        <button
          type="button"
          onClick={() => onChange(confidence === "low" ? null : "low")}
          className={`rounded-lg border px-2.5 py-1 font-semibold transition ${
            confidence === "low"
              ? "border-amber-500 bg-amber-500 text-white"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          Dudo
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Hypercorrection Banner (High-Confidence Error Reflection)                  */
/* -------------------------------------------------------------------------- */

function HypercorrectionCallout() {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-100/70 px-3.5 py-2.5 text-xs text-rose-950">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
      <p className="leading-relaxed">
        <strong>Error de alta confianza:</strong> marcaste «Seguro», pero la
        respuesta era incorrecta. Identifica qué supuesto te llevó al error y
        comprueba si puedes aplicar la regla en otro caso.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Community Difficulty Distribution Bar (min N = 5, shown only post-grade)   */
/* -------------------------------------------------------------------------- */

const MIN_COMMUNITY_SAMPLE = 5;

function CardStatsDistribution({ stats }: { stats?: CardDifficultyStats }) {
  const total = stats?.total ?? 0;
  if (total < MIN_COMMUNITY_SAMPLE) return null;

  const pct = (n: number) => Math.round((n / total) * 100);
  const wrongPct = pct(stats!.wrong);
  const hardPct = pct(stats!.hard);
  const goodPct = pct(stats!.good);
  const easyPct = pct(stats!.easy);

  const segments = [
    {
      key: "wrong",
      label: "Fallo",
      count: stats!.wrong,
      pct: wrongPct,
      bar: "bg-rose-500",
      dot: "bg-rose-500",
      text: "text-rose-800",
    },
    {
      key: "hard",
      label: "Difícil",
      count: stats!.hard,
      pct: hardPct,
      bar: "bg-amber-400",
      dot: "bg-amber-500",
      text: "text-amber-900",
    },
    {
      key: "good",
      label: "Bien",
      count: stats!.good,
      pct: goodPct,
      bar: "bg-emerald-500",
      dot: "bg-emerald-500",
      text: "text-emerald-800",
    },
    {
      key: "easy",
      label: "Fácil",
      count: stats!.easy,
      pct: easyPct,
      bar: "bg-sky-500",
      dot: "bg-sky-500",
      text: "text-sky-800",
    },
  ];

  return (
    <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 px-3.5 py-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="inline-flex items-center gap-1.5 font-bold text-slate-700">
          <BarChart3 className="h-3.5 w-3.5 text-slate-500" />
          <span>
            Respuestas registradas de la clase (n = {total} intentos
            calificados)
          </span>
        </span>
        {wrongPct >= 40 && (
          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
            Alta tasa de fallo ({wrongPct} %)
          </span>
        )}
      </div>

      {/* Stacked bar */}
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
        {segments.map((seg) =>
          seg.count > 0 ? (
            <div
              key={seg.key}
              className={`${seg.bar} transition-all duration-300`}
              style={{ width: `${(seg.count / total) * 100}%` }}
              title={`${seg.label}: ${seg.count} (${seg.pct}%)`}
            />
          ) : null,
        )}
      </div>

      {/* Breakdown legend */}
      <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px]">
        {segments.map((seg) => (
          <span
            key={seg.key}
            className={`inline-flex items-center gap-1 font-medium ${seg.text}`}
          >
            <span className={`h-2 w-2 rounded-full ${seg.dot}`} />
            <span>
              {seg.label}: <strong className="font-mono">{seg.pct}%</strong>
              <span className="text-slate-400"> ({seg.count})</span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Single-Choice MCQ Runner (frozen payload + Confidence + Adiviné + Pretest) */
/* -------------------------------------------------------------------------- */

function McqRunner({
  options,
  correctIndex,
  explanation,
  optionRationales,
  intervals,
  stats,
  isPretest,
  isFreePractice,
  onAutoMiss,
  onCommitGrade,
  onAdvanceUngraded,
  onOpenTheory,
  onAnswered,
  isLast,
}: {
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  optionRationales?: [string, string, string, string];
  intervals: Record<StudyGrade, string>;
  stats?: CardDifficultyStats;
  isPretest: boolean;
  isFreePractice: boolean;
  onAutoMiss: (confidence?: AnswerConfidence) => void;
  onCommitGrade: (grade: StudyGrade, options?: GradeCardOptions) => void;
  onAdvanceUngraded: (passed: boolean) => void;
  onOpenTheory?: () => void;
  onAnswered: () => void;
  isLast: boolean;
}) {
  const [optionOrder] = useState<number[]>(() => shuffleOrder(options.length));
  const [confidence, setConfidence] = useState<AnswerConfidence | null>(null);
  const [selectedOrigIdx, setSelectedOrigIdx] = useState<number | null>(null);

  const answered = selectedOrigIdx !== null;
  const isCorrectSelection = selectedOrigIdx === correctIndex;
  const ungradedMode = isPretest || isFreePractice;

  const handlePick = (origIdx: number) => {
    if (answered) return;
    setSelectedOrigIdx(origIdx);
    onAnswered();
    if (!ungradedMode && origIdx !== correctIndex) {
      onAutoMiss(confidence ?? undefined);
    }
  };

  return (
    <div className="mt-4 space-y-2.5">
      {!answered && !ungradedMode && (
        <ConfidencePicker confidence={confidence} onChange={setConfidence} />
      )}

      {optionOrder.map((origIdx, displayIdx) => {
        const opt = options[origIdx];
        const isSelected = selectedOrigIdx === origIdx;
        const isCorrect = origIdx === correctIndex;

        let btnStyle =
          "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50";
        if (answered) {
          if (isCorrect) {
            btnStyle =
              "border-emerald-400 bg-emerald-50 text-emerald-950 font-semibold";
          } else if (isSelected && !isCorrect) {
            btnStyle = "border-rose-400 bg-rose-50 text-rose-950";
          } else {
            btnStyle = "border-slate-200 bg-slate-50/50 text-slate-400";
          }
        }

        const letter = String.fromCharCode(65 + displayIdx);
        const rationale = optionRationales?.[origIdx];

        return (
          <button
            key={origIdx}
            type="button"
            disabled={answered}
            onClick={() => handlePick(origIdx)}
            className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${btnStyle}`}
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-current/20 text-xs font-bold">
              {letter}
            </span>
            <span className="flex-1 leading-relaxed">
              <span className="block">{opt}</span>
              {answered && rationale && (
                <span
                  className={`mt-1.5 block text-xs font-normal leading-relaxed ${
                    isCorrect
                      ? "text-emerald-800"
                      : isSelected
                        ? "text-rose-800"
                        : "text-slate-500"
                  }`}
                >
                  {rationale}
                </span>
              )}
            </span>
            {answered && isCorrect && (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            )}
            {answered && isSelected && !isCorrect && (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            )}
          </button>
        );
      })}

      {answered && (
        <div className="mt-4 space-y-3">
          {!ungradedMode && !isCorrectSelection && confidence === "high" && (
            <HypercorrectionCallout />
          )}

          <div
            className={`rounded-xl border p-4 text-sm leading-relaxed ${
              isCorrectSelection
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                : "border-rose-200 bg-rose-50/70 text-rose-950"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">
                {isPretest
                  ? isCorrectSelection
                    ? "¡Buen punto de partida! Ya traías esta intuición."
                    : "Perfecto para enfocar tu lectura (sin impacto en FSRS):"
                  : isFreePractice
                    ? isCorrectSelection
                      ? "¡Correcto! (Repaso libre — ya evaluada hoy en FSRS)"
                      : "Incorrecto (Repaso libre — sin alterar tu intervalo FSRS de hoy):"
                    : isCorrectSelection
                      ? "¡Correcto! ¿Cómo lo resolviste?"
                      : `Incorrecto — próximo repaso FSRS en ${intervals[1]}:`}
              </p>
              {onOpenTheory && !isPretest && (
                <button
                  type="button"
                  onClick={onOpenTheory}
                  className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2 opacity-80 hover:opacity-100"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Ver teoría</span>
                </button>
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">
              {explanation}
            </p>
          </div>

          {/* Show class stats immediately ONLY on misses (no grade-anchoring bias) */}
          {!ungradedMode && !isCorrectSelection && (
            <CardStatsDistribution stats={stats} />
          )}

          {ungradedMode ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onAdvanceUngraded(isCorrectSelection)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition ${
                  isPretest
                    ? "bg-indigo-600 hover:bg-indigo-700"
                    : "bg-slate-900 hover:bg-slate-800"
                }`}
              >
                <span>
                  {isLast
                    ? isPretest
                      ? "Ver mapa de lectura"
                      : "Ver resultado"
                    : "Siguiente"}
                </span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          ) : isCorrectSelection ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                onClick={() =>
                  onCommitGrade(1, {
                    confidence: confidence ?? undefined,
                    isGuess: true,
                  })
                }
                title="Acertaste por descarte o azar: cuenta como acierto hoy pero se programa pronto sin contar como fallo"
                className="rounded-xl border border-slate-300 bg-slate-100 px-3 py-2.5 text-center transition hover:bg-slate-200"
              >
                <div className="text-xs font-bold text-slate-800">Adiviné</div>
                <div className="text-[10px] text-slate-600">{intervals[1]}</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  onCommitGrade(2, { confidence: confidence ?? undefined })
                }
                title="Lo recordaste con bastante esfuerzo"
                className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-center transition hover:bg-amber-100"
              >
                <div className="text-xs font-bold text-amber-900">Difícil</div>
                <div className="text-[10px] text-amber-700">{intervals[2]}</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  onCommitGrade(3, { confidence: confidence ?? undefined })
                }
                title="Entendiste y recordaste la regla decisiva"
                className="rounded-xl bg-emerald-600 px-3 py-2.5 text-center text-white transition hover:bg-emerald-700"
              >
                <div className="text-xs font-bold">Bien</div>
                <div className="text-[10px] text-emerald-100">
                  {intervals[3]}
                </div>
              </button>
              <button
                type="button"
                onClick={() =>
                  onCommitGrade(4, { confidence: confidence ?? undefined })
                }
                title="Podrías aplicarlo sin dudar en otro caso"
                className="rounded-xl border border-sky-300 bg-sky-50 px-3 py-2.5 text-center transition hover:bg-sky-100"
              >
                <div className="text-xs font-bold text-sky-900">Fácil</div>
                <div className="text-[10px] text-sky-700">{intervals[4]}</div>
              </button>
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onAdvanceUngraded(false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <span>{isLast ? "Ver resultado" : "Siguiente tarjeta"}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Multi-Select Runner (shuffles options + Confidence + Adiviné + Free mode)  */
/* -------------------------------------------------------------------------- */

function MultiSelectRunner({
  card,
  intervals,
  stats,
  isPretest,
  isFreePractice,
  onAutoMiss,
  onCommitGrade,
  onAdvanceUngraded,
  onOpenTheory,
  onAnswered,
  isLast,
}: {
  card: StudyMultiSelectCard;
  intervals: Record<StudyGrade, string>;
  stats?: CardDifficultyStats;
  isPretest: boolean;
  isFreePractice: boolean;
  onAutoMiss: (confidence?: AnswerConfidence) => void;
  onCommitGrade: (grade: StudyGrade, options?: GradeCardOptions) => void;
  onAdvanceUngraded: (passed: boolean) => void;
  onOpenTheory?: () => void;
  onAnswered: () => void;
  isLast: boolean;
}) {
  const [optionOrder] = useState<number[]>(() =>
    shuffleOrder(card.options.length),
  );
  const [confidence, setConfidence] = useState<AnswerConfidence | null>(null);
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [submitted, setSubmitted] = useState(false);

  const ungradedMode = isPretest || isFreePractice;
  const correctSet = useMemo(
    () => new Set(card.correctIndices),
    [card.correctIndices],
  );

  const toggle = (origIdx: number) => {
    if (submitted) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(origIdx)) next.delete(origIdx);
      else next.add(origIdx);
      return next;
    });
  };

  const isExactMatch =
    submitted &&
    selected.size === correctSet.size &&
    Array.from(correctSet).every((i) => selected.has(i));

  const handleSubmit = () => {
    if (submitted || selected.size === 0) return;
    setSubmitted(true);
    onAnswered();
    const exact =
      selected.size === correctSet.size &&
      Array.from(correctSet).every((i) => selected.has(i));
    if (!ungradedMode && !exact) {
      onAutoMiss(confidence ?? undefined);
    }
  };

  return (
    <div className="mt-4 space-y-3">
      {!submitted && !ungradedMode && (
        <ConfidencePicker confidence={confidence} onChange={setConfidence} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Marca las <strong>{card.correctIndices.length}</strong> opciones
          correctas y pulsa <strong>Comprobar</strong>.
        </span>
        <span className="font-mono font-semibold text-slate-700">
          Seleccionadas: {selected.size} / {card.correctIndices.length}
        </span>
      </div>

      <div className="space-y-2">
        {optionOrder.map((origIdx) => {
          const opt = card.options[origIdx];
          const isPicked = selected.has(origIdx);
          const isCorrect = correctSet.has(origIdx);

          let style =
            "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50";
          let boxStyle = "border-slate-300 bg-white text-transparent";

          if (!submitted && isPicked) {
            style =
              "border-indigo-400 bg-indigo-50/70 text-indigo-950 font-medium";
            boxStyle = "border-indigo-600 bg-indigo-600 text-white";
          } else if (submitted) {
            if (isCorrect && isPicked) {
              style =
                "border-emerald-400 bg-emerald-50 text-emerald-950 font-semibold";
              boxStyle = "border-emerald-600 bg-emerald-600 text-white";
            } else if (isCorrect && !isPicked) {
              style =
                "border-amber-400 bg-amber-50 text-amber-950 font-medium";
              boxStyle = "border-amber-500 bg-amber-100 text-amber-800";
            } else if (!isCorrect && isPicked) {
              style = "border-rose-400 bg-rose-50 text-rose-950";
              boxStyle = "border-rose-600 bg-rose-600 text-white";
            } else {
              style = "border-slate-200 bg-slate-50/50 text-slate-400";
            }
          }

          const rationale = card.optionRationales?.[origIdx];

          return (
            <button
              key={origIdx}
              type="button"
              disabled={submitted}
              onClick={() => toggle(origIdx)}
              className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${style}`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${boxStyle}`}
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <span className="flex-1 leading-relaxed">
                <span className="block">{opt}</span>
                {submitted && rationale && (
                  <span
                    className={`mt-1.5 block text-xs font-normal leading-relaxed ${
                      isCorrect && isPicked
                        ? "text-emerald-800"
                        : isCorrect && !isPicked
                          ? "text-amber-900"
                          : !isCorrect && isPicked
                            ? "text-rose-800"
                            : "text-slate-500"
                    }`}
                  >
                    {rationale}
                  </span>
                )}
              </span>
              {submitted && isCorrect && !isPicked && (
                <span className="shrink-0 rounded-md bg-amber-200/80 px-1.5 py-0.5 text-[10px] font-bold text-amber-950">
                  Faltó
                </span>
              )}
              {submitted && !isCorrect && isPicked && (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              )}
              {submitted && isCorrect && isPicked && (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              )}
            </button>
          );
        })}
      </div>

      {!submitted ? (
        <div className="flex justify-end pt-1">
          <button
            type="button"
            disabled={selected.size === 0}
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <span>Comprobar respuesta</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3 pt-1">
          {!ungradedMode && !isExactMatch && confidence === "high" && (
            <HypercorrectionCallout />
          )}

          <div
            className={`rounded-xl border p-4 text-sm leading-relaxed ${
              isExactMatch
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                : "border-rose-200 bg-rose-50/70 text-rose-950"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">
                {isPretest
                  ? isExactMatch
                    ? "¡Exacto! Ya dominabas estos puntos clave."
                    : "Buen aviso para tu lectura (sin impacto en FSRS):"
                  : isFreePractice
                    ? isExactMatch
                      ? "¡Exacto! (Repaso libre — ya evaluada hoy en FSRS)"
                      : "Con errores (Repaso libre — sin alterar tu intervalo FSRS de hoy):"
                    : isExactMatch
                      ? "¡Exacto! ¿Cómo lo resolviste?"
                      : `Incompleto o con errores — próximo repaso FSRS en ${intervals[1]}:`}
              </p>
              {onOpenTheory && !isPretest && (
                <button
                  type="button"
                  onClick={onOpenTheory}
                  className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2 opacity-80 hover:opacity-100"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Ver teoría</span>
                </button>
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">
              {card.explanation}
            </p>
          </div>

          {!ungradedMode && !isExactMatch && (
            <CardStatsDistribution stats={stats} />
          )}

          {ungradedMode ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onAdvanceUngraded(isExactMatch)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition ${
                  isPretest
                    ? "bg-indigo-600 hover:bg-indigo-700"
                    : "bg-slate-900 hover:bg-slate-800"
                }`}
              >
                <span>
                  {isLast
                    ? isPretest
                      ? "Ver mapa de lectura"
                      : "Ver resultado"
                    : "Siguiente"}
                </span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          ) : isExactMatch ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                onClick={() =>
                  onCommitGrade(1, {
                    confidence: confidence ?? undefined,
                    isGuess: true,
                  })
                }
                className="rounded-xl border border-slate-300 bg-slate-100 px-3 py-2.5 text-center transition hover:bg-slate-200"
              >
                <div className="text-xs font-bold text-slate-800">Adiviné</div>
                <div className="text-[10px] text-slate-600">{intervals[1]}</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  onCommitGrade(2, { confidence: confidence ?? undefined })
                }
                className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-center transition hover:bg-amber-100"
              >
                <div className="text-xs font-bold text-amber-900">Difícil</div>
                <div className="text-[10px] text-amber-700">{intervals[2]}</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  onCommitGrade(3, { confidence: confidence ?? undefined })
                }
                className="rounded-xl bg-emerald-600 px-3 py-2.5 text-center text-white transition hover:bg-emerald-700"
              >
                <div className="text-xs font-bold">Bien</div>
                <div className="text-[10px] text-emerald-100">
                  {intervals[3]}
                </div>
              </button>
              <button
                type="button"
                onClick={() =>
                  onCommitGrade(4, { confidence: confidence ?? undefined })
                }
                className="rounded-xl border border-sky-300 bg-sky-50 px-3 py-2.5 text-center transition hover:bg-sky-100"
              >
                <div className="text-xs font-bold text-sky-900">Fácil</div>
                <div className="text-[10px] text-sky-700">{intervals[4]}</div>
              </button>
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onAdvanceUngraded(false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <span>{isLast ? "Ver resultado" : "Siguiente tarjeta"}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Match Card Runner (objectively constrained grades by first-attempt errors) */
/* -------------------------------------------------------------------------- */

function MatchCardRunner({
  card,
  intervals,
  stats,
  isPretest,
  isFreePractice,
  onAutoMiss,
  onCommitGrade,
  onAdvanceUngraded,
  onOpenTheory,
  onAnswered,
  isLast,
}: {
  card: StudyMatchCard;
  intervals: Record<StudyGrade, string>;
  stats?: CardDifficultyStats;
  isPretest: boolean;
  isFreePractice: boolean;
  onAutoMiss: () => void;
  onCommitGrade: (grade: StudyGrade) => void;
  onAdvanceUngraded: (passed: boolean, missedPairs?: StudyMatchPair[]) => void;
  onOpenTheory?: () => void;
  onAnswered: () => void;
  isLast: boolean;
}) {
  const [columnOrders] = useState<{ left: number[]; right: number[] }>(() => {
    const left = shuffleOrder(card.pairs.length);
    const right = shuffleOrder(card.pairs.length, left);
    return { left, right };
  });
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(() => new Set());
  const [revealedUnknown, setRevealedUnknown] = useState<Set<number>>(
    () => new Set(),
  );
  const [missedIndices, setMissedIndices] = useState<Set<number>>(
    () => new Set(),
  );
  const [wrongPair, setWrongPair] = useState<{
    left: number;
    right: number;
  } | null>(null);
  const [mistakes, setMistakes] = useState<number>(0);
  const autoMissedRef = useRef(false);

  const ungradedMode = isPretest || isFreePractice;

  const attemptPair = (leftOrigIdx: number, rightOrigIdx: number) => {
    if (leftOrigIdx === rightOrigIdx) {
      const next = new Set(matched);
      next.add(leftOrigIdx);
      setMatched(next);
      setSelectedLeft(null);
      setSelectedRight(null);
      setWrongPair(null);
      if (next.size === card.pairs.length) {
        onAnswered();
        if (!ungradedMode && mistakes >= 2 && !autoMissedRef.current) {
          autoMissedRef.current = true;
          onAutoMiss();
        }
      }
    } else {
      setMistakes((m) => m + 1);
      setMissedIndices((prev) => {
        const next = new Set(prev);
        next.add(leftOrigIdx);
        return next;
      });
      setWrongPair({ left: leftOrigIdx, right: rightOrigIdx });
      setTimeout(() => {
        setWrongPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 650);
    }
  };

  const handleRevealSelected = () => {
    if (!isPretest || selectedLeft === null || matched.has(selectedLeft)) return;
    const idx = selectedLeft;
    const nextMatched = new Set(matched);
    nextMatched.add(idx);
    setMistakes((m) => m + 1);
    setMissedIndices((prev) => {
      const next = new Set(prev);
      next.add(idx);
      return next;
    });
    setRevealedUnknown((prev) => {
      const next = new Set(prev);
      next.add(idx);
      return next;
    });
    setMatched(nextMatched);
    setSelectedLeft(null);
    setSelectedRight(null);
    setWrongPair(null);
    if (nextMatched.size === card.pairs.length) {
      onAnswered();
    }
  };

  const handleClickLeft = (origIdx: number) => {
    if (matched.has(origIdx) || wrongPair) return;
    if (selectedRight !== null) {
      attemptPair(origIdx, selectedRight);
    } else {
      setSelectedLeft((cur) => (cur === origIdx ? null : origIdx));
    }
  };

  const handleClickRight = (origIdx: number) => {
    if (matched.has(origIdx) || wrongPair) return;
    if (selectedLeft !== null) {
      attemptPair(selectedLeft, origIdx);
    } else {
      setSelectedRight((cur) => (cur === origIdx ? null : origIdx));
    }
  };

  const allMatched = matched.size === card.pairs.length;
  // Objective grading constraints: 0 mistakes -> Bien/Fácil; 1 mistake -> Otra vez/Difícil; ≥2 -> auto Otra vez
  const allowedGrades: StudyGrade[] =
    mistakes === 0 ? [3, 4] : mistakes === 1 ? [1, 2] : [];

  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Toca un <strong>término</strong> a la izquierda y luego su{" "}
          <strong>descripción</strong> a la derecha.
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {isPretest && selectedLeft !== null && !allMatched && (
            <button
              type="button"
              onClick={handleRevealSelected}
              className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-100"
              title="Revela la respuesta correcta de este concepto y márcalo para reforzar"
            >
              No lo sé · revelar
            </button>
          )}
          <span className="font-mono font-semibold text-slate-700">
            {matched.size}/{card.pairs.length} emparejados · {mistakes}{" "}
            {mistakes === 1 ? "fallo" : "fallos"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Término
          </p>
          {columnOrders.left.map((origIdx) => {
            const p = card.pairs[origIdx];
            const isMatched = matched.has(origIdx);
            const isRevealed = revealedUnknown.has(origIdx);
            const isSelected = selectedLeft === origIdx;
            const isWrong = wrongPair?.left === origIdx;

            let cls =
              "border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50";
            if (isMatched && isRevealed) {
              cls =
                "border-amber-300 bg-amber-50/80 text-amber-950 opacity-85";
            } else if (isMatched) {
              cls =
                "border-emerald-300 bg-emerald-50/80 text-emerald-900 opacity-75";
            } else if (isWrong) {
              cls = "border-rose-400 bg-rose-50 text-rose-900";
            } else if (isSelected) {
              cls =
                "border-indigo-500 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-200";
            }

            return (
              <button
                key={p.term}
                type="button"
                disabled={isMatched}
                onClick={() => handleClickLeft(origIdx)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition sm:text-sm ${cls}`}
              >
                <span>{p.term}</span>
                {isMatched &&
                  (isRevealed ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ))}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Descripción / Idea clave
          </p>
          {columnOrders.right.map((origIdx) => {
            const p = card.pairs[origIdx];
            const isMatched = matched.has(origIdx);
            const isRevealed = revealedUnknown.has(origIdx);
            const isSelected = selectedRight === origIdx;
            const isWrong = wrongPair?.right === origIdx;

            let cls =
              "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50";
            if (isMatched && isRevealed) {
              cls =
                "border-amber-300 bg-amber-50/80 text-amber-950 opacity-85";
            } else if (isMatched) {
              cls =
                "border-emerald-300 bg-emerald-50/80 text-emerald-900 opacity-75";
            } else if (isWrong) {
              cls = "border-rose-400 bg-rose-50 text-rose-900";
            } else if (isSelected) {
              cls =
                "border-indigo-500 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-200";
            }

            return (
              <button
                key={p.description}
                type="button"
                disabled={isMatched}
                onClick={() => handleClickRight(origIdx)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs leading-snug transition ${cls}`}
              >
                <span>{p.description}</span>
                {isMatched &&
                  (isRevealed ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ))}
              </button>
            );
          })}
        </div>
      </div>

      {allMatched && (
        <div className="space-y-3 pt-2">
          <div
            className={`rounded-xl border p-3.5 text-xs sm:text-sm ${
              mistakes === 0
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                : mistakes === 1
                  ? "border-amber-200 bg-amber-50/70 text-amber-950"
                  : "border-rose-200 bg-rose-50/70 text-rose-950"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong>
                {mistakes === 0
                  ? "¡Todos emparejados sin fallos!"
                  : `Completado con ${mistakes} ${mistakes === 1 ? "fallo" : "fallos"}`}
              </strong>
              {onOpenTheory && !isPretest && (
                <button
                  type="button"
                  onClick={onOpenTheory}
                  className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2 opacity-80 hover:opacity-100"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Ver teoría</span>
                </button>
              )}
            </div>
            <p className="mt-1">
              {isPretest
                ? "Ahora ya reconoces el vocabulario clave antes de entrar a los apartados."
                : isFreePractice
                  ? "Repaso libre completado (no altera tu intervalo FSRS de hoy)."
                  : mistakes >= 2
                    ? `Con 2 o más fallos el bloque vuelve automáticamente en ${intervals[1]} para reforzar estas asociaciones.`
                    : "Elige el ritmo de repaso FSRS según tu seguridad:"}
            </p>
          </div>

          {!ungradedMode && mistakes >= 2 && (
            <CardStatsDistribution stats={stats} />
          )}

          {ungradedMode || mistakes >= 2 ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  onAdvanceUngraded(
                    mistakes === 0,
                    Array.from(missedIndices).map((i) => card.pairs[i]),
                  )
                }
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition ${
                  isPretest
                    ? "bg-indigo-600 hover:bg-indigo-700"
                    : "bg-slate-900 hover:bg-slate-800"
                }`}
              >
                <span>
                  {isLast
                    ? isPretest
                      ? "Ver mapa de lectura"
                      : "Ver resultado"
                    : "Siguiente"}
                </span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {allowedGrades.map((grade) => {
                const cfg: Record<StudyGrade, { label: string; style: string }> =
                  {
                    1: {
                      label: "Otra vez",
                      style:
                        "border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100",
                    },
                    2: {
                      label: "Difícil",
                      style:
                        "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100",
                    },
                    3: {
                      label: "Bien",
                      style:
                        "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700",
                    },
                    4: {
                      label: "Fácil",
                      style:
                        "border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100",
                    },
                  };
                return (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => onCommitGrade(grade)}
                    className={`rounded-xl border px-3 py-2.5 text-center transition ${cfg[grade].style}`}
                  >
                    <div className="text-xs font-bold">{cfg[grade].label}</div>
                    <div className="text-[10px] opacity-80">
                      {intervals[grade]}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Full-Screen Focus Modal                                                    */
/* -------------------------------------------------------------------------- */

export function TopicPracticeModal({
  items,
  store,
  cardStats,
  mode,
  title,
  onGradeCard,
  onRecordPretestExposure,
  onResolveTheoryTarget,
  onJumpToSection,
  onReportIssue,
  onClose,
}: TopicPracticeModalProps) {
  const isPretest = mode === "pretest";

  // Freeze presentation snapshots once per session / restart so mid-card FSRS updates never remount the runner
  const [deck, setDeck] = useState<FrozenCardPresentation[]>(() =>
    buildFrozenDeck(items, store, mode),
  );
  const [runNonce, setRunNonce] = useState(0);
  const [index, setIndex] = useState(0);
  const [answeredCurrent, setAnsweredCurrent] = useState(false);
  // Session outcome: "pass" (includes guessed right), "miss"
  const [sessionOutcomes, setSessionOutcomes] = useState<
    Record<string, "pass" | "miss">
  >({});
  const [sessionMissedPairs, setSessionMissedPairs] = useState<
    StudyMatchPair[]
  >([]);
  const [finished, setFinished] = useState(false);
  const exposedPretestIdsRef = useRef<Set<string>>(new Set());

  // Lock background scroll & support Escape key
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const currentPres = deck[index];
  const currentItem = currentPres?.item;
  const currentCard = currentItem?.card;

  // Track which real cards were actually seen in pretest so we record exact exposure
  // (synthetic __diag / __triage / __rapid matching decks never need MCQ variant exposure)
  useEffect(() => {
    if (isPretest && currentCard && !currentCard.id.startsWith("__")) {
      exposedPretestIdsRef.current.add(currentCard.id);
    }
  }, [isPretest, currentCard]);

  const flushPretestExposure = () => {
    if (!isPretest || !onRecordPretestExposure) return;
    const ids = Array.from(exposedPretestIdsRef.current);
    if (ids.length > 0) {
      onRecordPretestExposure(ids);
      exposedPretestIdsRef.current.clear();
    }
  };

  const handleClose = () => {
    flushPretestExposure();
    onClose();
  };

  const handleRestart = () => {
    setDeck(buildFrozenDeck(items, store, mode));
    setRunNonce((n) => n + 1);
    setIndex(0);
    setAnsweredCurrent(false);
    setSessionOutcomes({});
    setSessionMissedPairs([]);
    setFinished(false);
  };

  const advance = () => {
    if (index + 1 >= deck.length) {
      flushPretestExposure();
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setAnsweredCurrent(false);
    }
  };

  const handleAutoMiss = (confidence?: AnswerConfidence) => {
    if (!currentCard || !currentPres || isPretest || currentPres.isFreePractice) {
      return;
    }
    onGradeCard(currentCard.id, 1, { confidence });
    setSessionOutcomes((prev) => ({ ...prev, [currentCard.id]: "miss" }));
  };

  const handleCommitGrade = (grade: StudyGrade, options?: GradeCardOptions) => {
    if (!currentCard || !currentPres || isPretest || currentPres.isFreePractice) {
      return;
    }
    onGradeCard(currentCard.id, grade, options);
    const passed = grade >= 2 || Boolean(options?.isGuess);
    setSessionOutcomes((prev) => ({
      ...prev,
      [currentCard.id]: passed ? "pass" : "miss",
    }));
    advance();
  };

  const handleAdvanceUngraded = (
    passed: boolean,
    missedPairs?: StudyMatchPair[],
  ) => {
    if (currentCard) {
      setSessionOutcomes((prev) => ({
        ...prev,
        [currentCard.id]: prev[currentCard.id] ?? (passed ? "pass" : "miss"),
      }));
    }
    if (missedPairs && missedPairs.length > 0) {
      setSessionMissedPairs((prev) => [...prev, ...missedPairs]);
    }
    advance();
  };

  const resolveTheory = (item: PracticeQueueItem) => {
    if (item.topic) return { topic: item.topic, sectionId: item.card.sectionId };
    return onResolveTheoryTarget ? onResolveTheoryTarget(item) : null;
  };

  const passedCount = Object.values(sessionOutcomes).filter(
    (v) => v === "pass",
  ).length;
  const missedPresentations = deck.filter(
    (p) => sessionOutcomes[p.item.card.id] === "miss",
  );
  const isMatchOnlyPretest =
    isPretest &&
    deck.length > 0 &&
    deck.every((p) => p.item.card.type === "match");
  const totalDiagnosticPairs = isMatchOnlyPretest
    ? deck.reduce(
        (sum, p) =>
          sum + (p.item.card.type === "match" ? p.item.card.pairs.length : 0),
        0,
      )
    : 0;
  const cleanDiagnosticPairs = Math.max(
    0,
    totalDiagnosticPairs - sessionMissedPairs.length,
  );
  const firstTopicInDeck = deck.find((p) => p.item.topic)?.item.topic;
  const allFreePractice =
    !isPretest && deck.length > 0 && deck.every((p) => p.isFreePractice);

  const progressPct =
    deck.length === 0
      ? 100
      : finished
        ? 100
        : Math.round(((index + (answeredCurrent ? 1 : 0)) / deck.length) * 100);

  const currentTheoryTarget = currentItem ? resolveTheory(currentItem) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-50 text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Top Focus Header */}
      <header className="shrink-0 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            {isPretest ? (
              <Compass className="h-4 w-4 shrink-0 text-indigo-600" />
            ) : (
              <Sparkles className="h-4 w-4 shrink-0 text-red-600" />
            )}
            <span className="truncate text-sm font-bold text-slate-900">
              {title}
            </span>
            {isPretest && (
              <span className="hidden rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800 sm:inline">
                Sin impacto en FSRS
              </span>
            )}
            {!isPretest && currentPres?.isFreePractice && !finished && (
              <span className="hidden rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 sm:inline">
                Repaso libre · ya evaluada hoy
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {!finished && deck.length > 0 && (
              <span className="font-mono text-xs font-bold text-slate-600">
                {index + 1} / {deck.length}
              </span>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <X className="h-3.5 w-3.5" />
              <span>Salir</span>
            </button>
          </div>
        </div>

        {/* Full-width progress bar */}
        <div className="h-1 w-full bg-slate-100">
          <div
            className={`h-full transition-all duration-300 ${
              isPretest ? "bg-indigo-600" : "bg-red-600"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Scrollable Centered Question Stage */}
      <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-3xl space-y-4">
          {/* Finished Screen */}
          {finished || deck.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {isPretest
                      ? "Diagnóstico previo completado · Sin impacto en FSRS"
                      : allFreePractice
                        ? "Repaso libre completado · Sin modificar FSRS de hoy"
                        : "Sesión guardada en FSRS"}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-slate-950">
                    {deck.length === 0
                      ? "No hay tarjetas en esta cola"
                      : isMatchOnlyPretest
                        ? `Dominados a la primera: ${cleanDiagnosticPairs} / ${totalDiagnosticPairs} conceptos`
                        : isPretest
                          ? `Aciertos previos: ${passedCount} / ${deck.length}`
                          : `Aciertos: ${passedCount} / ${deck.length} (${Math.round((passedCount / Math.max(1, deck.length)) * 100)} %)`}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {items.length > 0 && (!isPretest || isMatchOnlyPretest) && (
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      title={
                        isMatchOnlyPretest
                          ? "Repite el emparejamiento rápido (sin impacto en FSRS)"
                          : "Repite las preguntas en modo repaso libre (no altera los intervalos FSRS ya guardados hoy)"
                      }
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>
                        {isMatchOnlyPretest ? "Repetir" : "Repaso libre"}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    <span>
                      {isPretest ? "Volver al contenido" : "Volver al estudio"}
                    </span>
                  </button>
                </div>
              </div>

              {isMatchOnlyPretest && sessionMissedPairs.length > 0 ? (
                <div className="mt-6">
                  <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-indigo-700">
                    Conceptos a reforzar ({sessionMissedPairs.length})
                  </p>
                  <div className="space-y-2">
                    {sessionMissedPairs.map((pair, pairIdx) => (
                      <div
                        key={`${pair.term}-${pairIdx}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-3 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900">
                              {pair.term}
                            </span>
                            {pair.sectionLabel && (
                              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-indigo-700 ring-1 ring-indigo-200">
                                {pair.sectionLabel}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-slate-600">
                            {pair.description}
                          </p>
                        </div>
                        {firstTopicInDeck && pair.sectionId && (
                          <button
                            type="button"
                            onClick={() =>
                              onJumpToSection(firstTopicInDeck, pair.sectionId!)
                            }
                            className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            Ir a {pair.sectionLabel ?? "este apartado"} →
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : !isMatchOnlyPretest && missedPresentations.length > 0 ? (
                <div className="mt-6">
                  <p
                    className={`mb-2.5 text-xs font-bold uppercase tracking-wide ${
                      isPretest ? "text-indigo-700" : "text-rose-700"
                    }`}
                  >
                    {isPretest
                      ? `Apartados recomendados para prestar especial atención (${missedPresentations.length})`
                      : `Para reforzar (${missedPresentations.length})`}
                  </p>
                  <div className="space-y-2">
                    {missedPresentations.map((pres) => {
                      const target = resolveTheory(pres.item);
                      const card = pres.item.card;
                      return (
                        <div
                          key={card.id}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs ${
                            isPretest
                              ? "border-indigo-200 bg-indigo-50/50"
                              : "border-rose-200 bg-rose-50/50"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <span className="font-bold text-slate-900">
                              {card.topic}
                            </span>
                            <p className="mt-0.5 text-slate-600">
                              {pres.resolvedMcq?.prompt ?? card.prompt}
                            </p>
                          </div>
                          {target && (
                            <button
                              type="button"
                              onClick={() => {
                                flushPretestExposure();
                                onJumpToSection(target.topic, target.sectionId);
                              }}
                              className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                              {isPretest ? "Ir a este apartado →" : "Ver teoría →"}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : deck.length > 0 ? (
                <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
                  {isPretest
                    ? "¡Buena base previa! Haz una lectura rápida para afianzar los matices y luego practica el banco completo para registrarlo en FSRS."
                    : allFreePractice
                      ? "¡Muy bien! Este repaso libre refuerza el recuerdo sin distorsionar tus intervalos FSRS de hoy."
                      : "¡Excelente! FSRS ha actualizado los próximos intervalos de repaso y tu pronóstico de recuerdo."}
                </p>
              ) : null}
            </div>
          ) : currentCard && currentPres ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-7">
              {/* Card Badges + Subtle Report Button (NO semantic card.topic spoiler before answering!) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      currentCard.type === "mcq"
                        ? currentCard.isScenario
                          ? "bg-amber-100 text-amber-900"
                          : "bg-indigo-100 text-indigo-800"
                        : currentCard.type === "multi"
                          ? "bg-violet-100 text-violet-800"
                          : "bg-teal-100 text-teal-800"
                    }`}
                  >
                    {currentCard.type === "mcq"
                      ? currentCard.isScenario
                        ? "Caso práctico"
                        : "Opción única"
                      : currentCard.type === "multi"
                        ? currentCard.isScenario
                          ? "Caso práctico · Selección múltiple"
                          : "Selección múltiple"
                        : "Emparejar"}
                  </span>
                  {currentPres.resolvedMcq &&
                    currentPres.resolvedMcq.variantNumber > 0 && (
                      <span
                        className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-900"
                        title="Escenario distinto sobre el mismo concepto FSRS para comprobar transferencia real"
                      >
                        <AlertTriangle className="h-2.5 w-2.5" />
                        Variante de transferencia
                      </span>
                    )}
                  {currentPres.isFreePractice && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 sm:hidden">
                      Repaso libre
                    </span>
                  )}
                  {mode === "daily" &&
                    (currentItem.topic || currentItem.pack) && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {currentItem.topic
                          ? `${MODULES.find((m) => m.id === currentItem.topic!.courseId)?.shortName ?? currentItem.topic.courseId} · U${currentItem.topic.unitNumber} T${currentItem.topic.topicNumber}`
                          : `${MODULES.find((m) => m.id === currentItem.pack!.courseId)?.shortName ?? currentItem.pack!.courseId} · U${currentItem.pack!.unitNumber} Pack`}
                      </span>
                    )}
                  {currentItem.reason === "weak" && (
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                      Punto débil
                    </span>
                  )}
                  {/* Reveal semantic topic title ONLY AFTER answering to avoid answer spoilers */}
                  {answeredCurrent && (
                    <span className="text-xs font-medium text-slate-500">
                      {currentCard.topic}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onReportIssue({
                      topicId:
                        currentItem.topic?.id ??
                        currentItem.pack?.id ??
                        "unknown",
                      topicTitle:
                        currentItem.topic?.title ??
                        currentItem.pack?.title ??
                        "Pack",
                      cardId: currentCard.id,
                      cardPrompt:
                        currentPres.resolvedMcq?.prompt ?? currentCard.prompt,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-400 transition hover:bg-amber-50 hover:text-amber-700"
                  title="Reportar error o ambigüedad en esta pregunta"
                >
                  <Flag className="h-3 w-3" />
                  <span className="hidden sm:inline">Reportar</span>
                </button>
              </div>

              {/* Prompt */}
              <h2 className="mt-4 text-base font-bold leading-snug text-slate-950 sm:text-xl">
                {currentPres.resolvedMcq
                  ? currentPres.resolvedMcq.prompt
                  : currentCard.prompt}
              </h2>

              {/* Single-Choice MCQ */}
              {currentCard.type === "mcq" && currentPres.resolvedMcq && (
                <McqRunner
                  key={`${currentCard.id}-${index}-${runNonce}`}
                  options={currentPres.resolvedMcq.options}
                  correctIndex={currentPres.resolvedMcq.correctIndex}
                  explanation={currentPres.resolvedMcq.explanation}
                  optionRationales={currentPres.resolvedMcq.optionRationales}
                  intervals={currentPres.intervals}
                  stats={cardStats[currentCard.id]}
                  isPretest={isPretest}
                  isFreePractice={currentPres.isFreePractice}
                  onAutoMiss={handleAutoMiss}
                  onCommitGrade={handleCommitGrade}
                  onAdvanceUngraded={handleAdvanceUngraded}
                  onOpenTheory={
                    currentTheoryTarget
                      ? () =>
                          onJumpToSection(
                            currentTheoryTarget.topic,
                            currentTheoryTarget.sectionId,
                          )
                      : undefined
                  }
                  onAnswered={() => setAnsweredCurrent(true)}
                  isLast={index + 1 >= deck.length}
                />
              )}

              {/* Multi-Select Card */}
              {currentCard.type === "multi" && (
                <MultiSelectRunner
                  key={`${currentCard.id}-${index}-${runNonce}`}
                  card={currentCard}
                  intervals={currentPres.intervals}
                  stats={cardStats[currentCard.id]}
                  isPretest={isPretest}
                  isFreePractice={currentPres.isFreePractice}
                  onAutoMiss={handleAutoMiss}
                  onCommitGrade={handleCommitGrade}
                  onAdvanceUngraded={handleAdvanceUngraded}
                  onOpenTheory={
                    currentTheoryTarget
                      ? () =>
                          onJumpToSection(
                            currentTheoryTarget.topic,
                            currentTheoryTarget.sectionId,
                          )
                      : undefined
                  }
                  onAnswered={() => setAnsweredCurrent(true)}
                  isLast={index + 1 >= deck.length}
                />
              )}

              {/* Match Card */}
              {currentCard.type === "match" && (
                <MatchCardRunner
                  key={`${currentCard.id}-${index}-${runNonce}`}
                  card={currentCard}
                  intervals={currentPres.intervals}
                  stats={cardStats[currentCard.id]}
                  isPretest={isPretest}
                  isFreePractice={currentPres.isFreePractice}
                  onAutoMiss={() => handleAutoMiss()}
                  onCommitGrade={(g) => handleCommitGrade(g)}
                  onAdvanceUngraded={handleAdvanceUngraded}
                  onOpenTheory={
                    currentTheoryTarget
                      ? () =>
                          onJumpToSection(
                            currentTheoryTarget.topic,
                            currentTheoryTarget.sectionId,
                          )
                      : undefined
                  }
                  onAnswered={() => setAnsweredCurrent(true)}
                  isLast={index + 1 >= deck.length}
                />
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
