"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Lightbulb,
  Move,
  SlidersHorizontal,
  X,
} from "lucide-react";

interface DataPoint {
  id: string;
  x: number;
  y: number;
  isPositive: boolean;
}

const SVG_W = 340;
const SVG_H = 190;

// 24 deterministic points: 12 real positives (+) mostly on the left/center-left,
// 12 real negatives (−) mostly on the right/center-right, with realistic boundary overlap.
const LAB_POINTS: DataPoint[] = [
  // Real Positives (+) — 12 points
  { id: "p1", x: 54, y: 52, isPositive: true },
  { id: "p2", x: 76, y: 92, isPositive: true },
  { id: "p3", x: 64, y: 136, isPositive: true },
  { id: "p4", x: 96, y: 42, isPositive: true },
  { id: "p5", x: 102, y: 78, isPositive: true },
  { id: "p6", x: 98, y: 118, isPositive: true },
  { id: "p7", x: 112, y: 152, isPositive: true },
  { id: "p8", x: 130, y: 62, isPositive: true },
  { id: "p9", x: 132, y: 102, isPositive: true },
  { id: "p10", x: 144, y: 134, isPositive: true },
  // 2 borderline positives extending toward the right cluster
  { id: "p11", x: 174, y: 82, isPositive: true },
  { id: "p12", x: 190, y: 116, isPositive: true },

  // Real Negatives (−) — 12 points
  // 2 borderline negatives overlapping into the left-center
  { id: "n1", x: 150, y: 54, isPositive: false },
  { id: "n2", x: 162, y: 148, isPositive: false },
  { id: "n3", x: 196, y: 50, isPositive: false },
  { id: "n4", x: 206, y: 86, isPositive: false },
  { id: "n5", x: 204, y: 146, isPositive: false },
  { id: "n6", x: 234, y: 44, isPositive: false },
  { id: "n7", x: 236, y: 98, isPositive: false },
  { id: "n8", x: 242, y: 136, isPositive: false },
  { id: "n9", x: 268, y: 64, isPositive: false },
  { id: "n10", x: 274, y: 114, isPositive: false },
  { id: "n11", x: 294, y: 84, isPositive: false },
  { id: "n12", x: 290, y: 148, isPositive: false },
];

interface MetricExample {
  name: string;
  formula: string;
  badge: string;
  badgeClass: string;
  question: string;
  whenToUse: string;
  example: string;
}

