"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Lock,
  RefreshCw,
  SlidersHorizontal,
  XCircle,
} from "lucide-react";
import type { StudyDiagramId } from "@/types/study";
import { ConfusionMatrixVisual } from "./ConfusionMatrixVisual";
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

/* 4. Confusion Matrix Visual lives in ./ConfusionMatrixVisual.tsx */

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
            3. fit() escalador en Train (y SMOTE solo en Train)
          </span>
          <span className="text-slate-400">→</span>
          <span className="rounded-lg bg-sky-100 px-2.5 py-1.5 text-sky-900">
            4. transform() escalador en Val y Test (sin remuestrear)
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
/* 6. Linear vs. Log-Uniform Search Scale Visual                              */
/* -------------------------------------------------------------------------- */

function LogScaleVisual() {
  // 10 evenly-spaced points on [0.0001, 0.1] in linear space (mapped onto a log axis!)
  const linearVals = Array.from(
    { length: 10 },
    (_, i) => 0.0001 + (i / 9) * (0.1 - 0.0001),
  );
  // 10 evenly-spaced points in log10 space [-4, -1]
  const logVals = Array.from({ length: 10 }, (_, i) =>
    Math.pow(10, -4 + (i / 9) * 3),
  );

  // Position along log axis [0..100%]
  const toLogPct = (v: number) => ((Math.log10(v) - -4) / 3) * 100;

  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
        Esquema visual · 10 muestras de learning rate en [0,0001 · 0,1]
      </p>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
        {/* Linear scale */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-bold text-rose-700">
              ✗ Escala lineal (9 de 10 muestras se amontonan arriba)
            </span>
          </div>
          <div className="relative h-7 rounded-lg bg-slate-100 px-3">
            <div className="absolute right-3 left-3 top-1/2 h-0.5 -translate-y-1/2 bg-slate-300" />
            {linearVals.map((v, i) => (
              <span
                key={i}
                className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-rose-500 shadow-xs"
                style={{ left: `calc(12px + (100% - 24px) * ${toLogPct(v) / 100})` }}
                title={`lr = ${v.toFixed(4)}`}
              />
            ))}
          </div>
        </div>

        {/* Log-uniform scale */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-bold text-emerald-700">
              ✓ Escala log-uniforme (equilibra cada orden de magnitud)
            </span>
          </div>
          <div className="relative h-7 rounded-lg bg-slate-100 px-3">
            <div className="absolute right-3 left-3 top-1/2 h-0.5 -translate-y-1/2 bg-slate-300" />
            {logVals.map((v, i) => (
              <span
                key={i}
                className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-emerald-600 shadow-xs"
                style={{ left: `calc(12px + (100% - 24px) * ${toLogPct(v) / 100})` }}
                title={`lr = ${v.toExponential(1)}`}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-between px-1 font-mono text-[10px] font-semibold text-slate-500">
          <span>10⁻⁴ (0,0001)</span>
          <span>10⁻³ (0,001)</span>
          <span>10⁻² (0,01)</span>
          <span>10⁻¹ (0,1)</span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. Interactive Grid Search vs. Random Search Lab                           */
/* -------------------------------------------------------------------------- */

const GRID_PTS = [0.2, 0.5, 0.8].flatMap((x) =>
  [0.2, 0.5, 0.8].map((y) => ({ x, y })),
);

// Hidden 1D performance curve along the IMPORTANT hyperparameter (x), peak at x = 0.68
function hiddenScore(x: number): number {
  return 0.55 + 0.42 * Math.exp(-Math.pow((x - 0.68) / 0.14, 2));
}

function makeRandom9(seed: number): Array<{ x: number; y: number }> {
  let s = seed >>> 0;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  return Array.from({ length: 9 }, () => ({
    x: 0.08 + next() * 0.84,
    y: 0.08 + next() * 0.84,
  }));
}

function GridVsRandomVisual() {
  const [seed, setSeed] = useState(42);
  const randPts = makeRandom9(seed);

  const bestGrid = Math.max(...GRID_PTS.map((p) => hiddenScore(p.x)));
  const bestRand = Math.max(...randPts.map((p) => hiddenScore(p.x)));

  const W = 210;
  const H = 185;
  const padL = 22;
  const padR = 10;
  const padT = 36;
  const padB = 22;
  const pw = W - padL - padR;
  const ph = H - padT - padB;
  const sx = (x: number) => padL + x * pw;
  const sy = (y: number) => padT + (1 - y) * ph;

  // Top curve showing the true effect of the important hyperparameter x
  const curveStr = Array.from({ length: 40 }, (_, i) => {
    const x = i / 39;
    const score = hiddenScore(x); // 0.55..0.97
    const norm = (score - 0.5) / 0.5;
    const cy = padT - 4 - norm * 26;
    return `${sx(x).toFixed(1)},${cy.toFixed(1)}`;
  }).join(" ");

  return (
    <div className="mt-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
          <h4 className="text-xs font-bold uppercase tracking-wide text-indigo-950 sm:text-sm">
            Laboratorio · Por qué Random Search supera a Grid Search (9 pruebas)
          </h4>
        </div>
        <button
          type="button"
          onClick={() => setSeed((s) => s + 17)}
          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-800 transition hover:bg-indigo-50"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Re-muestrear Random</span>
        </button>
      </div>

      <p className="mb-3 text-xs leading-relaxed text-slate-600">
        Supón que el <strong>Hiperparámetro X</strong> domina el rendimiento
        (curva verde superior) y el <strong>Hiperparámetro Y</strong> apenas
        influye. Con el mismo presupuesto de <strong>9 evaluaciones</strong>,{" "}
        Grid solo prueba <strong>3 valores distintos de X</strong>, mientras
        Random prueba <strong>9 valores distintos</strong>.
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Grid Search */}
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="font-bold text-slate-800">Grid Search (3×3)</span>
            <span className="font-mono font-bold text-amber-700">
              Mejor: {bestGrid.toFixed(2)}
            </span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Grid Search 3x3">
            <polyline points={curveStr} fill="none" stroke="#10b981" strokeWidth="2" />
            <rect x={padL} y={padT} width={pw} height={ph} fill="#f8fafc" stroke="#cbd5e1" />
            {GRID_PTS.map((p, i) => (
              <g key={i}>
                <line x1={sx(p.x)} y1={padT} x2={sx(p.x)} y2={padT + ph} stroke="#e2e8f0" strokeDasharray="2 2" />
                <circle cx={sx(p.x)} cy={sy(p.y)} r="4" fill="#4f46e5" />
              </g>
            ))}
            <text x={padL + pw / 2} y={H - 5} textAnchor="middle" className="fill-slate-600 text-[9px] font-semibold">
              Hiperparámetro importante (solo 3 valores)
            </text>
          </svg>
        </div>

        {/* Random Search */}
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="font-bold text-slate-800">Random Search (9)</span>
            <span className="font-mono font-bold text-emerald-700">
              Mejor: {bestRand.toFixed(2)}
            </span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Random Search 9 muestras">
            <polyline points={curveStr} fill="none" stroke="#10b981" strokeWidth="2" />
            <rect x={padL} y={padT} width={pw} height={ph} fill="#f8fafc" stroke="#cbd5e1" />
            {randPts.map((p, i) => (
              <g key={i}>
                <line x1={sx(p.x)} y1={padT} x2={sx(p.x)} y2={padT + ph} stroke="#d1fae5" strokeDasharray="2 2" />
                <circle cx={sx(p.x)} cy={sy(p.y)} r="4" fill="#059669" />
              </g>
            ))}
            <text x={padL + pw / 2} y={H - 5} textAnchor="middle" className="fill-slate-600 text-[9px] font-semibold">
              Hiperparámetro importante (9 valores distintos)
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. Bayesian Optimization Loop Visual                                       */
/* -------------------------------------------------------------------------- */

function BayesianLoopVisual() {
  const steps = [
    { n: "1", title: "Historial", desc: "Resultados ya evaluados", cls: "border-slate-300 bg-slate-100 text-slate-900" },
    { n: "2", title: "Modelo sustituto", desc: "Estima media + incertidumbre", cls: "border-indigo-200 bg-indigo-50 text-indigo-950" },
    { n: "3", title: "Adquisición", desc: "Equilibra exploración / explotación", cls: "border-teal-200 bg-teal-50 text-teal-950" },
    { n: "4", title: "Evaluar punto", desc: "Entrena y valida en CV", cls: "border-red-200 bg-red-50 text-red-950" },
  ];

  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
        Esquema visual · Ciclo iterativo de la optimización bayesiana
      </p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        {steps.map((s) => (
          <div key={s.n} className={`rounded-xl border p-3 ${s.cls}`}>
            <div className="text-[10px] font-extrabold uppercase tracking-wide opacity-70">
              Paso {s.n}
            </div>
            <div className="mt-0.5 text-xs font-bold">{s.title}</div>
            <div className="mt-1 text-[11px] leading-snug opacity-85">
              {s.desc}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
        <div className="rounded-xl border border-sky-200 bg-white p-3">
          <strong className="text-sky-900">Exploración (alta incertidumbre):</strong>{" "}
          prueba regiones poco conocidas por si esconden un óptimo mejor.
        </div>
        <div className="rounded-xl border border-emerald-200 bg-white p-3">
          <strong className="text-emerald-900">Explotación (alto rendimiento esperado):</strong>{" "}
          refina cerca de las mejores configuraciones ya observadas.
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 9. Nested Cross-Validation Visual                                          */
/* -------------------------------------------------------------------------- */

function NestedCvVisual() {
  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
        Esquema visual · Nested Cross-Validation (2 bucles separados)
      </p>

      <div className="rounded-2xl border-2 border-red-300 bg-red-50/40 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wide text-red-900">
            Bucle externo · Evaluación imparcial (K_ext folds)
          </span>
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-red-800">
            Fold externo intacto
          </span>
        </div>
        <p className="mt-1 text-xs text-red-950/80">
          Reserva un fold que <strong>nunca</strong> participa en elegir
          hiperparámetros. Al final evalúa ahí el modelo reentrenado.
        </p>

        <div className="mt-3 rounded-xl border-2 border-indigo-300 bg-white p-3.5">
          <div className="text-xs font-extrabold uppercase tracking-wide text-indigo-900">
            Bucle interno · Búsqueda de hiperparámetros (K_int folds)
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Ejecuta Grid / Random / Bayesiana sobre el entrenamiento externo para
            seleccionar la mejor configuración interna <code>λ*</code>.
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-600">
        <strong>Ejemplo de coste:</strong> 5 folds externos × 5 internos × 20
        configuraciones = <strong>500 entrenamientos internos</strong> (+ 5
        reentrenamientos externos).
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 10. Notebook → Script → Pipeline Visual                                    */
/* -------------------------------------------------------------------------- */

function NotebookToPipelineVisual() {
  const stages = [
    {
      step: "1 · Exploración",
      title: "Notebook",
      badge: "Flexible pero frágil",
      badgeCls: "bg-amber-100 text-amber-900",
      borderCls: "border-amber-200 bg-amber-50/40",
      points: [
        "Ideal para explorar datos, probar hipótesis y visualizar.",
        "Riesgo operativo: orden de celdas, estado oculto y rutas locales.",
      ],
    },
    {
      step: "2 · Lógica estable",
      title: "Script modular",
      badge: "Lineal y repetible",
      badgeCls: "bg-sky-100 text-sky-900",
      borderCls: "border-sky-200 bg-sky-50/40",
      points: [
        "Traslada funciones maduras fuera del notebook.",
        "Ejecución secuencial sin estado oculto; externaliza parámetros.",
      ],
    },
    {
      step: "3 · Producción reproducible",
      title: "Pipeline automatizado",
      badge: "Trazable y validado",
      badgeCls: "bg-emerald-100 text-emerald-900",
      borderCls: "border-emerald-200 bg-emerald-50/40",
      points: [
        "Define etapas, entradas, salidas, dependencias y validaciones.",
        "Conserva artefactos, métricas y criterios de aceptación explícitos.",
      ],
    },
  ];

  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
        Esquema visual · Evolución progresiva del notebook al pipeline
      </p>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {stages.map((st) => (
          <div
            key={st.title}
            className={`rounded-xl border p-3.5 ${st.borderCls}`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                {st.step}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${st.badgeCls}`}
              >
                {st.badge}
              </span>
            </div>
            <div className="mt-1 text-sm font-extrabold text-slate-950">
              {st.title}
            </div>
            <ul className="mt-2 space-y-1 text-xs leading-snug text-slate-700">
              {st.points.map((pt) => (
                <li key={pt} className="flex gap-1.5">
                  <span className="text-slate-400">•</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3 text-[11px] sm:grid-cols-4">
        <div>
          <span className="block font-bold text-slate-500">Pasos</span>
          <span className="text-rose-700">Implícitos</span> →{" "}
          <strong className="text-emerald-800">Etapas definidas</strong>
        </div>
        <div>
          <span className="block font-bold text-slate-500">Configuración</span>
          <span className="text-rose-700">Local</span> →{" "}
          <strong className="text-emerald-800">Registrada</strong>
        </div>
        <div>
          <span className="block font-bold text-slate-500">Control</span>
          <span className="text-rose-700">Revisión manual</span> →{" "}
          <strong className="text-emerald-800">Validaciones auto.</strong>
        </div>
        <div>
          <span className="block font-bold text-slate-500">Salidas</span>
          <span className="text-rose-700">Dispersas</span> →{" "}
          <strong className="text-emerald-800">Artefactos trazables</strong>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 11. ML Lineage Triad & Artifact Registry Visual                            */
/* -------------------------------------------------------------------------- */

function MlLineageTriadVisual() {
  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
        Esquema visual · Trazabilidad completa (tríada versionada → run → registro)
      </p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-indigo-200 bg-white p-3">
          <div className="text-[10px] font-bold uppercase text-indigo-700">
            1. Código
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Commit Git exacto
          </div>
          <p className="mt-1 text-[11px] text-slate-600">
            Versión del pipeline, transformaciones y scripts de evaluación.
          </p>
        </div>
        <div className="rounded-xl border border-sky-200 bg-white p-3">
          <div className="text-[10px] font-bold uppercase text-sky-700">
            2. Datos
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Snapshot / Hash / Versión
          </div>
          <p className="mt-1 text-[11px] text-slate-600">
            Dataset exacto validado con contrato de datos antes de entrenar.
          </p>
        </div>
        <div className="rounded-xl border border-violet-200 bg-white p-3">
          <div className="text-[10px] font-bold uppercase text-violet-700">
            3. Modelo
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            ID único + Metadatos
          </div>
          <p className="mt-1 text-[11px] text-slate-600">
            Artefacto versionado acompañado de configuración (YAML), semillas y
            entorno del run.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center text-xs font-bold text-slate-400">
        ↓ Vinculados dentro de cada ejecución (Run trazable — incluso si falla) ↓
      </div>

      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-emerald-950">
            Registro de modelos y artefactos (sin sobrescribir versiones)
          </span>
          <div className="flex flex-wrap gap-1 text-[10px] font-bold">
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">
              Candidato
            </span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-900">
              Validado
            </span>
            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-rose-900">
              Rechazado
            </span>
            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-slate-700">
              Archivado
            </span>
          </div>
        </div>
        <p className="mt-1.5 text-xs text-emerald-900/90">
          Guarda el paquete completo: <strong>modelo + pipeline de preprocesamiento + configuración + métricas + matriz de confusión + informes de validación</strong>.
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 12. Interactive DAG Orchestration & Failure Policy Simulator               */
/* -------------------------------------------------------------------------- */

type DagScenarioKey = "clean" | "transient" | "bad_schema" | "below_baseline";
type DagNodeStatus = "ok" | "retried_ok" | "blocked" | "failed" | "rejected";

function DagOrchestrationVisual() {
  const [scenario, setScenario] = useState<DagScenarioKey>("clean");

  const scenarios: Record<
    DagScenarioKey,
    {
      label: string;
      summary: string;
      tone: string;
      nodes: Array<{
        id: string;
        title: string;
        status: DagNodeStatus;
        note: string;
      }>;
    }
  > = {
    clean: {
      label: "Ejecución limpia",
      summary:
        "Todas las dependencias se cumplen en orden: el candidato supera F1_baseline + δ y pasa a estado «Validado» en el registro.",
      tone: "border-emerald-200 bg-emerald-50/70 text-emerald-950",
      nodes: [
        { id: "1", title: "Ingesta", status: "ok", note: "Snapshot v4 leído" },
        { id: "2", title: "Validar datos", status: "ok", note: "Contrato OK" },
        { id: "3", title: "Entrenar", status: "ok", note: "Pipeline + fit" },
        { id: "4", title: "Evaluar", status: "ok", note: "F1 = 0,86" },
        { id: "5", title: "Puerta +δ", status: "ok", note: "≥ 0,83 + 0,02" },
        { id: "6", title: "Registro", status: "ok", note: "Candidato válido" },
      ],
    },
    transient: {
      label: "Fallo transitorio (red)",
      summary:
        "La fuente de datos falló 1 vez por corte temporal de red: el orquestador aplica un reintento automático (retry), la ingesta se recupera y el DAG continúa normalmente.",
      tone: "border-sky-200 bg-sky-50/70 text-sky-950",
      nodes: [
        {
          id: "1",
          title: "Ingesta",
          status: "retried_ok",
          note: "Retry 2/3 → OK",
        },
        { id: "2", title: "Validar datos", status: "ok", note: "Contrato OK" },
        { id: "3", title: "Entrenar", status: "ok", note: "Pipeline + fit" },
        { id: "4", title: "Evaluar", status: "ok", note: "F1 = 0,86" },
        { id: "5", title: "Puerta +δ", status: "ok", note: "Supera umbral" },
        { id: "6", title: "Registro", status: "ok", note: "Candidato válido" },
      ],
    },
    bad_schema: {
      label: "Esquema inválido",
      summary:
        "Aparecen ingresos negativos y edades fuera de rango: la validación de datos falla SIN reintentos inútiles, dispara una alerta y BLOQUEA el entrenamiento para evitar aprender de datos corruptos.",
      tone: "border-rose-200 bg-rose-50/70 text-rose-950",
      nodes: [
        { id: "1", title: "Ingesta", status: "ok", note: "Snapshot v5 leído" },
        {
          id: "2",
          title: "Validar datos",
          status: "failed",
          note: "Error crítico · Alerta",
        },
        { id: "3", title: "Entrenar", status: "blocked", note: "Bloqueado" },
        { id: "4", title: "Evaluar", status: "blocked", note: "Bloqueado" },
        { id: "5", title: "Puerta +δ", status: "blocked", note: "Bloqueado" },
        { id: "6", title: "Registro", status: "blocked", note: "Sin modelo" },
      ],
    },
    below_baseline: {
      label: "Peor que baseline",
      summary:
        "Éxito técnico ≠ validez del modelo: el pipeline terminó sin errores de código, pero el candidato (F1 = 0,81) no supera F1_baseline + δ (0,85) y queda registrado como «Rechazado».",
      tone: "border-amber-200 bg-amber-50/70 text-amber-950",
      nodes: [
        { id: "1", title: "Ingesta", status: "ok", note: "Snapshot v6 leído" },
        { id: "2", title: "Validar datos", status: "ok", note: "Contrato OK" },
        { id: "3", title: "Entrenar", status: "ok", note: "Fin sin error" },
        { id: "4", title: "Evaluar", status: "ok", note: "F1 = 0,81" },
        {
          id: "5",
          title: "Puerta +δ",
          status: "rejected",
          note: "0,81 < 0,85",
        },
        {
          id: "6",
          title: "Registro",
          status: "rejected",
          note: "Rechazado (trazado)",
        },
      ],
    },
  };

  const active = scenarios[scenario];

  const statusClasses: Record<DagNodeStatus, string> = {
    ok: "border-emerald-300 bg-emerald-50 text-emerald-950",
    retried_ok: "border-sky-400 bg-sky-50 text-sky-950",
    failed: "border-rose-400 bg-rose-50 text-rose-950",
    blocked: "border-dashed border-slate-300 bg-slate-100/80 text-slate-400",
    rejected: "border-amber-400 bg-amber-50 text-amber-950",
  };

  return (
    <div className="mt-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-indigo-600" />
          <h4 className="text-xs font-bold uppercase tracking-wide text-indigo-950 sm:text-sm">
            Simulador interactivo · Orquestación DAG, reintentos y puertas de
            calidad
          </h4>
        </div>
      </div>

      {/* Scenario Selector */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {(Object.keys(scenarios) as DagScenarioKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setScenario(key)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
              scenario === key
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {scenarios[key].label}
          </button>
        ))}
      </div>

      {/* DAG Nodes */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {active.nodes.map((node) => (
          <div
            key={node.id}
            className={`rounded-xl border-2 p-2.5 text-center transition ${statusClasses[node.status]}`}
          >
            <div className="font-mono text-[10px] font-bold opacity-60">
              Paso {node.id}
            </div>
            <div className="mt-0.5 text-xs font-extrabold leading-tight">
              {node.title}
            </div>
            <div className="mt-1 text-[10px] font-semibold leading-tight opacity-85">
              {node.note}
            </div>
          </div>
        ))}
      </div>

      <div
        className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${active.tone}`}
      >
        <strong>Comportamiento del DAG:</strong> {active.summary}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ML Unit 1 Visuals: IA ⊃ ML ⊃ DL, Paradigm Compare, 7-Phase Project Cycle   */
/* -------------------------------------------------------------------------- */

function AiMlDlNestingVisual() {
  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
        Esquema visual · Jerarquía Inteligencia Artificial ⊃ Machine Learning ⊃ Deep Learning
      </p>

      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xs font-bold text-indigo-950">
            Inteligencia Artificial (IA · 1956, Dartmouth)
          </span>
          <span className="text-[11px] text-indigo-800/90">
            Campo amplio que incluye reglas lógicas, búsqueda y sistemas basados en datos
          </span>
        </div>

        <div className="mt-3 rounded-xl border border-sky-300 bg-sky-50/90 p-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-xs font-bold text-sky-950">
              Machine Learning (ML · estadística matemática)
            </span>
            <span className="text-[11px] text-sky-900/90">
              Árboles de decisión, regresión logística, SVM, KNN, bosques aleatorios…
            </span>
          </div>

          <div className="mt-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-bold text-emerald-950">
                Deep Learning (1986, Rina Dechter · redes neuronales profundas)
              </span>
              <span className="text-[11px] text-emerald-900/90">
                Visión artificial, reconocimiento del habla y procesamiento del lenguaje
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MlParadigmCompareVisual() {
  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
        Esquema visual · Programación tradicional vs. Paradigma de Machine Learning
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <p className="text-xs font-bold text-slate-900">
            Programación tradicional (reglas fijas)
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-slate-800">
              Datos
            </span>
            <span className="text-slate-400">+</span>
            <span className="rounded-lg bg-amber-100 px-2.5 py-1.5 text-amber-950">
              Programa (reglas)
            </span>
            <span className="text-slate-400">→</span>
            <span className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-white">
              Ordenador
            </span>
            <span className="text-slate-400">→</span>
            <span className="rounded-lg bg-emerald-100 px-2.5 py-1.5 text-emerald-950">
              Resultado
            </span>
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-slate-600">
            El experto humano aporta <strong>todas las reglas</strong> (p. ej. umbrales fijos de glucosa e insulina).
          </p>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5">
          <p className="text-xs font-bold text-indigo-950">
            Paradigma de Machine Learning (reglas estadísticas)
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
            <span className="rounded-lg bg-white px-2.5 py-1.5 text-slate-800 ring-1 ring-indigo-200">
              Datos
            </span>
            <span className="text-indigo-400">+</span>
            <span className="rounded-lg bg-emerald-100 px-2.5 py-1.5 text-emerald-950">
              Resultados históricos
            </span>
            <span className="text-indigo-400">→</span>
            <span className="rounded-lg bg-indigo-700 px-2.5 py-1.5 text-white">
              Ordenador
            </span>
            <span className="text-indigo-400">→</span>
            <span className="rounded-lg bg-amber-100 px-2.5 py-1.5 text-amber-950">
              Programa (reglas)
            </span>
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-indigo-950/85">
            El experto elige las variables relevantes y aporta históricos; el ordenador <strong>extrae estadísticamente</strong> las reglas.
          </p>
        </div>
      </div>
    </div>
  );
}

function MlProjectLifecycleVisual() {
  const phases = [
    { num: 1, title: "Objetivo de negocio", group: "data" },
    { num: 2, title: "Recogida en crudo", group: "data" },
    { num: 3, title: "Exploración y limpieza", group: "data" },
    { num: 4, title: "Transformación y feature engineering", group: "data" },
    { num: 5, title: "Entrenamiento", group: "model" },
    { num: 6, title: "Evaluación de calidad", group: "model" },
    { num: 7, title: "Puesta en producción (cíclica)", group: "prod" },
  ] as const;

  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
          Esquema visual · Las 7 fases y la distribución de esfuerzo (90 % vs. 10 %)
        </p>
      </div>

      {/* 90/10 Effort Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex h-6 w-full overflow-hidden rounded-lg font-mono text-[10px] font-bold">
          <div
            className="flex items-center justify-center bg-indigo-600 text-white"
            style={{ width: "90%" }}
          >
            90 % · Fases 1–4 (Negocio y preparación de datos)
          </div>
          <div
            className="flex items-center justify-center bg-emerald-600 text-white"
            style={{ width: "10%" }}
          >
            10 %
          </div>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">
          Las plataformas modernas aceleran entrenamiento y evaluación (10 %); el verdadero cuello de botella está en negocio, recogida, limpieza y feature engineering (90 %).
        </p>
      </div>

      {/* 7 Phases Flow */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {phases.map((p) => {
          const tone =
            p.group === "data"
              ? "border-indigo-200 bg-indigo-50/60 text-indigo-950"
              : p.group === "model"
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                : "border-amber-200 bg-amber-50/70 text-amber-950";
          const badge =
            p.group === "data"
              ? "bg-indigo-600 text-white"
              : p.group === "model"
                ? "bg-emerald-600 text-white"
                : "bg-amber-600 text-white";
          return (
            <div
              key={p.num}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${tone}`}
            >
              <span
                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-bold ${badge}`}
              >
                {p.num}
              </span>
              <span className="leading-snug">{p.title}</span>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] font-medium text-slate-600">
        ↻ <strong>Sistema vivo:</strong> tras pasar a producción se monitoriza y reentrena periódicamente (o se vuelve a fases anteriores si surgen nuevos datos o cambia el objetivo).
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Dispatcher                                                                 */
/* -------------------------------------------------------------------------- */

export function TopicVisual({ diagramId }: { diagramId: StudyDiagramId }) {
  switch (diagramId) {
    case "ai-ml-dl-nesting":
      return <AiMlDlNestingVisual />;
    case "ml-paradigm-compare":
      return <MlParadigmCompareVisual />;
    case "ml-project-lifecycle":
      return <MlProjectLifecycleVisual />;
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
    case "log-scale":
      return <LogScaleVisual />;
    case "grid-vs-random-interactive":
      return <GridVsRandomVisual />;
    case "bayesian-loop":
      return <BayesianLoopVisual />;
    case "nested-cv":
      return <NestedCvVisual />;
    case "notebook-to-pipeline":
      return <NotebookToPipelineVisual />;
    case "ml-lineage-triad":
      return <MlLineageTriadVisual />;
    case "dag-orchestration-interactive":
      return <DagOrchestrationVisual />;
  }
}
