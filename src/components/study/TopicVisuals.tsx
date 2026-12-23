"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Lock,
  SlidersHorizontal,
  XCircle,
} from "lucide-react";
import type { StudyDiagramId } from "@/types/study";
import { RocAucVisual } from "./RocAucVisual";

/* -------------------------------------------------------------------------- */
/* 1. Train / Validation / Test Visual                                        */
/* -------------------------------------------------------------------------- */

function TrainValTestVisual() {
  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-600">
        Esquema visual · Separación de roles en los datos (ejemplo 70 / 15 / 15)
      </p>

      {/* Proportional bar */}
      <div className="flex h-10 w-full overflow-hidden rounded-xl border border-slate-200 text-[11px] font-bold shadow-xs sm:text-xs">
        <div
          className="flex items-center justify-center bg-indigo-600 px-1 text-white"
          style={{ width: "70%" }}
        >
          <span className="sm:hidden">70 % Train</span>
          <span className="hidden sm:inline">70 % Entrenamiento (Train)</span>
        </div>
        <div
          className="flex items-center justify-center border-l border-white/30 bg-sky-500 px-1 text-white"
          style={{ width: "15%" }}
        >
          <span className="sm:hidden">15 %</span>
          <span className="hidden sm:inline">15 % Val</span>
        </div>
        <div
          className="flex items-center justify-center gap-0.5 border-l border-white/30 bg-emerald-600 px-1 text-white"
          style={{ width: "15%" }}
        >
          <Lock className="hidden h-3 w-3 shrink-0 sm:inline" />
          <span className="sm:hidden">15 %</span>
          <span className="hidden sm:inline">15 % Test</span>
        </div>
      </div>

      {/* Role breakdown */}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-indigo-200 bg-white p-3">
          <div className="text-[11px] font-bold text-indigo-800">
            1. Entrenamiento (Train)
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Ajusta los <strong>parámetros internos</strong> del modelo (pesos,
            cortes, coeficientes).
          </p>
        </div>
        <div className="rounded-xl border border-sky-200 bg-white p-3">
          <div className="text-[11px] font-bold text-sky-800">
            2. Validación (Val)
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Itera decisiones: algoritmos, <strong>hiperparámetros</strong>,
            variables y umbrales.
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-white p-3">
          <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-800">
            <Lock className="h-3 w-3" />
            <span>3. Prueba final (Test)</span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Aislado en caja fuerte: se evalúa <strong>una sola vez</strong> al
            cerrar todas las decisiones.
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Interactive Underfitting / Overfitting & Generalization Gap             */
/* -------------------------------------------------------------------------- */

// True underlying inverted parabola + slight realistic noise
const FIT_POINTS: Array<{ x: number; y: number }> = [
  { x: 0.08, y: 0.25 },
  { x: 0.16, y: 0.44 },
  { x: 0.23, y: 0.56 },
  { x: 0.31, y: 0.64 },
  { x: 0.39, y: 0.78 },
  { x: 0.47, y: 0.74 },
  { x: 0.54, y: 0.85 },
  { x: 0.62, y: 0.71 },
  { x: 0.7, y: 0.67 },
  { x: 0.78, y: 0.48 },
  { x: 0.85, y: 0.38 },
  { x: 0.92, y: 0.22 },
];

type Regime = "underfit" | "good" | "overfit";

function getRegime(complexity: number): Regime {
  if (complexity <= 3) return "underfit";
  if (complexity <= 7) return "good";
  return "overfit";
}

function OverfittingInteractiveVisual() {
  const [complexity, setComplexity] = useState<number>(5);
  const regime = getRegime(complexity);

  // Left plot (Model Fit)
  const W = 250;
  const H = 195;
  const padL = 26;
  const padR = 12;
  const padT = 14;
  const padB = 24;
  const pw = W - padL - padR;
  const ph = H - padT - padB;
  const px = (x: number) => padL + x * pw;
  const py = (y: number) => padT + (1 - y) * ph;

  // Compute smooth curve based on complexity (1..10)
  // t1 = blend from flat line to true parabola; t2 = blend from parabola to wiggly noise-memorizing curve
  const tParabola = Math.min(1, (complexity - 1) / 4);
  const tWiggle = Math.max(0, (complexity - 5) / 5);

  const curvePts: string[] = [];
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const x = 0.04 + (i / steps) * 0.92;
    const yLine = 0.52 + (x - 0.5) * -0.06;
    const yQuad = 0.82 - 2.4 * Math.pow(x - 0.5, 2);
    // Localized bumps towards noisy points when overfitting
    let wiggle = 0;
    for (const pt of FIT_POINTS) {
      const dist = x - pt.x;
      const err = pt.y - (0.82 - 2.4 * Math.pow(pt.x - 0.5, 2));
      wiggle += err * Math.exp(-(dist * dist) / 0.0022);
    }
    const yBase = yLine * (1 - tParabola) + yQuad * tParabola;
    const yFinal = Math.max(0.05, Math.min(0.96, yBase + wiggle * tWiggle * 1.15));
    curvePts.push(`${px(x).toFixed(1)},${py(yFinal).toFixed(1)}`);
  }

  // Right plot (Error vs Complexity)
  const trainErr = (c: number) => 0.72 * Math.exp(-0.28 * (c - 1)) + 0.06;
  const valErr = (c: number) =>
    0.16 + 0.024 * Math.pow(c - 5.2, 2) + 0.04 * Math.exp(-0.35 * (c - 1));

  const errSamples = Array.from({ length: 37 }, (_, i) => 1 + (i / 36) * 9);
  const ex = (c: number) => padL + ((c - 1) / 9) * pw;
  const ey = (e: number) => padT + (1 - Math.min(0.95, e)) * ph;

  const trainPolyline = errSamples
    .map((c) => `${ex(c).toFixed(1)},${ey(trainErr(c)).toFixed(1)}`)
    .join(" ");
  const valPolyline = errSamples
    .map((c) => `${ex(c).toFixed(1)},${ey(valErr(c)).toFixed(1)}`)
    .join(" ");

  const curTrain = trainErr(complexity);
  const curVal = valErr(complexity);
  const gap = Math.max(0, curVal - curTrain);

  const badgeConfig: Record<
    Regime,
    { label: string; color: string; advice: string }
  > = {
    underfit: {
      label: "Subajuste (Underfitting)",
      color: "border-amber-300 bg-amber-50 text-amber-900",
      advice:
        "Error alto en Train y en Validation (brecha pequeña). Más datos NO ayudan: sube la capacidad del modelo o mejora las variables.",
    },
    good: {
      label: "Ajuste adecuado (Buena generalización)",
      color: "border-emerald-300 bg-emerald-50 text-emerald-900",
      advice:
        "Captura la tendencia real ignorando el ruido. Error de Validation en su punto mínimo y brecha de generalización controlada.",
    },
    overfit: {
      label: "Sobreajuste (Overfitting)",
      color: "border-rose-300 bg-rose-50 text-rose-900",
      advice:
        "Error mínimo en Train pero se dispara en Validation (brecha grande). Añade datos, aplica regularización o reduce complejidad.",
    },
  };

  const status = badgeConfig[regime];

  return (
    <div className="mt-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
          <h4 className="text-xs font-bold uppercase tracking-wide text-indigo-950 sm:text-sm">
            Laboratorio interactivo · Complejidad, ajuste y brecha de
            generalización
          </h4>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${status.color}`}
        >
          {status.label}
        </span>
      </div>

      {/* Complexity slider */}
      <div className="mb-4 rounded-xl border border-slate-200 bg-white px-3.5 py-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">
            Complejidad del modelo (grado / profundidad):
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono font-bold text-slate-800">
            Nivel {complexity} / 10
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={10}
          step={1}
          value={complexity}
          onChange={(e) => setComplexity(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-indigo-600"
          aria-label="Complejidad del modelo"
        />
        <div className="mt-1 flex justify-between text-[10px] text-slate-400">
          <span>1 · Muy simple (Underfitting)</span>
          <span>5 · Equilibrio</span>
          <span>10 · Memoriza ruido (Overfitting)</span>
        </div>
      </div>

      {/* 2-panel SVG */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Left: Data & Fitted Curve */}
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="mb-1 text-center text-[11px] font-bold text-slate-700">
            Ajuste del modelo sobre los datos
          </p>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full"
            role="img"
            aria-label="Gráfico de ajuste del modelo"
          >
            {/* Axes */}
            <line
              x1={padL}
              y1={H - padB}
              x2={W - padR}
              y2={H - padB}
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />
            <line
              x1={padL}
              y1={padT}
              x2={padL}
              y2={H - padB}
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />

            {/* Data points */}
            {FIT_POINTS.map((pt, i) => (
              <circle
                key={i}
                cx={px(pt.x)}
                cy={py(pt.y)}
                r="3.2"
                fill="#2563eb"
                opacity="0.85"
              />
            ))}

            {/* Fitted curve */}
            <polyline
              points={curvePts.join(" ")}
              fill="none"
              stroke={
                regime === "underfit"
                  ? "#d97706"
                  : regime === "good"
                    ? "#059669"
                    : "#e11d48"
              }
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            <text
              x={padL + pw / 2}
              y={H - 5}
              textAnchor="middle"
              className="fill-slate-500 text-[9px]"
            >
              Variable de entrada (x)
            </text>
            <text
              x={10}
              y={padT + ph / 2}
              textAnchor="middle"
              transform={`rotate(-90 10 ${padT + ph / 2})`}
              className="fill-slate-500 text-[9px]"
            >
              Salida (y)
            </text>
          </svg>
        </div>

        {/* Right: Train vs Validation Error */}
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="mb-1 text-center text-[11px] font-bold text-slate-700">
            Error de Train vs. Validation (brecha)
          </p>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full"
            role="img"
            aria-label="Curvas de error de entrenamiento y validación"
          >
            {/* Axes */}
            <line
              x1={padL}
              y1={H - padB}
              x2={W - padR}
              y2={H - padB}
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />
            <line
              x1={padL}
              y1={padT}
              x2={padL}
              y2={H - padB}
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />

            {/* Vertical generalization gap line */}
            <line
              x1={ex(complexity)}
              y1={ey(curTrain)}
              x2={ex(complexity)}
              y2={ey(curVal)}
              stroke="#e11d48"
              strokeWidth="3"
              strokeDasharray="3 2"
            />

            {/* Curves */}
            <polyline
              points={trainPolyline}
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.2"
            />
            <polyline
              points={valPolyline}
              fill="none"
              stroke="#059669"
              strokeWidth="2.2"
            />

            {/* Active markers */}
            <circle
              cx={ex(complexity)}
              cy={ey(curTrain)}
              r="4.5"
              fill="#2563eb"
              stroke="#fff"
              strokeWidth="1.5"
            />
            <circle
              cx={ex(complexity)}
              cy={ey(curVal)}
              r="4.5"
              fill="#059669"
              stroke="#fff"
              strokeWidth="1.5"
            />

            {/* Legend */}
            <g transform={`translate(${padL + 8}, ${padT + 4})`}>
              <line
                x1="0"
                y1="4"
                x2="12"
                y2="4"
                stroke="#2563eb"
                strokeWidth="2.2"
              />
              <text x="16" y="7" className="fill-slate-600 text-[9px] font-medium">
                Error Train
              </text>
              <line
                x1="76"
                y1="4"
                x2="88"
                y2="4"
                stroke="#059669"
                strokeWidth="2.2"
              />
              <text x="92" y="7" className="fill-slate-600 text-[9px] font-medium">
                Error Validation
              </text>
            </g>

            <text
              x={padL + pw / 2}
              y={H - 5}
              textAnchor="middle"
              className="fill-slate-500 text-[9px]"
            >
              Complejidad del modelo →
            </text>
            <text
              x={10}
              y={padT + ph / 2}
              textAnchor="middle"
              transform={`rotate(-90 10 ${padT + ph / 2})`}
              className="fill-slate-500 text-[9px]"
            >
              Error (pérdida)
            </text>
          </svg>
        </div>
      </div>

      {/* Diagnostic readout */}
      <div className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs ${status.color}`}>
        <strong>Diagnóstico (brecha ≈ {(gap * 100).toFixed(0)} pts):</strong>{" "}
        {status.advice}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Cross-Validation & Time Series Split Visual                             */
/* -------------------------------------------------------------------------- */

function CrossValidationVisual() {
  const [tab, setTab] = useState<"kfold" | "stratified" | "timeseries">(
    "kfold",
  );

  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
          Esquema visual · Estrategias de partición y validación
        </p>
        <div className="flex flex-wrap rounded-xl border border-slate-200 bg-white p-0.5 text-[11px] font-semibold">
          {(
            [
              ["kfold", "5-Fold"],
              ["stratified", "Stratified"],
              ["timeseries", "Series temp."],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-lg px-2.5 py-1 transition ${
                tab === key
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "kfold" && (
        <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-3 sm:p-3.5">
          {[0, 1, 2, 3, 4].map((valIdx) => (
            <div key={valIdx} className="flex items-center gap-1.5 text-[10px] sm:gap-2 sm:text-[11px]">
              <span className="w-8 shrink-0 font-mono font-semibold text-slate-500 sm:w-12">
                <span className="sm:hidden">It.{valIdx + 1}</span>
                <span className="hidden sm:inline">Iter. {valIdx + 1}</span>
              </span>
              <div className="grid flex-1 grid-cols-5 gap-1">
                {[0, 1, 2, 3, 4].map((fold) => (
                  <div
                    key={fold}
                    className={`rounded-md py-1.5 text-center font-bold ${
                      fold === valIdx
                        ? "bg-red-500 text-white"
                        : "bg-indigo-600 text-white"
                    }`}
                  >
                    <span className="sm:hidden">
                      {fold === valIdx ? "Val" : `F${fold + 1}`}
                    </span>
                    <span className="hidden sm:inline">
                      {fold === valIdx ? `Val (F${fold + 1})` : `Train F${fold + 1}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <p className="pt-2 text-xs text-slate-600">
            Cada bloque valida exactamente <strong>1 vez</strong> y entrena{" "}
            <strong>4 veces</strong>. Al final se reporta{" "}
            <strong>media ± desviación estándar</strong> de las 5 iteraciones.
          </p>
        </div>
      )}

      {tab === "stratified" && (
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-bold text-rose-700">
              ✗ K-Fold sin estratificar (desbalance 90/10)
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {[28, 6, 18, 4].map((posPct, i) => (
                <div key={i} className="text-center">
                  <div className="flex h-20 flex-col overflow-hidden rounded-lg border border-slate-200">
                    <div
                      className="bg-red-500"
                      style={{ height: `${posPct}%` }}
                    />
                    <div className="flex-1 bg-indigo-600" />
                  </div>
                  <span className="mt-1 block text-[10px] text-slate-500">
                    F{i + 1} ({posPct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-bold text-emerald-700">
              ✓ Stratified K-Fold (misma proporción en todos)
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {[10, 10, 10, 10].map((posPct, i) => (
                <div key={i} className="text-center">
                  <div className="flex h-20 flex-col overflow-hidden rounded-lg border border-slate-200">
                    <div
                      className="bg-red-500"
                      style={{ height: `${posPct}%` }}
                    />
                    <div className="flex-1 bg-indigo-600" />
                  </div>
                  <span className="mt-1 block text-[10px] text-slate-500">
                    F{i + 1} ({posPct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-600 sm:col-span-2">
            <span className="inline-block h-2.5 w-2.5 rounded-xs bg-red-500 align-middle" />{" "}
            Clase positiva (10 %) ·{" "}
            <span className="inline-block h-2.5 w-2.5 rounded-xs bg-indigo-600 align-middle" />{" "}
            Clase negativa (90 %). Estratificar estabiliza la evaluación, pero{" "}
            <strong>no corrige el desbalance</strong>.
          </p>
        </div>
      )}

      {tab === "timeseries" && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
          <div>
            <p className="mb-1.5 text-xs font-bold text-slate-800">
              Ventana expansiva (Expanding window) — el pasado siempre precede
              al futuro
            </p>
            <div className="space-y-1.5 text-[10px] font-bold">
              {[
                { trainW: 35, valW: 15 },
                { trainW: 50, valW: 15 },
                { trainW: 65, valW: 15 },
              ].map((row, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-12 shrink-0 font-mono text-slate-500">
                    Iter. {idx + 1}
                  </span>
                  <div className="flex h-6 flex-1 overflow-hidden rounded-md bg-slate-100">
                    <div
                      className="flex items-center justify-center bg-indigo-600 text-white"
                      style={{ width: `${row.trainW}%` }}
                    >
                      Train
                    </div>
                    <div
                      className="flex items-center justify-center bg-amber-200 text-amber-900"
                      style={{ width: "6%" }}
                      title="Gap opcional si hay retardos"
                    >
                      gap
                    </div>
                    <div
                      className="flex items-center justify-center bg-emerald-600 text-white"
                      style={{ width: `${row.valW}%` }}
                    >
                      Val
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-600">
            En <strong>ventana deslizante (sliding window)</strong> el bloque
            azul mantiene un ancho fijo y avanza hacia la derecha en lugar de
            crecer.
          </p>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Confusion Matrix Visual                                                 */
/* -------------------------------------------------------------------------- */

function ConfusionMatrixVisual() {
  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-600">
        Esquema visual · Matriz de confusión (cómo se leen Precision y Recall)
      </p>

      <div className="mx-auto max-w-lg">
        <div className="mb-1.5 grid grid-cols-3 text-center text-[10px] font-bold text-slate-500 sm:text-[11px]">
          <div />
          <div className="col-span-2 uppercase tracking-wide text-slate-700">
            Clase predicha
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
          <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50 p-2 sm:p-3">
            <div className="text-xs font-extrabold text-emerald-900 sm:text-sm">
              VP (TP)
            </div>
            <div className="mt-0.5 text-[10px] leading-tight text-emerald-800 sm:text-[11px]">
              Positivo detectado
            </div>
          </div>
          <div className="rounded-xl border-2 border-rose-300 bg-rose-50 p-2 sm:p-3">
            <div className="text-xs font-extrabold text-rose-900 sm:text-sm">
              FN
            </div>
            <div className="mt-0.5 text-[10px] leading-tight text-rose-800 sm:text-[11px]">
              Positivo omitido
            </div>
          </div>

          {/* Row 2: Real Negative */}
          <div className="flex items-center justify-end rounded-lg bg-slate-200/70 px-1.5 py-2 font-bold text-slate-800 sm:px-2.5">
            <span className="sm:hidden">Real (−)</span>
            <span className="hidden sm:inline">Real Negativo (−)</span>
          </div>
          <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-2 sm:p-3">
            <div className="text-xs font-extrabold text-amber-900 sm:text-sm">
              FP
            </div>
            <div className="mt-0.5 text-[10px] leading-tight text-amber-800 sm:text-[11px]">
              Falsa alarma
            </div>
          </div>
          <div className="rounded-xl border-2 border-sky-300 bg-sky-50 p-2 sm:p-3">
            <div className="text-xs font-extrabold text-sky-900 sm:text-sm">
              VN (TN)
            </div>
            <div className="mt-0.5 text-[10px] leading-tight text-sky-800 sm:text-[11px]">
              Negativo descartado
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700">
            <strong className="text-indigo-800">Precision (columna +):</strong>{" "}
            mira solo la 1ª columna → <code>VP / (VP + FP)</code>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700">
            <strong className="text-emerald-800">Recall / TPR (fila +):</strong>{" "}
            mira solo la 1ª fila → <code>VP / (VP + FN)</code>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Data Leakage Visual (Correct vs Contaminated Pipeline)                  */
/* -------------------------------------------------------------------------- */

function DataLeakageVisual() {
  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
        Esquema visual · Flujo limpio vs. Fuga de datos (Preprocessing Leakage)
      </p>

      {/* Correct flow */}
      <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>Flujo correcto (sin contaminación)</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-slate-800">
            1. Dataset completo
          </span>
          <span className="text-slate-400">→</span>
          <span className="rounded-lg bg-emerald-100 px-2.5 py-1.5 text-emerald-900">
            2. Split Train / Val / Test
          </span>
          <span className="text-slate-400">→</span>
          <span className="rounded-lg bg-indigo-100 px-2.5 py-1.5 text-indigo-900">
            3. fit() escalador / SMOTE solo en Train
          </span>
          <span className="text-slate-400">→</span>
          <span className="rounded-lg bg-sky-100 px-2.5 py-1.5 text-sky-900">
            4. transform() en Val y Test
          </span>
        </div>
      </div>

      {/* Contaminated flow */}
      <div className="rounded-xl border border-rose-200 bg-white p-3.5">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-rose-800">
          <XCircle className="h-4 w-4 text-rose-600" />
          <span>Flujo contaminado (Data Leakage)</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-slate-800">
            1. Dataset completo
          </span>
          <span className="text-slate-400">→</span>
          <span className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-rose-900">
            2. fit() escalador / SMOTE sobre TODO
          </span>
          <span className="text-slate-400">→</span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-slate-700">
            3. Split Train / Test
          </span>
          <span className="text-slate-400">→</span>
          <span className="rounded-lg bg-amber-100 px-2.5 py-1.5 text-amber-900">
            4. Métricas falsamente infladas
          </span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Dispatcher                                                                 */
/* -------------------------------------------------------------------------- */

export function TopicVisual({ diagramId }: { diagramId: StudyDiagramId }) {
  switch (diagramId) {
    case "train-val-test":
      return <TrainValTestVisual />;
    case "overfitting-interactive":
      return <OverfittingInteractiveVisual />;
    case "cross-validation":
      return <CrossValidationVisual />;
    case "confusion-matrix":
      return <ConfusionMatrixVisual />;
    case "roc-auc-interactive":
      return <RocAucVisual />;
    case "data-leakage":
      return <DataLeakageVisual />;
  }
}
