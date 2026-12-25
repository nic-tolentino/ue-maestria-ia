"use client";

import { useEffect } from "react";
import { Brain, Calendar, Sparkles, TrendingUp, X } from "lucide-react";
import { getCourseExamInfo } from "@/lib/study-srs";

interface FsrsInfoModalProps {
  courseId?: string;
  onClose: () => void;
}

export function FsrsInfoModal({ courseId, onClose }: FsrsInfoModalProps) {
  const examInfo = getCourseExamInfo(courseId);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const target = examInfo.targetStabilityDays;
  const pctAt = (s: number) =>
    Math.min(
      100,
      Math.round((Math.log(1 + s) / Math.log(1 + target)) * 100),
    );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Cómo funciona FSRS y el porcentaje de dominio"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-950">
                ¿Qué es FSRS y qué significa el %?
              </h2>
              <p className="text-xs text-slate-500">
                Adaptado a los días que faltan hasta tu examen final
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
          <p>
            <strong className="text-slate-900">
              FSRS (Free Spaced Repetition Scheduler)
            </strong>{" "}
            calcula cuándo estás a punto de olvidar cada concepto (al caer por
            debajo del 90 % de retención) y te programa un repaso justo antes de
            que ocurra.
          </p>

          {/* Exam-aware target banner */}
          <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs text-indigo-950">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <div>
              <strong>
                Objetivo dinámico según la fecha de examen (
                {examInfo.examDateLabelEs})
              </strong>
              <p className="mt-0.5 leading-relaxed text-indigo-900">
                {examInfo.daysUntilExam > 0 ? (
                  <>
                    Faltan <strong>{examInfo.daysUntilExam} días</strong> para
                    el examen, así que el 100 % exige alcanzar una estabilidad
                    de <strong>{target} días</strong> (mínimo 21 días conforme
                    se acerca la fecha). Si hoy logras 50 días de estabilidad,
                    FSRS te programará un último repaso rápido ~50 días después
                    para superar los {target} días y llegar al examen sin
                    olvidarlo.
                  </>
                ) : (
                  <>
                    El 100 % exige mantener una estabilidad sólida de al menos{" "}
                    <strong>{target} días</strong> de retención continua.
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
            <strong>¿Por qué un 6/6 perfecto hoy marca ~{pctAt(2.5)} %?</strong>
            <p className="mt-1 leading-relaxed text-amber-900">
              Acertar una pregunta justo después de leer el resumen demuestra{" "}
              <strong>memoria a corto plazo</strong>, pero aún no garantiza que
              la recordarás en el examen. El % combina{" "}
              <em>probabilidad de recuerdo hoy</em> ×{" "}
              <em>estabilidad frente a los días que faltan para el examen</em>.
            </p>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
              <TrendingUp className="h-3.5 w-3.5 text-indigo-600" />
              <span>Cómo sube tu dominio con cada repaso espaciado</span>
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/40 px-3 py-2">
                <div>
                  <strong className="text-amber-950">
                    1º acierto hoy (Aprendiendo)
                  </strong>
                  <p className="text-slate-600">
                    Estabilidad inicial ~2–3 días · volverá esta semana
                  </p>
                </div>
                <span className="shrink-0 font-mono font-bold text-amber-900">
                  ~{pctAt(2.5)} %
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2">
                <div>
                  <strong className="text-sky-950">
                    2º acierto tras ~3 días (Consolidando)
                  </strong>
                  <p className="text-slate-600">
                    Recordarlo sin releer sube la estabilidad a ~14 días
                  </p>
                </div>
                <span className="shrink-0 font-mono font-bold text-sky-900">
                  ~{pctAt(14)} %
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2">
                <div>
                  <strong className="text-emerald-950">
                    3º acierto tras ~2 semanas (Dominado)
                  </strong>
                  <p className="text-slate-600">
                    Estabilidad ~50 días · FSRS programará 1 repaso extra antes
                    del examen si aún faltan meses
                  </p>
                </div>
                <span className="shrink-0 font-mono font-bold text-emerald-900">
                  ~{pctAt(50)} %
                </span>
              </div>
              {target > 55 && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2">
                  <div>
                    <strong className="text-emerald-950">
                      4º acierto tras ~6–7 semanas (Listo para el examen)
                    </strong>
                    <p className="text-slate-600">
                      Estabilidad &gt; {target} días · cubre hasta el{" "}
                      {examInfo.examDateLabelEs}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono font-bold text-emerald-900">
                    100 %
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <p>
              Si pasan semanas sin repasar un tema, el porcentaje bajará
              suavemente junto con tu probabilidad real de recuerdo para
              avisarte antes de olvidarlo.
            </p>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
