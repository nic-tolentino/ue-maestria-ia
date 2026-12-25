"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  RotateCcw,
  Shuffle,
  X,
  XCircle,
} from "lucide-react";
import {
  saveCachedConceptRun,
  type CachedConceptRun,
  type ConceptQuizAnswerRecord,
  type ConceptQuizQuestion,
} from "@/lib/study-srs";
import type { StudyTopic } from "@/types/study";

interface ConceptQuizModalProps {
  /** Primary topic (single-topic diagnostic/revision) or fallback */
  topic?: StudyTopic;
  /** Optional list of topics when running a cross-topic Unit Rapid Revision */
  topics?: StudyTopic[];
  /** Storage cache key ID (e.g. topic.id or "unit-ml-5") */
  cacheKeyId: string;
  mode: "diagnostic" | "rapid-revision";
  scopeId: string; // "topic" | "unit" | sectionId
  title: string;
  questions: ConceptQuizQuestion[];
  /** Optional: open directly in summary view for a previously cached run */
  initialCachedRun?: CachedConceptRun | null;
  onRetryMissed?: (missedTerms: string[]) => void;
  onRestartFull: () => void;
  onJumpToSection: (topic: StudyTopic, sectionId: string) => void;
  onSavedRun?: (run: CachedConceptRun) => void;
  onClose: () => void;
}

interface ApartadoGroup {
  groupKey: string;
  targetTopic?: StudyTopic;
  sectionId: string;
  sectionLabel: string;
  sectionTitle: string;
  sectionOrder: number;
  records: ConceptQuizAnswerRecord[];
  correctCount: number;
  missedCount: number;
}

