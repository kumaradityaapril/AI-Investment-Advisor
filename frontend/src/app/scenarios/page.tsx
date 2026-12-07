"use client";

import { useState, useEffect, useMemo } from "react";
import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";
import {
  SlidersHorizontal,
  TrendingUp,
  AlertCircle,
  Zap,
  ShieldAlert,
} from "lucide-react";

interface ScenarioTemplate {
  template_id?: string;
  title?: string;
  name?: string;
  description: string;
  parameters?: {
    delta_monthly_investment?: number;
    delta_monthly_income?: number;
    delta_monthly_expenses?: number;
    one_time_lump_sum?: number;
    assumed_annual_return_percent?: number;
  };
  monthly_investment_delta?: number;
  monthly_income_delta?: number;
  monthly_expenses_delta?: number;
  lump_sum_investment?: number;
  time_horizon_years?: number;
  expected_annual_return_percent?: number;
}

interface ScenarioSimulationResult {
  scenario_name: string;
  baseline_projection: {
    final_future_value: number;
    total_invested: number;
    total_interest: number;
    annual_breakdown?: Array<{
      year: number;
      beginning_balance: number;
      annual_contribution: number;
      interest_earned: number;
      ending_balance: number;
    }>;
  };
  scenario_projection: {
    final_future_value: number;
    total_invested: number;
    total_interest: number;
    annual_breakdown?: Array<{
      year: number;
      beginning_balance: number;
      annual_contribution: number;
      interest_earned: number;
      ending_balance: number;
    }>;
  };
  difference: {
    future_value_delta: number;
    total_invested_delta: number;
    total_interest_delta: number;
    percentage_increase?: number;
  };
  ai_explanation: {
    summary_narrative: string;
    key_takeaways: string[];
    risk_considerations: string[];
    goal_impact_analysis: string;
  };
  disclaimer: string;
}