const METRIC_EXAMPLES: MetricExample[] = [
  {
    name: "Precisión (Precision)",
    formula: "VP / (VP + FP)",
    badge: "Minimiza falsas alarmas (FP)",
    badgeClass: "bg-indigo-100 text-indigo-800",
    question: "De todo lo que el modelo marcó como positivo, ¿cuánto lo era de verdad?",
    whenToUse:
      "Cuando cada falsa alarma (FP) tiene un coste alto, molesta al usuario o bloquea algo legítimo.",
    example:
      "Filtro de spam o bloqueo automático de tarjetas: si el modelo bloquea la tarjeta de un cliente legítimo o manda a spam una oferta de trabajo (FP), el daño es inmediato. Conviene exigir alta Precision aunque se cuele algún correo basura.",
  },
  {
    name: "Sensibilidad / Exhaustividad (Recall / TPR)",
    formula: "VP / (VP + FN)",
    badge: "Minimiza casos omitidos (FN)",
    badgeClass: "bg-emerald-100 text-emerald-800",
    question: "De todos los positivos reales que existen, ¿cuántos logró atrapar el modelo?",
    whenToUse:
      "Cuando dejar pasar un positivo real (FN) es peligroso o muy caro, y revisar una falsa alarma es asumible.",
    example:
      "Cribado de cáncer o detección de fraude bancario: si hay 100 pacientes enfermos y el modelo solo detecta 60 (Recall = 60 %), 40 personas se van a casa sin diagnóstico (FN). Mejor bajar el umbral para atrapar 95 % aunque algunos sanos necesiten una segunda prueba.",
  },
  {
    name: "F1 Score",
    formula: "2 · (Precision · Recall) / (Precision + Recall)",
    badge: "Equilibrio Precision ↔ Recall",
    badgeClass: "bg-violet-100 text-violet-800",
    question: "¿Cómo rinde el modelo sobre la clase positiva cuando ambos errores importan?",
    whenToUse:
      "Cuando la clase positiva es minoritaria y necesitas capturar muchos casos reales sin saturar al equipo con falsas alarmas.",
    example:
      "Moderación automática de contenido tóxico o campañas de retención de clientes (churn): si llamas a medio país con falsas alarmas (baja Precision) quemas el presupuesto, pero si detectas a muy pocos clientes en fuga (bajo Recall) pierdes ingresos. F1 exige que ambas sean altas a la vez.",
  },
  {
    name: "Especificidad (TNR) y Balanced Accuracy",
    formula: "TNR = VN / (VN + FP) · Balanced Acc = (Recall + TNR) / 2",
    badge: "Controla negativos y desbalance",
    badgeClass: "bg-sky-100 text-sky-800",
    question: "¿Qué tan bien descarta el modelo a los negativos reales sin confundirlos?",
    whenToUse:
      "En pruebas confirmatorias (evitar tratamientos innecesarios a sanos) y en datasets desbalanceados donde ambas clases importan por igual.",
    example:
      "Prueba confirmatoria antes de una cirugía costosa: quieres alta Especificidad para asegurarte de no operar a pacientes sanos (FP). Si tienes 90 % negativos y 10 % positivos, Balanced Accuracy da 50 % de peso a cada clase en lugar de dejar que la mayoría domine.",
  },
  {
    name: "Exactitud (Accuracy)",
    formula: "(VP + VN) / (VP + VN + FP + FN)",
    badge: "Solo con clases equilibradas",
    badgeClass: "bg-slate-200 text-slate-800",
    question: "¿Qué porcentaje del total de casos acertó el modelo?",
    whenToUse:
      "Únicamente cuando las clases están balanceadas (~50/50) y equivocarse en FP cuesta parecido a equivocarse en FN.",
    example:
      "SÍ: clasificar fotos 50 % perros / 50 % gatos o control de calidad balanceado. NO: fraude del 1 % — un modelo inútil que responde siempre «no fraude» saca 99 % de Accuracy con 0 % de Recall.",
  },
  {
    name: "Log Loss (Pérdida logarítmica)",
    formula: "−(1/N) · Σ [y·log(p) + (1−y)·log(1−p)]",
    badge: "Calidad de probabilidades",
    badgeClass: "bg-amber-100 text-amber-900",
    question: "¿Son fiables las probabilidades estimadas por el modelo, no solo su etiqueta final?",
    whenToUse:
      "Cuando la probabilidad numérica se usa directamente para calcular precios, riesgos o priorizar colas de trabajo.",
    example:
      "Riesgo de impago en banca o primas de seguros: si un cliente acaba impagando, un modelo que predijo 0,45 de riesgo recibe una penalización moderada, pero uno que aseguró 0,01 (99 % seguro de que pagaría) recibe una penalización enorme en Log Loss.",
  },
];

