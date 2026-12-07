"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { SlidersHorizontal, ArrowRight, CheckCircle2 } from "lucide-react";

export default function HeroWealthShowcase3D() {
  const [simDeposit, setSimDeposit] = useState<number>(25000);
  const [showSimTray, setShowSimTray] = useState<boolean>(true);

  const baseCorpus = 1425000;
  const targetCorpus = 2500000;
  const monthlyPlan = 40000;
  const annualRate = 0.084;

  // Deterministic compounding projection over 5 years (years 0..5)
  const projection = useMemo(() => {
    const years = [0, 1, 2, 3, 4, 5];
    const monthlyRate = annualRate / 12;

    const calcValue = (yr: number, initial: number) => {
      if (yr === 0) return initial;
      const months = yr * 12;
      const fvInitial = initial * Math.pow(1 + monthlyRate, months);
      const fvSip =
        monthlyPlan * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
      return Math.round(fvInitial + fvSip);
    };

    const baselinePoints = years.map((yr) => calcValue(yr, baseCorpus));
    const boostedPoints = years.map((yr) => calcValue(yr, baseCorpus + simDeposit));

    const maxVal = Math.max(...boostedPoints, 5000000);
    const minVal = baseCorpus * 0.9;

    const toCoords = (vals: number[]) =>
      vals
        .map((val, idx) => {
          const x = 16 + (idx / (years.length - 1)) * 368;
          const y = 112 - ((val - minVal) / (maxVal - minVal)) * 92;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");

    return {
      years,
      baselinePoints,
      boostedPoints,
      baselinePath: toCoords(baselinePoints),
      boostedPath: toCoords(boostedPoints),
      finalBoosted: boostedPoints[boostedPoints.length - 1],
      monthsAccelerated: (simDeposit / 12500).toFixed(1),
    };
  }, [simDeposit]);

  const progressPercent = Math.min(
    100,
    Math.round(((baseCorpus + (showSimTray ? simDeposit : 0)) / targetCorpus) * 100)
  );
  const remaining = Math.max(0, targetCorpus - baseCorpus - (showSimTray ? simDeposit : 0));

  return (
    <div className="w-full max-w-[560px] mx-auto">
      <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.1)] p-6 space-y-5">
        {/* Card header with signature verification marker */}
        <div className="flex items-center justify-between pb-4 border-b border-[rgba(237,237,237,0.08)] gap-2">
          <div className="flex items-center gap-2 text-xs text-[#a1a1a6]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
            <span>Sample wealth ledger</span>
          </div>
          <span className="font-mono text-[11px] text-[#85858b] bg-[#141415] px-2 py-0.5 rounded-md border border-[rgba(237,237,237,0.08)]">
            CTX-2030-DEMO
          </span>
        </div>

        {/* Primary figures */}
        <div className="grid grid-cols-2 gap-4 pb-5 border-b border-[rgba(237,237,237,0.08)]">
          <div>
            <span className="text-xs text-[#85858b] block">Total tracked wealth</span>
            <div className="text-2xl sm:text-[28px] font-medium text-[#ededed] tabular-nums tracking-tight mt-1">
              ₹{baseCorpus.toLocaleString("en-IN")}
            </div>
            <span className="inline-block text-xs text-[#4cc38a] tabular-nums mt-1">
              +8.4% p.a. assumed yield
            </span>
          </div>
          <div className="border-l border-[rgba(237,237,237,0.08)] pl-4">
            <span className="text-xs text-[#85858b] block">5-year projected corpus</span>
            <div className="text-2xl sm:text-[28px] font-medium text-[#ededed] tabular-nums tracking-tight mt-1">
              ₹{projection.finalBoosted.toLocaleString("en-IN")}
            </div>
            <span className="inline-block text-xs text-[#a1a1a6] tabular-nums mt-1">
              Monthly SIP ₹{monthlyPlan.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {/* Trajectory chart */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#a1a1a6]">5-year compounding trajectory</span>
            <div className="flex items-center gap-4 text-[11px] font-mono">
              <span className="flex items-center gap-1.5 text-[#85858b]">
                <span className="w-2.5 h-[2px] bg-[#85858b] inline-block" />
                Baseline
              </span>
              <span className="flex items-center gap-1.5 text-[#4cc38a]">
                <span className="w-2.5 h-[2px] bg-[#4cc38a] inline-block" />
                With deposit
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.06)] p-3">
            <svg
              viewBox="0 0 400 128"
              className="w-full h-32 overflow-visible"
              role="img"
              aria-label="5-year baseline vs deposit-adjusted compounding curve"
            >
              {/* Muted horizontal grid */}
              {[24, 54, 84, 112].map((y) => (
                <line
                  key={y}
                  x1="16"
                  y1={y}
                  x2="384"
                  y2={y}
                  stroke="rgba(237, 237, 237, 0.06)"
                  strokeWidth="1"
                />
              ))}

              {/* Baseline curve */}
              <polyline
                fill="none"
                stroke="#85858b"
                strokeWidth="1.75"
                strokeDasharray="4 4"
                points={projection.baselinePath}
              />

              {/* Boosted curve */}
              <polyline
                fill="none"
                stroke="#4cc38a"
                strokeWidth="2.25"
                points={projection.boostedPath}
              />

              {/* Year labels */}
              {projection.years.map((yr, idx) => {
                const x = 16 + (idx / (projection.years.length - 1)) * 368;
                return (
                  <text
                    key={yr}
                    x={x}
                    y="126"
                    textAnchor="middle"
                    fill="#85858b"
                    fontSize="10"
                    fontFamily="var(--font-mono), monospace"
                  >
                    {2026 + yr}
                  </text>
                );
              })}
            </svg>
          </div>
        </div>

        {/* 2030 Goal milestone */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#ededed] font-medium">
              2030 Target: ₹{targetCorpus.toLocaleString("en-IN")}
            </span>
            <span className="font-mono text-[#4cc38a] tabular-nums">
              {progressPercent}% funded
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#232325] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#4cc38a] transition-[width] duration-200 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-[#85858b] tabular-nums">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#4cc38a]" strokeWidth={1.5} />
              <span>Health score: 94/100</span>
            </span>
            <span>₹{remaining.toLocaleString("en-IN")} remaining</span>
          </div>
        </div>

        {/* Interactive deposit simulation */}
        <div className="pt-4 border-t border-[rgba(237,237,237,0.08)] space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowSimTray(!showSimTray)}
              className="text-xs font-medium text-[#ededed] hover:text-[#4cc38a] flex items-center gap-2 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
              <span>{showSimTray ? "Hide deposit simulation" : "Simulate lump-sum deposit"}</span>
            </button>
            <span className="font-mono text-[11px] text-[#85858b]">Python Decimal</span>
          </div>

          {showSimTray && (
            <div className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#a1a1a6]">One-time deposit</span>
                <span className="font-mono font-medium text-[#4cc38a] tabular-nums">
                  +₹{simDeposit.toLocaleString("en-IN")}
                </span>
              </div>
              <input
                type="range"
                min="5000"
                max="200000"
                step="5000"
                value={simDeposit}
                onChange={(e) => setSimDeposit(Number(e.target.value))}
                aria-label="Simulated one-time deposit"
                className="w-full accent-[#34b87a] cursor-pointer"
              />
              <p className="text-xs text-[#a1a1a6] tabular-nums">
                Brings the 2030 target forward by{" "}
                <span className="text-[#ededed] font-medium">
                  {projection.monthsAccelerated} months
                </span>{" "}
                at 8.4% annual compounding.
              </p>
            </div>
          )}
        </div>

        {/* Footer action */}
        <div className="pt-3 border-t border-[rgba(237,237,237,0.08)] flex items-center justify-between text-xs">
          <span className="text-[#85858b]">SEBI &amp; SEC disclosure checks active</span>
          <Link
            href="/dashboard"
            className="text-[#ededed] hover:text-[#4cc38a] font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <span>Open live dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </div>
  );
}
