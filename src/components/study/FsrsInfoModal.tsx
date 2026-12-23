"use client";

import { useEffect } from "react";
import { Brain, Sparkles, TrendingUp, X } from "lucide-react";

interface FsrsInfoModalProps {
  onClose: () => void;
}

export function FsrsInfoModal({ onClose }: FsrsInfoModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Cómo funciona FSRS y el porcentaje de dominio"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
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
                Mide tu retención a largo plazo, no solo tu nota de hoy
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
            es un algoritmo moderno de repaso espaciado que estima cuándo estás
            a punto de olvidar cada concepto y te lo vuelve a mostrar justo antes
            de que ocurra.
          </p>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
            <strong>¿Por qué un 6/6 perfecto hoy marca ~33 %?</strong>
            <p className="mt-1 leading-relaxed text-amber-900">
              Acertar una pregunta justo después de leer el resumen demuestra{" "}
              <strong>memoria a corto plazo</strong>, pero aún no garantiza que
              la recordarás en el examen final. Por eso el % combina{" "}
              <em>probabilidad de recuerdo hoy</em> ×{" "}
              <em>estabilidad a largo plazo</em> (objetivo: recordar ≥ 21 días
              seguidos).
            </p>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
              <TrendingUp className="h-3.5 w-3.5 text-indigo-600" />
              <span>Cómo sube tu dominio con cada repaso</span>
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/40 px-3 py-2">
                <div>
                  <strong className="text-amber-950">
                    1º acierto hoy (Aprendiendo)
                  </strong>
                  <p className="text-slate-600">
                    FSRS fija estabilidad inicial (~1–3 días)
                  </p>
                </div>
                <span className="shrink-0 font-mono font-bold text-amber-900">
                  ~30–40 %
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2">
                <div>
                  <strong className="text-sky-950">
                    2º acierto tras ~3 días (Consolidando / Dominado)
                  </strong>
                  <p className="text-slate-600">
                    Recordarlo sin releer dispara la estabilidad (~14 días)
                  </p>
                </div>
                <span className="shrink-0 font-mono font-bold text-sky-900">
                  ~80–85 %
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2">
                <div>
                  <strong className="text-emerald-950">
                    3º acierto tras ~2 semanas (Dominado)
                  </strong>
                  <p className="text-slate-600">
                    Estabilidad &gt; 50 días · listo para el examen
                  </p>
                </div>
                <span className="shrink-0 font-mono font-bold text-emerald-900">
                  95–100 %
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <p>
              Si pasan semanas sin repasar un tema, el porcentaje irá bajando
              suavemente para avisarte de que conviene un repaso rápido antes de
              olvidarlo.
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