function ClassificationMetricsExamplesModal({
  onClose,
}: {
  onClose: () => void;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Ejemplos reales de métricas de clasificación"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 shrink-0 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-950 sm:text-base">
              ¿Cuándo usar cada métrica? · Ejemplos reales
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Cerrar ejemplos"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
          {/* Quick Mental Shortcut */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs leading-relaxed text-indigo-950">
            <strong>Atajo mental rápido:</strong> si dudas entre{" "}
            <strong>Precision</strong> y <strong>Recall</strong>, pregúntate qué
            error duele más en ese negocio:{" "}
            <span className="font-semibold text-amber-900">
              ¿evitar falsas alarmas sobre negativos (FP) → prioriza Precision
            </span>{" "}
            o{" "}
            <span className="font-semibold text-rose-900">
              ¿evitar dejar escapar positivos reales (FN) → prioriza Recall
            </span>
            ?
          </div>

          {METRIC_EXAMPLES.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-950">{item.name}</h4>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${item.badgeClass}`}
                >
                  {item.badge}
                </span>
              </div>
              <code className="mt-1.5 inline-block rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                {item.formula}
              </code>
              <p className="mt-2 text-xs font-semibold text-slate-800">
                {item.question}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                <strong className="text-slate-800">Cuándo priorizarla:</strong>{" "}
                {item.whenToUse}
              </p>
              <p className="mt-1.5 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs leading-relaxed text-slate-700">
                <strong className="text-indigo-800">Ejemplo real:</strong>{" "}
                {item.example}
              </p>
            </div>
          ))}
        </div>

        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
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

export function ConfusionMatrixVisual() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [circle, setCircle] = useState({ cx: 116, cy: 96, r: 66 });
  const [dragging, setDragging] = useState(false);
  const [showExamples, setShowExamples] = useState(false);

  const stats = useMemo(() => {
    let vp = 0;
    let fn = 0;
    let fp = 0;
    let vn = 0;

    const classified = LAB_POINTS.map((pt) => {
      const dx = pt.x - circle.cx;
      const dy = pt.y - circle.cy;
      const inside = dx * dx + dy * dy <= circle.r * circle.r;
      let outcome: "VP" | "FN" | "FP" | "VN";
      if (pt.isPositive && inside) {
        vp++;
        outcome = "VP";
      } else if (pt.isPositive && !inside) {
        fn++;
        outcome = "FN";
      } else if (!pt.isPositive && inside) {
        fp++;
        outcome = "FP";
      } else {
        vn++;
        outcome = "VN";
      }
      return { ...pt, inside, outcome };
    });

    const total = LAB_POINTS.length;
    const accuracy = (vp + vn) / total;
    const precision = vp + fp > 0 ? vp / (vp + fp) : null;
    const recall = vp + fn > 0 ? vp / (vp + fn) : 0;
    const specificity = vn + fp > 0 ? vn / (vn + fp) : 0;
    const f1 =
      precision !== null && precision + recall > 0
        ? (2 * precision * recall) / (precision + recall)
        : 0;

    return {
      classified,
      vp,
      fn,
      fp,
      vn,
      accuracy,
      precision,
      recall,
      specificity,
      f1,
    };
  }, [circle]);

  const updateCenterFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const rawX = ((clientX - rect.left) / rect.width) * SVG_W;
    const rawY = ((clientY - rect.top) / rect.height) * SVG_H;
    setCircle((prev) => ({
      ...prev,
      cx: Math.round(Math.max(24, Math.min(SVG_W - 24, rawX))),
      cy: Math.round(Math.max(24, Math.min(SVG_H - 24, rawY))),
    }));
  };

  const fmtPct = (v: number | null) =>
    v === null ? "—" : `${Math.round(v * 100)} %`;

  // Dynamic plain-Spanish insight for the current circle position/radius
  const insight = useMemo(() => {
    if (stats.vp === 0 && stats.fp === 0) {
      return "El círculo no encierra ningún punto: no hay falsas alarmas (Especificidad 100 %), pero omites todos los positivos reales (Recall 0 %, Precision indefinida).";
    }
    if ((stats.precision ?? 0) >= 0.9 && stats.recall < 0.7) {
      return "Círculo estricto: casi todo lo que atrapas es positivo real (Precision muy alta), pero dejas fuera varios positivos reales (FN altos → Recall bajo).";
    }
    if (stats.recall >= 0.9 && (stats.precision ?? 0) < 0.72) {
      return "Círculo amplio: capturas casi todos los positivos reales (Recall muy alto), pero metes varios negativos dentro (FP altos → bajan Precision y Especificidad).";
    }
    if (stats.f1 >= 0.82) {
      return "Zona equilibrada: atrapas la mayoría de positivos reales con muy pocas falsas alarmas, logrando un F1 alto.";
    }
    if ((stats.precision ?? 0) < 0.4) {
      return "El círculo está centrado sobre los negativos reales: predominan las falsas alarmas (FP) y los positivos omitidos (FN).";
    }
    return "Observa cómo mover el círculo hacia los negativos sube FP (baja Precision y Especificidad), mientras alejarlo de los positivos sube FN (baja Recall).";
  }, [stats]);

  const metricRows: Array<{
    label: string;
    hint: string;
    value: number | null;
    barClass: string;
    textClass: string;
  }> = [
    {
      label: "Precisión (Precision)",
      hint: "Dentro del círculo, ¿cuántos son + reales?",
      value: stats.precision,
      barClass: "bg-indigo-600",
      textClass: "text-indigo-800",
    },
    {
      label: "Sensibilidad (Recall / TPR)",
      hint: "De todos los + reales, ¿cuántos atrapó?",
      value: stats.recall,
      barClass: "bg-emerald-600",
      textClass: "text-emerald-800",
    },
    {
      label: "F1 Score",
      hint: "Media armónica Precision ↔ Recall",
      value: stats.f1,
      barClass: "bg-violet-600",
      textClass: "text-violet-800",
    },
    {
      label: "Especificidad (TNR)",
      hint: "De todos los − reales, ¿cuántos dejó fuera?",
      value: stats.specificity,
      barClass: "bg-sky-600",
      textClass: "text-sky-800",
    },
    {
      label: "Exactitud (Accuracy)",
      hint: "Total de aciertos (VP + VN) / 24",
      value: stats.accuracy,
      barClass: "bg-slate-700",
      textClass: "text-slate-800",
    },
  ];

  return (
    <div className="mt-4 space-y-4">
      {/* 1. Esquema visual: 2x2 Matrix with full cell definitions (no equations) */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
            Esquema visual · Matriz de confusión (los 4 resultados posibles)
          </p>
          <button
            type="button"
            onClick={() => setShowExamples(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-950 transition hover:bg-amber-100"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-700" />
            <span>Ver ejemplos reales por métrica</span>
          </button>
        </div>

        <div className="mx-auto max-w-xl">
          <div className="mb-1.5 grid grid-cols-3 text-center text-[10px] font-bold text-slate-500 sm:text-[11px]">
            <div />
            <div className="col-span-2 uppercase tracking-wide text-slate-700">
              Clase predicha por el modelo
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] sm:gap-2 sm:text-xs">
            <div className="flex items-end justify-end pr-1 pb-1 text-[10px] font-bold uppercase text-slate-500 sm:pr-2 sm:text-[11px]">
              Real ↓
            </div>
            <div className="rounded-lg bg-slate-200/70 px-1 py-1.5 font-bold text-slate-800">
              <span className="sm:hidden">Pred. (+)</span>
              <span className="hidden sm:inline">Predicho Positivo (+)</span>
            </div>
            <div className="rounded-lg bg-slate-200/70 px-1 py-1.5 font-bold text-slate-800">
              <span className="sm:hidden">Pred. (−)</span>
              <span className="hidden sm:inline">Predicho Negativo (−)</span>
            </div>

            {/* Row 1: Real Positive */}
            <div className="flex items-center justify-end rounded-lg bg-slate-200/70 px-1.5 py-2 font-bold text-slate-800 sm:px-2.5">
              <span className="sm:hidden">Real (+)</span>
              <span className="hidden sm:inline">Real Positivo (+)</span>
            </div>
            <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50 p-2 text-left sm:p-3">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-extrabold text-emerald-900 sm:text-sm">
                  VP (TP)
                </span>
                <span className="rounded-md bg-emerald-200/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-950">
                  {stats.vp}
                </span>
              </div>
              <p className="mt-1 text-[10px] leading-snug text-emerald-900/90 sm:text-[11px]">
                Positivos reales correctamente detectados.
              </p>
            </div>
            <div className="rounded-xl border-2 border-rose-300 bg-rose-50 p-2 text-left sm:p-3">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-extrabold text-rose-900 sm:text-sm">
                  FN
                </span>
                <span className="rounded-md bg-rose-200/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-950">
                  {stats.fn}
                </span>
              </div>
              <p className="mt-1 text-[10px] leading-snug text-rose-900/90 sm:text-[11px]">
                Positivos reales que el modelo no detectó.
              </p>
            </div>

            {/* Row 2: Real Negative */}
            <div className="flex items-center justify-end rounded-lg bg-slate-200/70 px-1.5 py-2 font-bold text-slate-800 sm:px-2.5">
              <span className="sm:hidden">Real (−)</span>
              <span className="hidden sm:inline">Real Negativo (−)</span>
            </div>
            <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-2 text-left sm:p-3">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-extrabold text-amber-900 sm:text-sm">
                  FP
                </span>
                <span className="rounded-md bg-amber-200/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-950">
                  {stats.fp}
                </span>
              </div>
              <p className="mt-1 text-[10px] leading-snug text-amber-900/90 sm:text-[11px]">
                Negativos reales marcados por error como positivos (falsa alarma).
              </p>
            </div>
            <div className="rounded-xl border-2 border-sky-300 bg-sky-50 p-2 text-left sm:p-3">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-extrabold text-sky-900 sm:text-sm">
                  VN (TN)
                </span>
                <span className="rounded-md bg-sky-200/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-950">
                  {stats.vn}
                </span>
              </div>
              <p className="mt-1 text-[10px] leading-snug text-sky-900/90 sm:text-[11px]">
                Negativos reales correctamente descartados.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Circle-over-Data Lab */}
      <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-indigo-600" />
            <h4 className="text-xs font-bold uppercase tracking-wide text-indigo-950 sm:text-sm">
              Laboratorio interactivo · Mueve el círculo para ver cambiar cada
              métrica
            </h4>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-indigo-800 shadow-2xs">
            <Move className="h-3 w-3" />
            <span>Arrastra el círculo o usa los controles</span>
          </span>
        </div>

        {/* Presets */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCircle({ cx: 92, cy: 96, r: 44 })}
            className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-800 transition hover:bg-indigo-50"
          >
            Estricto (↑ Precision)
          </button>
          <button
            type="button"
            onClick={() => setCircle({ cx: 116, cy: 96, r: 66 })}
            className="rounded-lg border border-violet-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-violet-800 transition hover:bg-violet-50"
          >
            Equilibrado (↑ F1)
          </button>
          <button
            type="button"
            onClick={() => setCircle({ cx: 132, cy: 96, r: 100 })}
            className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-50"
          >
            Amplio (↑ Recall)
          </button>
          <button
            type="button"
            onClick={() => setCircle({ cx: 242, cy: 96, r: 58 })}
            className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-800 transition hover:bg-rose-50"
          >
            Desplazado a negativos
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12">
          {/* Left: Interactive 2D Data Scatter + Movable Prediction Circle */}
          <div className="rounded-xl border border-slate-200 bg-white p-3 md:col-span-7">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-700">
                Dentro del círculo = Predicho (+)
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                12 reales (+) · 12 reales (−)
              </span>
            </div>

            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className={`w-full touch-none select-none rounded-lg border border-slate-100 bg-slate-50/70 ${
                dragging ? "cursor-grabbing" : "cursor-grab"
              }`}
              role="img"
              aria-label="Diagrama interactivo de puntos y círculo de predicción"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging(true);
                updateCenterFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!dragging) return;
                updateCenterFromPointer(e.clientX, e.clientY);
              }}
              onPointerUp={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
                setDragging(false);
              }}
              onPointerCancel={() => setDragging(false)}
            >
              {/* Subtle region hint labels */}
              <text
                x={14}
                y={18}
                className="fill-slate-400 text-[9px] font-semibold"
              >
                Zona de reales (+)
              </text>
              <text
                x={SVG_W - 14}
                y={18}
                textAnchor="end"
                className="fill-slate-400 text-[9px] font-semibold"
              >
                Zona de reales (−)
              </text>

              {/* Movable prediction circle */}
              <circle
                cx={circle.cx}
                cy={circle.cy}
                r={circle.r}
                fill="rgba(79, 70, 229, 0.10)"
                stroke="#4f46e5"
                strokeWidth="2"
                strokeDasharray="5 3"
              />
              {/* Center handle */}
              <circle
                cx={circle.cx}
                cy={circle.cy}
                r={4}
                fill="#4f46e5"
                opacity="0.5"
              />

              {/* Data Points */}
              {stats.classified.map((pt) => {
                if (pt.isPositive) {
                  // Solid circle with '+' for Real Positive
                  const fill = pt.outcome === "VP" ? "#059669" : "#e11d48";
                  return (
                    <g key={pt.id}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={7.5}
                        fill={fill}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                      <text
                        x={pt.x}
                        y={pt.y + 3.2}
                        textAnchor="middle"
                        className="pointer-events-none fill-white text-[10px] font-bold"
                      >
                        +
                      </text>
                    </g>
                  );
                }
                // Hollow circle with '−' for Real Negative
                const stroke = pt.outcome === "FP" ? "#d97706" : "#0284c7";
                const fill = pt.outcome === "FP" ? "#fef3c7" : "#e0f2fe";
                const textFill = pt.outcome === "FP" ? "#92400e" : "#075985";
                return (
                  <g key={pt.id}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={7}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={pt.y + 3.2}
                      textAnchor="middle"
                      fill={textFill}
                      className="pointer-events-none text-[10px] font-bold"
                    >
                      −
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Legend */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] text-slate-600">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-600" />
                <strong>VP</strong> ({stats.vp})
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-rose-600" />
                <strong>FN</strong> ({stats.fn})
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-amber-600 bg-amber-100" />
                <strong>FP</strong> ({stats.fp})
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-sky-600 bg-sky-100" />
                <strong>VN</strong> ({stats.vn})
              </span>
            </div>

            {/* Sliders for precise adjustment (also great on touch devices) */}
            <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-2.5 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-700">
                    Posición horizontal
                  </span>
                  <span className="font-mono text-slate-500">
                    x = {circle.cx}
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={300}
                  step={2}
                  value={circle.cx}
                  onChange={(e) =>
                    setCircle((p) => ({ ...p, cx: Number(e.target.value) }))
                  }
                  className="mt-1 h-1.5 w-full cursor-pointer accent-indigo-600"
                  aria-label="Posición horizontal del círculo"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-700">
                    Tamaño (radio)
                  </span>
                  <span className="font-mono text-slate-500">
                    r = {circle.r}
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={135}
                  step={2}
                  value={circle.r}
                  onChange={(e) =>
                    setCircle((p) => ({ ...p, r: Number(e.target.value) }))
                  }
                  className="mt-1 h-1.5 w-full cursor-pointer accent-indigo-600"
                  aria-label="Radio del círculo de selección"
                />
              </div>
            </div>
          </div>

          {/* Right: Live Score Meters */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 md:col-span-5">
            <div className="space-y-3">
              {metricRows.map((m) => (
                <div key={m.label}>
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className={`font-bold ${m.textClass}`}>{m.label}</span>
                    <span className="font-mono font-extrabold text-slate-900">
                      {fmtPct(m.value)}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-150 ${m.barClass}`}
                      style={{
                        width: `${m.value === null ? 0 : Math.round(m.value * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-500">{m.hint}</p>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-lg border border-indigo-200/80 bg-indigo-50/70 p-2.5 text-[11px] leading-relaxed text-indigo-950">
              {insight}
            </div>
          </div>
        </div>
      </div>

      {showExamples && (
        <ClassificationMetricsExamplesModal
          onClose={() => setShowExamples(false)}
        />
      )}
    </div>
  );
}