export function ConceptQuizModal({
  topic,
  topics,
  cacheKeyId,
  mode,
  scopeId,
  title,
  questions,
  initialCachedRun,
  onRetryMissed,
  onRestartFull,
  onJumpToSection,
  onSavedRun,
  onClose,
}: ConceptQuizModalProps) {
  const isRapidRevision = mode === "rapid-revision";
  const allTopics = useMemo(
    () => (topics && topics.length > 0 ? topics : topic ? [topic] : []),
    [topics, topic],
  );

  const [index, setIndex] = useState(0);
  const [records, setRecords] = useState<ConceptQuizAnswerRecord[]>(
    () => initialCachedRun?.records ?? [],
  );
  const [finished, setFinished] = useState<boolean>(() =>
    Boolean(initialCachedRun),
  );
  // Only used in rapid-revision mode to pause and reveal feedback before advancing
  const [pendingRecord, setPendingRecord] =
    useState<ConceptQuizAnswerRecord | null>(null);
  const [showCorrectInSummary, setShowCorrectInSummary] = useState(false);

  const currentQuestion = questions[index];

  // Lock background scroll & support Escape / Enter shortcuts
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

  const finishRun = (finalRecords: ConceptQuizAnswerRecord[]) => {
    const correct = finalRecords.filter((r) => r.isCorrect).length;
    const cached: CachedConceptRun = {
      mode,
      scopeId,
      title,
      completedAt: new Date().toISOString(),
      total: finalRecords.length,
      correct,
      records: finalRecords,
    };
    saveCachedConceptRun(cacheKeyId, cached);
    onSavedRun?.(cached);
    setFinished(true);
  };

  const handleSelectOption = (selectedTerm: string | null) => {
    if (!currentQuestion || pendingRecord) return;

    const record: ConceptQuizAnswerRecord = {
      questionId: currentQuestion.id,
      term: currentQuestion.term,
      description: currentQuestion.description,
      topicId: currentQuestion.topicId ?? topic?.id,
      sectionId: currentQuestion.sectionId,
      sectionLabel: currentQuestion.sectionLabel,
      sectionOrder: currentQuestion.sectionOrder,
      selectedTerm,
      isCorrect: selectedTerm === currentQuestion.term,
    };

    if (isRapidRevision) {
      // Pause to reveal immediate feedback in revision mode
      setPendingRecord(record);
    } else {
      // Instant advance in diagnostic mode (deferred summary at the end, zero leakage)
      const nextRecords = [...records, record];
      setRecords(nextRecords);
      if (index + 1 >= questions.length) {
        finishRun(nextRecords);
      } else {
        setIndex((i) => i + 1);
      }
    }
  };

  const handleAdvanceRevision = () => {
    if (!pendingRecord) return;
    const nextRecords = [...records, pendingRecord];
    setRecords(nextRecords);
    setPendingRecord(null);
    if (index + 1 >= questions.length) {
      finishRun(nextRecords);
    } else {
      setIndex((i) => i + 1);
    }
  };

  // Enter key advances when paused on rapid-revision feedback
  useEffect(() => {
    if (!pendingRecord) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleAdvanceRevision();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Group summary results cleanly by Tema + Apartado in syllabus order
  const groupedByApartado = useMemo<ApartadoGroup[]>(() => {
    const map = new Map<string, ApartadoGroup>();
    const isMultiTopic = allTopics.length > 1;
    for (const r of records) {
      const resolvedTopic =
        (r.topicId ? allTopics.find((t) => t.id === r.topicId) : undefined) ??
        topic ??
        allTopics[0];
      const groupKey = `${resolvedTopic?.id ?? "unknown"}:${r.sectionId}`;
      let group = map.get(groupKey);
      if (!group) {
        const sec = resolvedTopic?.sections.find((s) => s.id === r.sectionId);
        const secPart = sec
          ? `Apartado ${sec.number}`
          : r.sectionId === "glosario"
            ? "Glosario"
            : r.sectionLabel;
        const label =
          isMultiTopic && resolvedTopic
            ? `Tema ${resolvedTopic.topicNumber} · ${secPart}`
            : secPart;
        group = {
          groupKey,
          targetTopic: resolvedTopic,
          sectionId: r.sectionId,
          sectionLabel: label,
          sectionTitle:
            sec?.title ??
            (r.sectionId === "glosario" ? "Glosario rápido del tema" : ""),
          sectionOrder: r.sectionOrder,
          records: [],
          correctCount: 0,
          missedCount: 0,
        };
        map.set(groupKey, group);
      }
      group.records.push(r);
      if (r.isCorrect) group.correctCount += 1;
      else group.missedCount += 1;
    }
    return Array.from(map.values()).sort(
      (a, b) => a.sectionOrder - b.sectionOrder,
    );
  }, [records, allTopics, topic]);

  const totalCount = finished ? records.length : questions.length;
  const correctCount = records.filter((r) => r.isCorrect).length;
  const missedRecords = records.filter((r) => !r.isCorrect);
  const progressPct =
    totalCount === 0
      ? 100
      : finished
        ? 100
        : Math.round(
            ((index + (pendingRecord ? 1 : 0)) / Math.max(1, questions.length)) *
              100,
          );

  const missedGroups = groupedByApartado.filter((g) => g.missedCount > 0);
  const perfectGroups = groupedByApartado.filter((g) => g.missedCount === 0);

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
            {isRapidRevision ? (
              <Shuffle className="h-4 w-4 shrink-0 text-teal-600" />
            ) : (
              <Compass className="h-4 w-4 shrink-0 text-indigo-600" />
            )}
            <span className="truncate text-sm font-bold text-slate-900">
              {title}
            </span>
            <span
              className={`hidden rounded-full px-2 py-0.5 text-[10px] font-bold sm:inline ${
                isRapidRevision
                  ? "bg-teal-100 text-teal-900"
                  : "bg-indigo-100 text-indigo-800"
              }`}
            >
              Sin impacto en FSRS
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {!finished && questions.length > 0 && (
              <span className="font-mono text-xs font-bold text-slate-600">
                {index + 1} / {questions.length}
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

        {/* Progress Bar */}
        <div className="h-1 w-full bg-slate-100">
          <div
            className={`h-full transition-all duration-300 ${
              isRapidRevision ? "bg-teal-600" : "bg-indigo-600"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Scrollable Stage */}
      <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-3xl space-y-4">
          {finished || !currentQuestion ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {isRapidRevision
                      ? "Repaso exprés guardado · Sin impacto en FSRS"
                      : "Diagnóstico completado · Sin impacto en FSRS"}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-slate-950">
                    {totalCount === 0
                      ? "Sin conceptos disponibles"
                      : `Aciertos: ${correctCount} / ${totalCount} (${Math.round((correctCount / Math.max(1, totalCount)) * 100)} %)`}
                  </h3>
                  {initialCachedRun && (
                    <p className="mt-1 text-xs text-slate-500">
                      Resumen guardado de tu último intento · puedes volver a
                      abrirlo en cualquier momento mientras estudias.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {missedRecords.length > 0 && onRetryMissed && (
                    <button
                      type="button"
                      onClick={() =>
                        onRetryMissed(missedRecords.map((r) => r.term))
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-950 transition hover:bg-amber-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Repasar fallados ({missedRecords.length})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onRestartFull}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Repetir todo</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    <span>
                      {allTopics.length > 1
                        ? "Volver a la unidad"
                        : "Volver al tema"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Apartado-sorted Focus Breakdown (Missed / Unknown Concepts) */}
              {missedGroups.length > 0 ? (
                <div className="mt-6 space-y-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-rose-700">
                    Por reforzar · ordenado por apartado ({missedRecords.length}{" "}
                    {missedRecords.length === 1 ? "concepto" : "conceptos"})
                  </p>

                  {missedGroups.map((group) => {
                    const groupMissed = group.records.filter(
                      (r) => !r.isCorrect,
                    );
                    return (
                      <div
                        key={group.groupKey}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-4 py-2.5">
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-slate-900">
                              {group.sectionLabel}
                              {group.sectionTitle
                                ? ` · ${group.sectionTitle}`
                                : ""}
                            </span>
                            <span className="ml-2 font-mono text-[11px] font-semibold text-rose-700">
                              {group.correctCount}/{group.records.length}{" "}
                              acertados
                            </span>
                          </div>
                          {group.targetTopic && (
                            <button
                              type="button"
                              onClick={() =>
                                onJumpToSection(
                                  group.targetTopic!,
                                  group.sectionId,
                                )
                              }
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 transition hover:bg-indigo-100"
                            >
                              <BookOpen className="h-3 w-3" />
                              <span>Estudiar {group.sectionLabel} →</span>
                            </button>
                          )}
                        </div>

                        <div className="divide-y divide-slate-200/70">
                          {groupMissed.map((item) => (
                            <div
                              key={item.questionId}
                              className="px-4 py-3 text-xs"
                            >
                              <p className="leading-relaxed text-slate-700">
                                {item.description}
                              </p>
                              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                                <span className="inline-flex items-center gap-1 font-bold text-emerald-800">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                  Correcta: {item.term}
                                </span>
                                <span className="inline-flex items-center gap-1 text-rose-700">
                                  <XCircle className="h-3.5 w-3.5 text-rose-500" />
                                  {item.selectedTerm
                                    ? `Elegiste: ${item.selectedTerm}`
                                    : "Marcaste: No lo sé"}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : totalCount > 0 ? (
                <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-950">
                  ¡Pleno! Identificaste todos los conceptos sin fallos. Puedes
                  pasar directamente a afianzar los matices o practicar los
                  casos prácticos en FSRS.
                </div>
              ) : null}

              {/* Clean collapsible summary of mastered concepts */}
              {correctCount > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCorrectInSummary((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>
                      {showCorrectInSummary ? "Ocultar" : "Ver"} conceptos
                      acertados ({correctCount})
                      {perfectGroups.length > 0 &&
                      groupedByApartado.length > 1
                        ? ` · ${perfectGroups.map((g) => g.sectionLabel).join(", ")} al 100 %`
                        : ""}
                    </span>
                  </button>

                  {showCorrectInSummary && (
                    <div className="mt-3 space-y-2">
                      {groupedByApartado
                        .filter((g) => g.correctCount > 0)
                        .map((group) => (
                          <div
                            key={`ok-${group.groupKey}`}
                            className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3 text-xs"
                          >
                            <p className="mb-1.5 font-bold text-emerald-950">
                              {group.sectionLabel}
                              {group.sectionTitle
                                ? ` · ${group.sectionTitle}`
                                : ""}
                            </p>
                            <ul className="space-y-1.5">
                              {group.records
                                .filter((r) => r.isCorrect)
                                .map((r) => (
                                  <li
                                    key={r.questionId}
                                    className="text-slate-700"
                                  >
                                    <strong className="text-emerald-900">
                                      {r.term}:
                                    </strong>{" "}
                                    {r.description}
                                  </li>
                                ))}
                            </ul>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isRapidRevision
                      ? "bg-teal-100 text-teal-900"
                      : "bg-indigo-100 text-indigo-800"
                  }`}
                >
                  {isRapidRevision
                    ? "Repaso exprés · Identifica el concepto"
                    : "Diagnóstico · Identifica el concepto"}
                </span>
                <span className="text-xs text-slate-500">
                  {isRapidRevision
                    ? "Verás la corrección al instante"
                    : "Avanza al instante · resumen al final"}
                </span>
              </div>

              {/* Description Prompt (forces reading & recall before scanning options) */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  ¿A qué concepto corresponde esta definición?
                </p>
                <h2 className="mt-1.5 text-base font-bold leading-snug text-slate-950 sm:text-lg">
                  {currentQuestion.description}
                </h2>
              </div>

              {/* Full Term Bank (none cross off across questions!) */}
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {currentQuestion.options.map((termOption) => {
                  let cls =
                    "border-slate-200 bg-white text-slate-900 hover:border-indigo-300 hover:bg-indigo-50/60";
                  let icon: React.ReactNode = null;

                  if (pendingRecord) {
                    const isRightTerm = termOption === currentQuestion.term;
                    const isChosen = termOption === pendingRecord.selectedTerm;
                    if (isRightTerm) {
                      cls =
                        "border-emerald-400 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200";
                      icon = (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      );
                    } else if (isChosen) {
                      cls = "border-rose-400 bg-rose-50 text-rose-950";
                      icon = (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      );
                    } else {
                      cls =
                        "border-slate-200 bg-slate-50/60 text-slate-400 opacity-70";
                    }
                  }

                  return (
                    <button
                      key={termOption}
                      type="button"
                      disabled={Boolean(pendingRecord)}
                      onClick={() => handleSelectOption(termOption)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-xs font-bold transition sm:text-sm ${cls}`}
                    >
                      <span>{termOption}</span>
                      {icon}
                    </button>
                  );
                })}
              </div>

              {/* "No lo sé" action (active before answering) */}
              {!pendingRecord && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[11px] text-slate-400">
                    Las opciones no se tachan entre preguntas para evitar
                    aciertos por descarte.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectOption(null)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>No lo sé</span>
                  </button>
                </div>
              )}

              {/* Immediate Feedback Pause Bar (Repaso exprés only) */}
              {pendingRecord && (
                <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                  <div
                    className={`rounded-xl border p-3.5 text-xs sm:text-sm ${
                      pendingRecord.isCorrect
                        ? "border-emerald-200 bg-emerald-50/80 text-emerald-950"
                        : "border-rose-200 bg-rose-50/80 text-rose-950"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong>
                        {pendingRecord.isCorrect
                          ? "¡Correcto!"
                          : pendingRecord.selectedTerm
                            ? `No exacto · la respuesta es: ${pendingRecord.term}`
                            : `Respuesta correcta: ${pendingRecord.term}`}
                      </strong>
                      <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold text-slate-700 ring-1 ring-slate-200">
                        {pendingRecord.sectionLabel}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleAdvanceRevision}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
                    >
                      <span>
                        {index + 1 >= questions.length
                          ? "Ver resumen por apartado"
                          : "Siguiente concepto"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
