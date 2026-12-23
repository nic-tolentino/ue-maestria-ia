"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";

interface SampleCase {
  id: string;
  score: number; // predicted probability of positive class
  actual: 0 | 1; // 1 = real positive (e.g. fraud), 0 = real negative
}

// 10 realistic scored examples (5 real positives, 5 real negatives)
// Yields a clean step curve with exact AUC = 22 / 25 = 0.88
const SAMPLES: SampleCase[] = [
  { id: "A", score: 0.95, actual: 1 },
  { id: "B", score: 0.86, actual: 1 },
  { id: "C", score: 0.78, actual: 0 }, // tricky false positive near top
  { id: "D", score: 0.71, actual: 1 },
  { id: "E", score: 0.62, actual: 1 },
  { id: "F", score: 0.54, actual: 0 },
  { id: "G", score: 0.43, actual: 0 },
  { id: "H", score: 0.35, actual: 1 }, // tricky false negative
  { id: "I", score: 0.22, actual: 0 },
  { id: "J", score: 0.11, actual: 0 },
];

interface RocPoint {
  threshold: number;
  fpr: number;
  tpr: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

function evalAtThreshold(threshold: number): RocPoint {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  for (const s of SAMPLES) {
    const pred = s.score >= threshold ? 1 : 0;
    if (pred === 1 && s.actual === 1) tp++;
    else if (pred === 1 && s.actual === 0) fp++;
    else if (pred === 0 && s.actual === 0) tn++;
    else fn++;
  }
  const tpr = tp / (tp + fn);
  const fpr = fp / (fp + tn);
  return { threshold, fpr, tpr, tp, fp, tn, fn };
}

export function RocAucVisual() {
  const [threshold, setThreshold] = useState<number>(0.5);

  const { curvePoints, auc, concordantPairs, totalPairs } = useMemo(() => {
    const thresholds = [1.01, ...SAMPLES.map((s) => s.score), 0.0];
    const pts = thresholds.map((th) => evalAtThreshold(th));

    // Trapezoidal rule across ordered ROC points
    let area = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1].fpr - pts[i].fpr;
      const avgY = (pts[i].tpr + pts[i + 1].tpr) / 2;
      area += dx * avgY;
    }

    // Pairwise ranking check: P(score(pos) > score(neg))
    const positives = SAMPLES.filter((s) => s.actual === 1);
    const negatives = SAMPLES.filter((s) => s.actual === 0);
    let concordant = 0;
    for (const p of positives) {
      for (const n of negatives) {
        if (p.score > n.score) concordant += 1;
        else if (p.score === n.score) concordant += 0.5;
      }
    }

    return {
      curvePoints: pts,
      auc: area,
      concordantPairs: concordant,
      totalPairs: positives.length * negatives.length,
    };
  }, []);

  const current = useMemo(() => evalAtThreshold(threshold), [threshold]);
  const precision =
    current.tp + current.fp > 0
      ? current.tp / (current.tp + current.fp)
      : null;

  // SVG plot geometry
  const W = 280;
  const H = 240;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 36;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (fpr: number) => padL + fpr * plotW;
  const toY = (tpr: number) => padT + (1 - tpr) * plotH;

  const polylinePts = curvePoints
    .map((p) => `${toX(p.fpr).toFixed(1)},${toY(p.tpr).toFixed(1)}`)
    .join(" ");

  const areaPath = [
    `M ${toX(0).toFixed(1)} ${toY(0).toFixed(1)}`,
    ...curvePoints.map(
      (p) => `L ${toX(p.fpr).toFixed(1)} ${toY(p.tpr).toFixed(1)}`,
    ),
    `L ${toX(1).toFixed(1)} ${toY(0).toFixed(1)}`,
    "Z",
  ].join(" ");

  return (
    <div className="mt-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
          <h4 className="text-xs font-bold uppercase tracking-wide text-indigo-950 sm:text-sm">
            Laboratorio interactivo · Cómo el umbral dibuja la curva ROC
          </h4>
        </div>
        <span className="rounded-full border border-indigo-200 bg-white px-2.5 py-0.5 text-xs font-bold text-indigo-800">
          AUC = {auc.toFixed(2)} ({concordantPairs}/{totalPairs} pares bien
          ordenados)
        </span>
      </div>

      <p className="mb-4 text-xs leading-relaxed text-slate-600">
        Mueve el <strong>umbral de decisión (threshold)</strong> para ver cómo
        cambia la clasificación de 10 casos (5 positivos reales{" "}
        <span className="font-semibold text-emerald-700">●</span> y 5 negativos
        reales <span className="font-semibold text-slate-500">○</span>) y cómo
        ese movimiento desplaza el punto rojo a lo largo de la curva ROC.{" "}
        <strong>El AUC no cambia al mover el umbral</strong>: resume toda la
        curva a la vez.
      </p>

      {/* Threshold slider */}
      <div className="mb-4 rounded-xl border border-slate-200 bg-white px-3.5 py-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">
            Umbral de decisión (threshold):
          </span>
          <span className="rounded-md bg-red-50 px-2 py-0.5 font-mono font-bold text-red-700">
            ≥ {threshold.toFixed(2)} → Positivo
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-red-600"
          aria-label="Umbral de decisión"
        />
        <div className="mt-1 flex justify-between gap-2 text-[10px] text-slate-400">
          <span>
            <span className="sm:hidden">0,00 (todo +)</span>
            <span className="hidden sm:inline">0,00 (todo Positivo → TPR=1, FPR=1)</span>
          </span>
          <span>0,50</span>
          <span>
            <span className="sm:hidden">1,00 (todo −)</span>
            <span className="hidden sm:inline">1,00 (todo Negativo → TPR=0, FPR=0)</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: SVG ROC curve */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-3 lg:col-span-6">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full max-w-[300px]"
            role="img"
            aria-label="Gráfico interactivo de curva ROC-AUC"
          >
            {/* Gridlines */}
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <g key={v}>
                <line
                  x1={padL}
                  y1={toY(v)}
                  x2={W - padR}
                  y2={toY(v)}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                />
                <line
                  x1={toX(v)}
                  y1={padT}
                  x2={toX(v)}
                  y2={H - padB}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                />
                <text
                  x={padL - 6}
                  y={toY(v) + 3}
                  textAnchor="end"
                  className="fill-slate-400 text-[9px]"
                >
                  {v.toFixed(2)}
                </text>
                <text
                  x={toX(v)}
                  y={H - padB + 13}
                  textAnchor="middle"
                  className="fill-slate-400 text-[9px]"
                >
                  {v.toFixed(2)}
                </text>
              </g>
            ))}

            {/* Shaded AUC area */}
            <path d={areaPath} fill="rgba(79, 70, 229, 0.14)" />

            {/* Random chance diagonal */}
            <line
              x1={toX(0)}
              y1={toY(0)}
              x2={toX(1)}
              y2={toY(1)}
              stroke="#94a3b8"
              strokeWidth="1.25"
              strokeDasharray="4 4"
            />
            <text
              x={toX(0.58)}
              y={toY(0.45)}
              transform={`rotate(-39 ${toX(0.58)} ${toY(0.45)})`}
              className="fill-slate-400 text-[9px] font-medium"
            >
              Azar (AUC = 0,50)
            </text>

            {/* ROC Curve */}
            <polyline
              points={polylinePts}
              fill="none"
              stroke="#4f46e5"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Vertices */}
            {curvePoints.map((p, idx) => (
              <circle
                key={idx}
                cx={toX(p.fpr)}
                cy={toY(p.tpr)}
                r="2.5"
                fill="#4f46e5"
              />
            ))}

            {/* Active threshold point */}
            <circle
              cx={toX(current.fpr)}
              cy={toY(current.tpr)}
              r="6"
              fill="#dc2626"
              stroke="#ffffff"
              strokeWidth="2"
            />

            {/* Axis labels */}
            <text
              x={padL + plotW / 2}
              y={H - 4}
              textAnchor="middle"
              className="fill-slate-600 text-[10px] font-semibold"
            >
              FPR · Tasa de falsos positivos
            </text>
            <text
              x={12}
              y={padT + plotH / 2}
              textAnchor="middle"
              transform={`rotate(-90 12 ${padT + plotH / 2})`}
              className="fill-slate-600 text-[10px] font-semibold"
            >
              TPR · Recall
            </text>

            {/* AUC label inside area */}
            <text
              x={toX(0.62)}
              y={toY(0.2)}
              textAnchor="middle"
              className="fill-indigo-800 text-[11px] font-bold"
            >
              AUC = {auc.toFixed(2)}
            </text>
          </svg>
        </div>

        {/* Right: Scored examples + live confusion metrics */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-6">
          {/* Scored cases list */}
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">
              10 ejemplos ordenados por probabilidad predicha
            </p>
            <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
              {SAMPLES.map((s) => {
                const predPos = s.score >= threshold;
                let tag = "VN";
                let style = "border-slate-200 bg-slate-50 text-slate-600";
                if (predPos && s.actual === 1) {
                  tag = "VP";
                  style = "border-emerald-300 bg-emerald-50 text-emerald-900";
                } else if (predPos && s.actual === 0) {
                  tag = "FP";
                  style = "border-amber-300 bg-amber-50 text-amber-900";
                } else if (!predPos && s.actual === 1) {
                  tag = "FN";
                  style = "border-rose-300 bg-rose-50 text-rose-900";
                }

                return (
                  <div
                    key={s.id}
                    className={`rounded-lg border px-1.5 py-1.5 text-center transition ${style}`}
                    title={`Real: ${s.actual === 1 ? "Positivo" : "Negativo"} · Score: ${s.score.toFixed(2)}`}
                  >
                    <div className="text-[10px] font-bold">
                      {s.actual === 1 ? "● +" : "○ −"}
                    </div>
                    <div className="font-mono text-[11px] font-semibold">
                      {s.score.toFixed(2)}
                    </div>
                    <div className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wide">
                      {tag}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Confusion Matrix + TPR/FPR readout */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-emerald-200 bg-white p-2.5 text-center">
              <div className="text-[10px] font-semibold uppercase text-slate-500">
                TPR (Recall)
              </div>
              <div className="font-mono text-base font-bold text-emerald-700">
                {current.tpr.toFixed(2)}
              </div>
              <div className="text-[10px] text-slate-500">
                VP {current.tp} / (VP {current.tp} + FN {current.fn})
              </div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-white p-2.5 text-center">
              <div className="text-[10px] font-semibold uppercase text-slate-500">
                FPR (Falsa alarma)
              </div>
              <div className="font-mono text-base font-bold text-amber-700">
                {current.fpr.toFixed(2)}
              </div>
              <div className="text-[10px] text-slate-500">
                FP {current.fp} / (FP {current.fp} + VN {current.tn})
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-600">
            <strong>En este umbral:</strong>{" "}
            <span className="font-mono">
              VP={current.tp}, FP={current.fp}, FN={current.fn}, VN={current.tn}
            </span>{" "}
            · Precision ={" "}
            <span className="font-mono font-semibold text-slate-900">
              {precision === null ? "—" : precision.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