export default function ScenariosPage() {
  const [templates, setTemplates] = useState<ScenarioTemplate[]>([]);
  const [scenarioName, setScenarioName] = useState("Increase SIP by ₹5,000");
  const [sipDelta, setSipDelta] = useState<number>(5000);
  const [lumpSum, setLumpSum] = useState<number>(0);
  const [horizonYears, setHorizonYears] = useState<number>(10);
  const [returnRate, setReturnRate] = useState<number>(11);

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ScenarioSimulationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTemplates() {
      try {
        const data = await apiRequest<ScenarioTemplate[]>("/scenarios/templates");
        if (data && data.length > 0) {
          setTemplates(data);
        }
      } catch {
        // ignore
      }
    }
    fetchTemplates();
  }, []);

  const applyTemplate = (tpl: ScenarioTemplate) => {
    const title = tpl.title || tpl.name || "Custom scenario";
    setScenarioName(title);
    const sip =
      tpl.parameters?.delta_monthly_investment ?? tpl.monthly_investment_delta;
    if (sip !== undefined) setSipDelta(Number(sip));
    const lump = tpl.parameters?.one_time_lump_sum ?? tpl.lump_sum_investment;
    if (lump !== undefined) setLumpSum(Number(lump));
    const returnVal =
      tpl.parameters?.assumed_annual_return_percent ??
      tpl.expected_annual_return_percent;
    if (returnVal !== undefined) setReturnRate(Number(returnVal));
    if (tpl.time_horizon_years !== undefined)
      setHorizonYears(Number(tpl.time_horizon_years));
  };

  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const data = await apiRequest<ScenarioSimulationResult>(
        "/scenarios/simulate",
        {
          method: "POST",
          body: JSON.stringify({
            scenario_name: scenarioName,
            parameters: {
              delta_monthly_investment: sipDelta,
              one_time_lump_sum: lumpSum,
              time_horizon_years: horizonYears,
              assumed_annual_return_percent: returnRate,
            },
            monthly_investment_delta: sipDelta,
            lump_sum_investment: lumpSum,
            time_horizon_years: horizonYears,
            expected_annual_return_percent: returnRate,
          }),
        }
      );
      setResult(data);
    } catch (err: any) {
      setError(
        err.message || "Simulation failed. Please verify your profile baseline."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const chartData = useMemo(() => {
    if (!result) return null;
    const baseBreakdown = result.baseline_projection.annual_breakdown;
    const scenBreakdown = result.scenario_projection.annual_breakdown;
    if (
      !baseBreakdown ||
      !scenBreakdown ||
      baseBreakdown.length < 2 ||
      scenBreakdown.length < 2
    ) {
      return null;
    }

    const baseVals = baseBreakdown.map((b) => Number(b.ending_balance));
    const scenVals = scenBreakdown.map((s) => Number(s.ending_balance));
    const maxVal = Math.max(...baseVals, ...scenVals, 1);
    const minVal = Math.min(...baseVals, ...scenVals, 0);
    const span = Math.max(maxVal - minVal, 1);

    const toPoints = (vals: number[]) =>
      vals
        .map((v, idx) => {
          const x = 16 + (idx / (vals.length - 1)) * 468;
          const y = 148 - ((v - minVal) / span) * 124;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");

    return {
      years: scenBreakdown.map((s) => s.year),
      basePoints: toPoints(baseVals),
      scenPoints: toPoints(scenVals),
    };
  }, [result]);

  return (
    <ProtectedRoute>
      <AppShell>
        {/* Header */}
        <header className="pb-6 border-b border-[rgba(237,237,237,0.08)] mb-8">
          <div className="inline-flex items-center gap-2 text-xs text-[#a1a1a6] mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
            <span>Compounding simulation</span>
            <span className="font-mono text-[11px] text-[#85858b]">WHAT-IF</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-[-0.02em]">
            Financial scenario simulator
          </h1>
          <p className="text-sm text-[#a1a1a6] max-w-2xl mt-1">
            Model SIP adjustments, one-time lump sums, and return assumptions against your current baseline.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 5 cols: Presets & Parameters */}
          <div className="lg:col-span-5 space-y-6">
            {templates.length > 0 && (
              <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6">
                <h2 className="text-xs font-medium text-[#85858b] mb-3">
                  Scenario presets
                </h2>
                <div className="space-y-2">
                  {templates.map((tpl, idx) => {
                    const key =
                      tpl.template_id || tpl.title || tpl.name || `tpl-${idx}`;
                    const title =
                      tpl.title || tpl.name || `Scenario template ${idx + 1}`;
                    const isSelected = scenarioName === title;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => applyTemplate(tpl)}
                        className={`w-full p-3.5 rounded-xl text-left border transition-colors duration-150 flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? "bg-[#232325] border-[#4cc38a]/40 text-[#ededed]"
                            : "bg-[#141415] border-[rgba(237,237,237,0.08)] text-[#a1a1a6] hover:border-[rgba(237,237,237,0.16)]"
                        }`}
                      >
                        <div className="pr-3">
                          <span className="text-xs font-medium text-[#ededed] block">
                            {title}
                          </span>
                          <span className="text-[11px] text-[#85858b] mt-0.5 block">
                            {tpl.description}
                          </span>
                        </div>
                        <Zap
                          className={`w-4 h-4 flex-shrink-0 ${
                            isSelected ? "text-[#4cc38a]" : "text-[#85858b]"
                          }`}
                          strokeWidth={1.5}
                        />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            <form
              onSubmit={handleSimulate}
              className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-5"
            >
              <h2 className="text-base font-medium text-[#ededed]">
                Simulation parameters
              </h2>

              <div>
                <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                  Scenario title
                </label>
                <input
                  type="text"
                  required
                  value={scenarioName}
                  onChange={(e) => setScenarioName(e.target.value)}
                  className="w-full h-10 px-3.5 ledger-input text-xs"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[#a1a1a6]">Monthly SIP change</span>
                  <span className="font-mono text-[#ededed] tabular-nums">
                    {sipDelta >= 0
                      ? `+₹${sipDelta.toLocaleString("en-IN")}`
                      : `-₹${Math.abs(sipDelta).toLocaleString("en-IN")}`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-15000"
                  max="50000"
                  step="1000"
                  value={sipDelta}
                  onChange={(e) => setSipDelta(Number(e.target.value))}
                  className="w-full accent-[#34b87a] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                  One-time lump sum addition (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="10000"
                  value={lumpSum}
                  onChange={(e) => setLumpSum(Number(e.target.value))}
                  className="w-full h-10 px-3.5 ledger-input text-xs tabular-nums"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[#a1a1a6]">Compounding duration</span>
                  <span className="font-mono text-[#ededed] tabular-nums">
                    {horizonYears} yrs
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={horizonYears}
                  onChange={(e) => setHorizonYears(Number(e.target.value))}
                  className="w-full accent-[#34b87a] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[#a1a1a6]">Assumed annual return</span>
                  <span className="font-mono text-[#ededed] tabular-nums">
                    {returnRate}% p.a.
                  </span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="18"
                  step="0.5"
                  value={returnRate}
                  onChange={(e) => setReturnRate(Number(e.target.value))}
                  className="w-full accent-[#34b87a] cursor-pointer"
                />
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-[#e5484d]/10 border border-[#e5484d]/25 text-[#e5484d] text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-10 btn-primary text-sm cursor-pointer disabled:opacity-60"
              >
                {isLoading ? "Running simulation..." : "Run scenario simulation"}
              </button>
            </form>
          </div>

          {/* Right 7 cols: Results */}
          <div className="lg:col-span-7 space-y-6">
            {!result && !isLoading && (
              <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-12 text-center">
                <SlidersHorizontal
                  className="w-6 h-6 text-[#85858b] mx-auto mb-3"
                  strokeWidth={1.5}
                />
                <h2 className="text-base font-medium text-[#ededed]">
                  Ready to simulate
                </h2>
                <p className="text-xs text-[#85858b] max-w-md mx-auto mt-1 leading-relaxed">
                  Choose a preset or adjust parameters on the left to compare baseline and scenario trajectories.
                </p>
              </div>
            )}

            {isLoading && (
              <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-12 text-center">
                <div className="w-6 h-6 border-2 border-[rgba(237,237,237,0.16)] border-t-[#4cc38a] rounded-full animate-spin mx-auto mb-3" />
                <h2 className="text-sm font-medium text-[#ededed]">
                  Calculating compounding deltas
                </h2>
                <p className="text-xs text-[#85858b] mt-1">
                  Generating baseline and scenario curves
                </p>
              </div>
            )}

            {result && (
              <div className="space-y-6">
                {/* KPI Comparison */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6">
                    <span className="text-xs text-[#85858b] block">
                      Baseline projection
                    </span>
                    <div className="text-2xl font-medium text-[#ededed] tabular-nums mt-2">
                      ₹{Math.round(Number(result.baseline_projection.final_future_value)).toLocaleString("en-IN")}
                    </div>
                    <p className="text-xs text-[#85858b] mt-2 tabular-nums">
                      Total invested: ₹{Math.round(Number(result.baseline_projection.total_invested)).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#19191b] border border-[#4cc38a]/30 p-6">
                    <span className="text-xs text-[#4cc38a] block">
                      Scenario outcome
                    </span>
                    <div className="text-2xl font-medium text-[#ededed] tabular-nums mt-2">
                      ₹{Math.round(Number(result.scenario_projection.final_future_value)).toLocaleString("en-IN")}
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-[#4cc38a] font-mono tabular-nums">
                      <TrendingUp className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>
                        {Number(result.difference.future_value_delta) >= 0 ? "+" : "-"}₹
                        {Math.abs(Math.round(Number(result.difference.future_value_delta))).toLocaleString("en-IN")} delta
                      </span>
                    </div>
                  </div>
                </div>

                {/* Compounding Trajectory Chart (if annual_breakdown present) */}
                {chartData && (
                  <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <h3 className="font-medium text-[#ededed]">
                        Year-by-year compounding curve
                      </h3>
                      <div className="flex items-center gap-4 font-mono text-[11px]">
                        <span className="flex items-center gap-1.5 text-[#85858b]">
                          <span className="w-2.5 h-[2px] bg-[#85858b] inline-block" />
                          Baseline
                        </span>
                        <span className="flex items-center gap-1.5 text-[#4cc38a]">
                          <span className="w-2.5 h-[2px] bg-[#4cc38a] inline-block" />
                          Scenario
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.06)] p-4">
                      <svg
                        viewBox="0 0 500 172"
                        className="w-full h-44 overflow-visible"
                        role="img"
                        aria-label="Baseline vs scenario compounding chart"
                      >
                        {[24, 65, 106, 148].map((y) => (
                          <line
                            key={y}
                            x1="16"
                            y1={y}
                            x2="484"
                            y2={y}
                            stroke="rgba(237, 237, 237, 0.06)"
                            strokeWidth="1"
                          />
                        ))}
                        <polyline
                          fill="none"
                          stroke="#85858b"
                          strokeWidth="1.75"
                          strokeDasharray="4 4"
                          points={chartData.basePoints}
                        />
                        <polyline
                          fill="none"
                          stroke="#4cc38a"
                          strokeWidth="2.25"
                          points={chartData.scenPoints}
                        />
                        {chartData.years.map((yr, idx) => {
                          if (
                            chartData.years.length > 10 &&
                            idx % 2 !== 0 &&
                            idx !== chartData.years.length - 1
                          ) {
                            return null;
                          }
                          const x =
                            16 + (idx / (chartData.years.length - 1)) * 468;
                          return (
                            <text
                              key={yr}
                              x={x}
                              y="168"
                              textAnchor="middle"
                              fill="#85858b"
                              fontSize="10"
                              fontFamily="var(--font-mono), monospace"
                            >
                              Y{yr}
                            </text>
                          );
                        })}
                      </svg>
                    </div>
                  </section>
                )}

                {/* AI Explanation */}
                <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[rgba(237,237,237,0.08)]">
                    <span className="flex items-center gap-2 text-base font-medium text-[#ededed]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                      <span>Scenario breakdown &amp; trade-offs</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#85858b]">
                      SIMULATED
                    </span>
                  </div>

                  <p className="text-sm text-[#ededed] leading-relaxed whitespace-pre-wrap">
                    {result.ai_explanation.summary_narrative}
                  </p>

                  {result.ai_explanation.key_takeaways?.length > 0 && (
                    <div className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-2">
                      <span className="text-xs font-medium text-[#4cc38a] block">
                        Key takeaways
                      </span>
                      <ul className="space-y-1.5 text-xs text-[#a1a1a6] list-disc list-inside">
                        {result.ai_explanation.key_takeaways.map((point, idx) => (
                          <li key={idx}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result.ai_explanation.risk_considerations?.length > 0 && (
                    <div className="p-4 rounded-xl bg-[#d99b26]/10 border border-[#d99b26]/25 space-y-2">
                      <span className="text-xs font-medium text-[#d99b26] flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4" strokeWidth={1.5} />
                        <span>Risks &amp; liquidity constraints</span>
                      </span>
                      <ul className="space-y-1 text-xs text-[#ededed] list-disc list-inside">
                        {result.ai_explanation.risk_considerations.map(
                          (risk, idx) => (
                            <li key={idx}>{risk}</li>
                          )
                        )}
                      </ul>
                    </div>
                  )}

                  <div className="p-3.5 rounded-lg bg-[#141415] text-xs text-[#85858b] border border-[rgba(237,237,237,0.08)] leading-relaxed">
                    {result.disclaimer}
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
