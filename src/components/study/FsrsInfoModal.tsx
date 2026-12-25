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

  const d = Math.max(1, examInfo.daysUntilExam);
  // Exact FSRS power-law retrievability approximation R(t, S) = (1 + t / (9 * S))^-1
  const examForecastAt = (sDays: number) =>
    Math.round(Math.pow(1 + d / (9 * sDays), -1) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Cómo funciona FSRS y el recuerdo estimado en el examen"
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
                ¿Qué significa el %? (FSRS)
              </h2>
              <p className="text-xs text-slate-500">
                Pronóstico de recuerdo en el examen, no una promesa de aprobado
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
            estima tu curva individual de olvido para cada concepto y programa
            el siguiente repaso justo antes de que tu probabilidad de recuerdo
            baje del 90 %.
          </p>

          {/* Honest 3-metric breakdown */}
          <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs text-indigo-950">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <div className="space-y-1">
              <strong>
                Tres indicadores separados (Examen: {examInfo.examDateLabelEs}
                {examInfo.daysUntilExam > 0
                  ? ` · faltan ${examInfo.daysUntilExam} días`
                  : ""}
                )
              </strong>
              <ul className="space-y-1 text-indigo-900">
                <li>
                  • <strong>Recuerdo estimado en el examen (%):</strong>{" "}
                  probabilidad estimada por la curva de olvido de FSRS de
                  recordar el temario base el día del examen{" "}
                  <em>si no volvieras a repasar</em>. Las tarjetas sin evaluar
                  cuentan como 0 %.
                </li>
                <li>
                  • <strong>Recuerdo hoy (%):</strong> retención estimada hoy
                  solo sobre las tarjetas que ya has estudiado.
                </li>
                <li>
                  • <strong>Cobertura (X/Y):</strong> cuántas tarjetas base del
                  temario ya has practicado al menos una vez.
                </li>
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
            <strong>
              ¿Por qué acertar hoy a la primera marca ~{examForecastAt(2.3)} %?
            </strong>
            <p className="mt-1 leading-relaxed text-amber-900">
              Acertar una tarjeta justo después de leer el resumen demuestra{" "}
              <strong>recuerdo inmediato</strong>, pero sin repasos espaciados
              es muy probable olvidarla antes del {examInfo.examDateLabelEs}.
              Cada repaso exitoso tras una pausa multiplica la estabilidad y
              eleva tu pronóstico para el día del examen.
            </p>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
              <TrendingUp className="h-3.5 w-3.5 text-indigo-600" />
              <span>Cómo sube el pronóstico al examen con repasos reales</span>
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/40 px-3 py-2">
                <div>
                  <strong className="text-amber-950">
                    1º acierto «Bien» (estabilidad ~2,3 días)
                  </strong>
                  <p className="text-slate-600">
                    Próximo repaso en ~3 días · memoria todavía frágil
                  </p>
                </div>
                <span className="shrink-0 font-mono font-bold text-amber-900">
                  ~{examForecastAt(2.3)} %
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2">
                <div>
                  <strong className="text-sky-950">
                    2º acierto tras ~3 días (estabilidad ~14 días)
                  </strong>
                  <p className="text-slate-600">
                    Próximo repaso en ~2 semanas · consolidando
                  </p>
                </div>
                <span className="shrink-0 font-mono font-bold text-sky-900">
                  ~{examForecastAt(14)} %
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2">
                <div>
                  <strong className="text-emerald-950">
                    3º acierto tras ~2 semanas (estabilidad ~57 días)
                  </strong>
                  <p className="text-slate-600">
                    Memoria sólida a varios meses vista
                  </p>
                </div>
                <span className="shrink-0 font-mono font-bold text-emerald-900">
                  ~{examForecastAt(57)} %
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2">
                <div>
                  <strong className="text-emerald-950">
                    4º acierto diferido (estabilidad &gt; 150 días)
                  </strong>
                  <p className="text-slate-600">
                    Alta retención proyectada hasta el {examInfo.examDateLabelEs}
                  </p>
                </div>
                <span className="shrink-0 font-mono font-bold text-emerald-900">
                  ~{examForecastAt(180)} %
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <p>
              <strong>Importante:</strong> este porcentaje estima recuerdo de
              los conceptos practicados si no vuelves a repasar, pero nunca
              sustituye resolver escenarios nuevos de examen. Los repasos
              repetidos el mismo día son <em>práctica libre</em> y no inflan tu
              puntuación.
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
