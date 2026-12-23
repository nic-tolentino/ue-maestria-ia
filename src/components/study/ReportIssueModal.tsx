"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Flag, Send, X } from "lucide-react";

export interface ReportTarget {
  topicId: string;
  topicTitle: string;
  sectionLabel?: string;
  cardId?: string;
  cardPrompt?: string;
}

interface ReportIssueModalProps {
  target: ReportTarget;
  onClose: () => void;
}

const REASONS = [
  "Respuesta incorrecta o ambigua",
  "Errata o traducción",
  "Falta contexto o error en el resumen",
  "Otro problema",
] as const;

export function ReportIssueModal({ target, onClose }: ReportIssueModalProps) {
  const [reason, setReason] = useState<string>(
    target.cardId ? REASONS[0] : REASONS[2],
  );
  const [details, setDetails] = useState("");
  const [reporter, setReporter] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (details.trim().length < 4) {
      setError("Describe brevemente qué falla o qué mejorarías.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/study/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...target,
          reason,
          details: details.trim(),
          reporter: reporter.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "No se pudo enviar el aviso.");
        setBusy(false);
        return;
      }
      setSent(true);
    } catch {
      setError("Sin conexión en este momento. Inténtalo más tarde.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Reportar un error en el contenido"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Flag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-950 sm:text-base">
                Reportar error o sugerencia
              </h2>
              <p className="text-[11px] text-slate-500">
                {target.cardId
                  ? `Pregunta ${target.cardId}`
                  : target.sectionLabel
                    ? target.sectionLabel
                    : target.topicTitle}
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

        {sent ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950 sm:text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <p className="font-bold">¡Gracias por el aviso!</p>
                <p className="mt-0.5 text-xs text-emerald-900">
                  Hemos enviado la notificación para revisar y corregir este
                  contenido cuanto antes.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Cerrar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {target.cardPrompt && (
              <p className="line-clamp-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs italic text-slate-600">
                &ldquo;{target.cardPrompt}&rdquo;
              </p>
            )}

            <div>
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Motivo
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReason(r)}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                      reason === r
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <label className="block text-xs font-semibold text-slate-700">
              ¿Qué falla o qué mejorarías?
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Ej.: La opción B también podría ser válida porque..., o falta mencionar X en el resumen."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-normal text-slate-900 focus:border-indigo-500 focus:outline-none sm:text-sm"
                required
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Tu nombre <span className="font-normal text-slate-400">(opcional)</span>
              <input
                type="text"
                value={reporter}
                onChange={(e) => setReporter(e.target.value)}
                placeholder="Anónimo"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-normal text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </label>

            {error && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{busy ? "Enviando..." : "Enviar aviso"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
