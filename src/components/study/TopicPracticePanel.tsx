"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Flag,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { MODULES } from "@/data/modules";
import {
  previewCardIntervals,
  type StudyGrade,
  type StudyProgressStore,
} from "@/lib/study-srs";
import type {
  StudyCard,
  StudyMatchCard,
  StudyMultiSelectCard,
  StudyTopic,
} from "@/types/study";
import type { ReportTarget } from "./ReportIssueModal";

export interface PracticeQueueItem {
  topic: StudyTopic;
  card: StudyCard;
  reason?: "weak" | "due" | "new";
}

interface TopicPracticeModalProps {
  items: PracticeQueueItem[];
  store: StudyProgressStore;
  mode: "topic" | "daily";
  title: string;
  onGradeCard: (cardId: string, grade: StudyGrade) => void;
  onJumpToSection: (topic: StudyTopic, sectionId: string) => void;
  onReportIssue: (target: ReportTarget) => void;
  onClose: () => void;
}

type FilterMode = "all" | "mcq" | "scenario" | "multi" | "match";

function shuffleIndices(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (length > 1 && arr.every((v, idx) => v === idx)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

/* -------------------------------------------------------------------------- */
/* Multi-Select Runner                                                        */
/* -------------------------------------------------------------------------- */

function MultiSelectRunner({
  card,
  intervals,
  onAutoMiss,
  onCommitGrade,
  onAdvanceAfterMiss,
  onOpenTheory,
  isLast,
}: {
  card: StudyMultiSelectCard;
  intervals: Record<StudyGrade, string>;
  onAutoMiss: () => void;
  onCommitGrade: (grade: StudyGrade) => void;
  onAdvanceAfterMiss: () => void;
  onOpenTheory: () => void;
  isLast: boolean;
}) {
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [submitted, setSubmitted] = useState(false);

  const correctSet = useMemo(
    () => new Set(card.correctIndices),
    [card.correctIndices],
  );

  const toggle = (idx: number) => {
    if (submitted) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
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
    const exact =
      selected.size === correctSet.size &&
      Array.from(correctSet).every((i) => selected.has(i));
    if (!exact) {
      onAutoMiss();
    }
  };

  return (
    <div className="mt-4 space-y-3">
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
        {card.options.map((opt, idx) => {
          const isPicked = selected.has(idx);
          const isCorrect = correctSet.has(idx);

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

          const rationale = card.optionRationales?.[idx];

          return (
            <button
              key={idx}
              type="button"
              disabled={submitted}
              onClick={() => toggle(idx)}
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
          <div
            className={`rounded-xl border p-4 text-sm leading-relaxed ${
              isExactMatch
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                : "border-rose-200 bg-rose-50/70 text-rose-950"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">
                {isExactMatch
                  ? "¡Exacto! ¿Qué tan fácil te resultó recordarlo?"
                  : "Incompleto o con errores — programada para mañana (1 día):"}
              </p>
              <button
                type="button"
                onClick={onOpenTheory}
                className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2 opacity-80 hover:opacity-100"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Ver teoría</span>
              </button>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">
              {card.explanation}
            </p>
          </div>

          {isExactMatch ? (
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onCommitGrade(2)}
                className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-center transition hover:bg-amber-100"
              >
                <div className="text-xs font-bold text-amber-900">Difícil</div>
                <div className="text-[10px] text-amber-700">{intervals[2]}</div>
              </button>
              <button
                type="button"
                onClick={() => onCommitGrade(3)}
                className="rounded-xl bg-emerald-600 px-3 py-2.5 text-center text-white transition hover:bg-emerald-700"
              >
                <div className="text-xs font-bold">Bien</div>
                <div className="text-[10px] text-emerald-100">
                  {intervals[3]}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onCommitGrade(4)}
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
                onClick={onAdvanceAfterMiss}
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
/* Match Card Runner                                                          */
/* -------------------------------------------------------------------------- */

function MatchCardRunner({
  card,
  intervals,
  onCommitGrade,
  onOpenTheory,
}: {
  card: StudyMatchCard;
  intervals: Record<StudyGrade, string>;
  onCommitGrade: (grade: StudyGrade) => void;
  onOpenTheory: () => void;
}) {
  const [rightOrder] = useState<number[]>(() =>
    shuffleIndices(card.pairs.length),
  );
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(() => new Set());
  const [wrongPair, setWrongPair] = useState<{
    left: number;
    right: number;
  } | null>(null);
  const [mistakes, setMistakes] = useState<number>(0);

  const attemptPair = (leftIdx: number, rightOrigIdx: number) => {
    if (leftIdx === rightOrigIdx) {
      setMatched((prev) => {
        const next = new Set(prev);
        next.add(leftIdx);
        return next;
      });
      setSelectedLeft(null);
      setSelectedRight(null);
      setWrongPair(null);
    } else {
      setMistakes((m) => m + 1);
      setWrongPair({ left: leftIdx, right: rightOrigIdx });
      setTimeout(() => {
        setWrongPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 650);
    }
  };

  const handleClickLeft = (leftIdx: number) => {
    if (matched.has(leftIdx) || wrongPair) return;
    if (selectedRight !== null) {
      attemptPair(leftIdx, selectedRight);
    } else {
      setSelectedLeft((cur) => (cur === leftIdx ? null : leftIdx));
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
  const recommendedGrade: StudyGrade =
    mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;

  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Toca un <strong>término</strong> a la izquierda y luego su{" "}
          <strong>descripción</strong> a la derecha.
        </span>
        <span className="font-mono font-semibold text-slate-700">
          {matched.size}/{card.pairs.length} emparejados · {mistakes}{" "}
          {mistakes === 1 ? "fallo" : "fallos"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Término
          </p>
          {card.pairs.map((p, idx) => {
            const isMatched = matched.has(idx);
            const isSelected = selectedLeft === idx;
            const isWrong = wrongPair?.left === idx;

            let cls =
              "border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50";
            if (isMatched) {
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
                onClick={() => handleClickLeft(idx)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition sm:text-sm ${cls}`}
              >
                <span>{p.term}</span>
                {isMatched && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Descripción / Idea clave
          </p>
          {rightOrder.map((origIdx) => {
            const p = card.pairs[origIdx];
            const isMatched = matched.has(origIdx);
            const isSelected = selectedRight === origIdx;
            const isWrong = wrongPair?.right === origIdx;

            let cls =
              "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50";
            if (isMatched) {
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
                {isMatched && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                )}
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
                : "border-amber-200 bg-amber-50/70 text-amber-950"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong>
                {mistakes === 0
                  ? "¡Todos emparejados a la primera!"
                  : `¡Completado con ${mistakes} ${mistakes === 1 ? "fallo" : "fallos"}!`}
              </strong>
              <button
                type="button"
                onClick={onOpenTheory}
                className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2 opacity-80 hover:opacity-100"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Ver teoría</span>
              </button>
            </div>
            <p className="mt-1">
              Califica qué tan seguro te sentiste para que FSRS programe el
              próximo repaso de este bloque.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                [
                  1,
                  "Otra vez",
                  "border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100",
                ],
                [
                  2,
                  "Difícil",
                  "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100",
                ],
                [
                  3,
                  "Bien",
                  "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100",
                ],
                [
                  4,
                  "Fácil",
                  "border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100",
                ],
              ] as const
            ).map(([grade, label, style]) => {
              const isRec = grade === recommendedGrade;
              return (
                <button
                  key={grade}
                  type="button"
                  onClick={() => onCommitGrade(grade)}
                  className={`rounded-xl border px-3 py-2.5 text-center transition ${style} ${
                    isRec ? "ring-2 ring-slate-900/20" : ""
                  }`}
                >
                  <div className="text-xs font-bold">
                    {label}
                    {isRec ? " ★" : ""}
                  </div>
                  <div className="text-[10px] opacity-80">
                    {intervals[grade]}
                  </div>
                </button>
              );
            })}
          </div>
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
  mode,
  title,
  onGradeCard,
  onJumpToSection,
  onReportIssue,
  onClose,
}: TopicPracticeModalProps) {
  const [sessionItems, setSessionItems] = useState<PracticeQueueItem[]>(items);
  const [filter, setFilter] = useState<FilterMode>("all");
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [results, setResults] = useState<Record<string, StudyGrade>>({});
  const [finished, setFinished] = useState(false);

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

  const deck = useMemo(() => {
    if (filter === "all") return sessionItems;
    if (filter === "scenario") {
      return sessionItems.filter(
        (i) =>
          (i.card.type === "mcq" || i.card.type === "multi") &&
          i.card.isScenario,
      );
    }
    return sessionItems.filter((item) => item.card.type === filter);
  }, [sessionItems, filter]);

  const currentItem = deck[index];
  const currentCard = currentItem?.card;

  const intervals = useMemo(() => {
    if (!currentCard) return null;
    return previewCardIntervals(store, currentCard.id);
  }, [store, currentCard]);

  const handleChangeFilter = (next: FilterMode) => {
    setFilter(next);
    setIndex(0);
    setSelectedOption(null);
    setResults({});
    setFinished(false);
  };

  const handleRestart = () => {
    setSessionItems(items);
    setIndex(0);
    setSelectedOption(null);
    setResults({});
    setFinished(false);
  };

  const advance = () => {
    if (index + 1 >= deck.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelectedOption(null);
    }
  };

  const handleSelectMcq = (optIdx: number) => {
    if (!currentCard || currentCard.type !== "mcq" || selectedOption !== null) {
      return;
    }
    setSelectedOption(optIdx);
    const isCorrect = optIdx === currentCard.correctIndex;
    if (!isCorrect) {
      onGradeCard(currentCard.id, 1);
      setResults((prev) => ({ ...prev, [currentCard.id]: 1 }));
    }
  };

  const handleAutoMiss = () => {
    if (!currentCard) return;
    onGradeCard(currentCard.id, 1);
    setResults((prev) => ({ ...prev, [currentCard.id]: 1 }));
  };

  const handleCommitGrade = (grade: StudyGrade) => {
    if (!currentCard) return;
    onGradeCard(currentCard.id, grade);
    setResults((prev) => ({ ...prev, [currentCard.id]: grade }));
    advance();
  };

  const counts = {
    all: sessionItems.length,
    mcq: sessionItems.filter((i) => i.card.type === "mcq").length,
    scenario: sessionItems.filter(
      (i) =>
        (i.card.type === "mcq" || i.card.type === "multi") && i.card.isScenario,
    ).length,
    multi: sessionItems.filter((i) => i.card.type === "multi").length,
    match: sessionItems.filter((i) => i.card.type === "match").length,
  };

  const filterButtons: Array<{ key: FilterMode; label: string }> = [
    { key: "all", label: `Todas (${counts.all})` },
    ...(counts.mcq > 0
      ? [{ key: "mcq" as const, label: `Opción única (${counts.mcq})` }]
      : []),
    ...(counts.multi > 0
      ? [{ key: "multi" as const, label: `Selección múltiple (${counts.multi})` }]
      : []),
    ...(counts.scenario > 0
      ? [{ key: "scenario" as const, label: `Casos (${counts.scenario})` }]
      : []),
    ...(counts.match > 0
      ? [{ key: "match" as const, label: `Emparejar (${counts.match})` }]
      : []),
  ];

  const passedCount = Object.values(results).filter((g) => g >= 2).length;
  const missedItems = deck.filter((item) => results[item.card.id] === 1);
  const progressPct =
    deck.length === 0
      ? 100
      : finished
        ? 100
        : Math.round(((index + (selectedOption !== null ? 1 : 0)) / deck.length) * 100);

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
            <Sparkles className="h-4 w-4 shrink-0 text-red-600" />
            <span className="truncate text-sm font-bold text-slate-900">
              {title}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {!finished && deck.length > 0 && (
              <span className="font-mono text-xs font-bold text-slate-600">
                {index + 1} / {deck.length}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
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
            className="h-full bg-red-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Scrollable Centered Question Stage */}
      <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-3xl space-y-4">
          {/* Format Filter Pills (when multiple formats exist in topic mode) */}
          {mode === "topic" && filterButtons.length > 2 && !finished && (
            <div className="flex flex-wrap gap-1.5">
              {filterButtons.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleChangeFilter(key)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    filter === key
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {/* Finished Screen */}
          {finished || deck.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Sesión guardada en FSRS
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-slate-950">
                    {deck.length === 0
                      ? "No hay tarjetas en esta cola"
                      : `Superadas: ${passedCount} / ${deck.length} (${Math.round((passedCount / Math.max(1, deck.length)) * 100)} %)`}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Practicar de nuevo</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    <span>Volver al estudio</span>
                  </button>
                </div>
              </div>

              {missedItems.length > 0 ? (
                <div className="mt-6">
                  <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-rose-700">
                    Programadas para mañana ({missedItems.length})
                  </p>
                  <div className="space-y-2">
                    {missedItems.map(({ topic, card }) => (
                      <div
                        key={card.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/50 px-4 py-3 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-slate-900">
                            {card.topic}
                          </span>
                          <p className="mt-0.5 text-slate-600">{card.prompt}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onJumpToSection(topic, card.sectionId)}
                          className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          Ver teoría →
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : deck.length > 0 ? (
                <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
                  ¡Excelente! FSRS ha actualizado los próximos intervalos de
                  repaso y tu porcentaje de dominio.
                </p>
              ) : null}
            </div>
          ) : currentCard && intervals ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-7">
              {/* Card Badges + Subtle Report Button */}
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
                  {mode === "daily" && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {MODULES.find((m) => m.id === currentItem.topic.courseId)
                        ?.shortName ?? currentItem.topic.courseId}{" "}
                      · U{currentItem.topic.unitNumber} T
                      {currentItem.topic.topicNumber}
                    </span>
                  )}
                  {currentItem.reason === "weak" && (
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                      Punto débil
                    </span>
                  )}
                  <span className="text-xs font-medium text-slate-500">
                    {currentCard.topic}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onReportIssue({
                      topicId: currentItem.topic.id,
                      topicTitle: currentItem.topic.title,
                      cardId: currentCard.id,
                      cardPrompt: currentCard.prompt,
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
                {currentCard.prompt}
              </h2>

              {/* Single-Choice MCQ */}
              {currentCard.type === "mcq" && (
                <div className="mt-5 space-y-2.5">
                  {currentCard.options.map((opt, idx) => {
                    const answered = selectedOption !== null;
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === currentCard.correctIndex;

                    let btnStyle =
                      "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50";
                    if (answered) {
                      if (isCorrect) {
                        btnStyle =
                          "border-emerald-400 bg-emerald-50 text-emerald-950 font-semibold";
                      } else if (isSelected && !isCorrect) {
                        btnStyle = "border-rose-400 bg-rose-50 text-rose-950";
                      } else {
                        btnStyle =
                          "border-slate-200 bg-slate-50/50 text-slate-400";
                      }
                    }

                    const letter = String.fromCharCode(65 + idx);
                    const rationale = currentCard.optionRationales?.[idx];
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={answered}
                        onClick={() => handleSelectMcq(idx)}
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

                  {selectedOption !== null && (
                    <div className="mt-4 space-y-3">
                      <div
                        className={`rounded-xl border p-4 text-sm leading-relaxed ${
                          selectedOption === currentCard.correctIndex
                            ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                            : "border-rose-200 bg-rose-50/70 text-rose-950"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-bold">
                            {selectedOption === currentCard.correctIndex
                              ? "¡Correcto! ¿Qué tan fácil te resultó recordarlo?"
                              : "Incorrecto — programada de nuevo para mañana (1 día):"}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              onJumpToSection(
                                currentItem.topic,
                                currentCard.sectionId,
                              )
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2 opacity-80 hover:opacity-100"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>Ver teoría</span>
                          </button>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">
                          {currentCard.explanation}
                        </p>
                      </div>

                      {selectedOption === currentCard.correctIndex ? (
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => handleCommitGrade(2)}
                            className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-center transition hover:bg-amber-100"
                          >
                            <div className="text-xs font-bold text-amber-900">
                              Difícil
                            </div>
                            <div className="text-[10px] text-amber-700">
                              {intervals[2]}
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCommitGrade(3)}
                            className="rounded-xl bg-emerald-600 px-3 py-2.5 text-center text-white transition hover:bg-emerald-700"
                          >
                            <div className="text-xs font-bold">Bien</div>
                            <div className="text-[10px] text-emerald-100">
                              {intervals[3]}
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCommitGrade(4)}
                            className="rounded-xl border border-sky-300 bg-sky-50 px-3 py-2.5 text-center transition hover:bg-sky-100"
                          >
                            <div className="text-xs font-bold text-sky-900">
                              Fácil
                            </div>
                            <div className="text-[10px] text-sky-700">
                              {intervals[4]}
                            </div>
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={advance}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                          >
                            <span>
                              {index + 1 >= deck.length
                                ? "Ver resultado"
                                : "Siguiente tarjeta"}
                            </span>
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Multi-Select Card */}
              {currentCard.type === "multi" && (
                <MultiSelectRunner
                  key={currentCard.id}
                  card={currentCard}
                  intervals={intervals}
                  onAutoMiss={handleAutoMiss}
                  onCommitGrade={handleCommitGrade}
                  onAdvanceAfterMiss={advance}
                  onOpenTheory={() =>
                    onJumpToSection(currentItem.topic, currentCard.sectionId)
                  }
                  isLast={index + 1 >= deck.length}
                />
              )}

              {/* Match Card */}
              {currentCard.type === "match" && (
                <MatchCardRunner
                  key={currentCard.id}
                  card={currentCard}
                  intervals={intervals}
                  onCommitGrade={handleCommitGrade}
                  onOpenTheory={() =>
                    onJumpToSection(currentItem.topic, currentCard.sectionId)
                  }
                />
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
