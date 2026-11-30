"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";
import {
  Sliders,
  TrendingUp,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Zap,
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
      } catch (err) {
        // ignore
      }
    }
    fetchTemplates();
  }, []);

  const applyTemplate = (tpl: ScenarioTemplate) => {
    const title = tpl.title || tpl.name || "Custom Scenario";
    setScenarioName(title);
    const sip = tpl.parameters?.delta_monthly_investment ?? tpl.monthly_investment_delta;
    if (sip !== undefined) setSipDelta(Number(sip));
    const lump = tpl.parameters?.one_time_lump_sum ?? tpl.lump_sum_investment;
    if (lump !== undefined) setLumpSum(Number(lump));
    const returnVal = tpl.parameters?.assumed_annual_return_percent ?? tpl.expected_annual_return_percent;
    if (returnVal !== undefined) setReturnRate(Number(returnVal));
    if (tpl.time_horizon_years !== undefined) setHorizonYears(Number(tpl.time_horizon_years));
  };

  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const data = await apiRequest<ScenarioSimulationResult>("/scenarios/simulate", {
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
      });
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Simulation failed. Please verify your profile baseline.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen bg-[#090a0f] text-[#f8fafc]">
        <Navbar />

        <main className="flex-1 pt-28 pb-20 px-4 sm:px-8 lg:px-12 2xl:px-16 max-w-[1600px] mx-auto w-full">
          {/* HEADER */}
          <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 border-b border-white/10 gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold text-xs tracking-wider uppercase mb-2">
                <Sliders className="w-4 h-4 text-emerald-400" />
                <span>Deterministic Scenario Simulator</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-display tracking-tight">
                Financial &quot;What-If&quot; Simulator
              </h1>
              <p className="text-sm sm:text-base text-zinc-400 max-w-2xl mt-1">
                Test hypothetical financial decisions before committing capital. Calculate how increasing your monthly SIP by ₹5,000 or deploying a bonus affects your wealth compounding over 10+ years.
              </p>
            </div>
          </div>

          {/* SPREAD OUT 12-COLUMN WORKSPACE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
            {/* CONTROLS (5 COLS) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Quick Template Picker */}
              {templates.length > 0 && (
                <div className="rounded-3xl p-6 bg-zinc-900/60 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)]">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">
                    Quick Scenario Presets
                  </h3>
                  <div className="space-y-2">
                    {templates.map((tpl, idx) => {
                      const key = tpl.template_id || tpl.title || tpl.name || `tpl-${idx}`;
                      const title = tpl.title || tpl.name || `Scenario Template ${idx + 1}`;
                      const isSelected = scenarioName === title;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => applyTemplate(tpl)}
                          className={`w-full p-3 rounded-2xl text-left text-xs font-semibold border transition-all flex items-center justify-between cursor-pointer ${
                            isSelected
                              ? "bg-emerald-950/80 border-emerald-500/50 text-white shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                              : "bg-zinc-950/70 border-white/10 text-zinc-300 hover:bg-zinc-900/80"
                          }`}
                        >
                          <div className="pr-2">
                            <span className="text-white">{title}</span>
                            <span className="block text-[11px] font-normal text-zinc-400 mt-0.5">
                              {tpl.description}
                            </span>
                          </div>
                          <Zap className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Simulation Form */}
              <form onSubmit={handleSimulate} className="rounded-3xl p-6 sm:p-8 bg-zinc-900/60 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)] space-y-5">
                <h3 className="text-base font-bold text-white font-display">
                  Hypothetical Parameters
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Scenario Title
                  </label>
                  <input
                    type="text"
                    required
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 text-xs font-medium text-white bg-zinc-950/90 placeholder-zinc-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1">
                    <span>Monthly SIP Change (Δ ₹)</span>
                    <strong className="text-emerald-400">
                      {sipDelta >= 0 ? `+₹${sipDelta.toLocaleString("en-IN")}` : `-₹${Math.abs(sipDelta).toLocaleString("en-IN")}`}
                    </strong>
                  </div>
                  <input
                    type="range"
                    min="-15000"
                    max="50000"
                    step="1000"
                    value={sipDelta}
                    onChange={(e) => setSipDelta(Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    One-time Lump Sum Addition (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10000"
                    value={lumpSum}
                    onChange={(e) => setLumpSum(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 text-xs font-medium text-white bg-zinc-950/90 placeholder-zinc-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1">
                    <span>Compounding Duration</span>
                    <strong className="text-emerald-400">{horizonYears} Years</strong>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    value={horizonYears}
                    onChange={(e) => setHorizonYears(Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1">
                    <span>Assumed Annual Return Rate</span>
                    <strong className="text-emerald-400">{returnRate}% p.a.</strong>
                  </div>
                  <input
                    type="range"
                    min="4"
                    max="18"
                    step="0.5"
                    value={returnRate}
                    onChange={(e) => setReturnRate(Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </div>

                {error && (
                  <div className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-zinc-950 font-bold text-xs shadow-[0_0_20px_rgba(16,185,129,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  {isLoading ? "Running Simulation Engine..." : "Run Scenario Simulation"}
                </button>
              </form>
            </div>

            {/* RESULTS (7 COLS) */}
            <div className="lg:col-span-7 space-y-6">
              {!result && !isLoading && (
                <div className="rounded-3xl p-12 bg-zinc-900/60 backdrop-blur-xl border border-white/10 text-center shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)]">
                  <Sliders className="w-12 h-12 text-emerald-400 mx-auto mb-4 opacity-80" />
                  <h3 className="text-lg font-bold text-white font-display">
                    Ready to Simulate
                  </h3>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto mt-1 leading-relaxed">
                    Choose a preset or adjust the parameters on the left to project baseline vs. hypothetical wealth outcomes over time.
                  </p>
                </div>
              )}

              {isLoading && (
                <div className="rounded-3xl p-12 bg-zinc-900/60 backdrop-blur-xl border border-white/10 text-center shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)]">
                  <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-400 rounded-full animate-spin mx-auto mb-4"></div>
                  <h4 className="text-sm font-bold text-white">Calculating Compounding Deltas...</h4>
                  <p className="text-xs text-zinc-400 mt-1">Generating mathematical baseline and scenario curves</p>
                </div>
              )}

              {result && (
                <div className="space-y-6">
                  {/* Top Comparison KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-3xl p-6 bg-zinc-900/60 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)]">
                      <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider block">
                        Baseline Projection
                      </span>
                      <h4 className="text-2xl font-black text-white font-display mt-2">
                        ₹{Number(result.baseline_projection.final_future_value).toLocaleString("en-IN")}
                      </h4>
                      <p className="text-xs text-zinc-400 mt-1">
                        Invested: ₹{Number(result.baseline_projection.total_invested).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="rounded-3xl p-6 bg-zinc-900/60 backdrop-blur-xl border border-emerald-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)] relative overflow-hidden">
                      <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider block">
                        Hypothetical Outcome
                      </span>
                      <h4 className="text-2xl font-black text-white font-display mt-2">
                        ₹{Number(result.scenario_projection.final_future_value).toLocaleString("en-IN")}
                      </h4>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-300 font-bold">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                        <span>
                          +₹{Number(result.difference.future_value_delta).toLocaleString("en-IN")} difference
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* AI Explanation Card */}
                  <div className="rounded-3xl p-6 sm:p-8 bg-zinc-900/60 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)] space-y-4">
                    <div className="flex items-center gap-2 pb-4 border-b border-white/10">
                      <Sparkles className="w-5 h-5 text-emerald-400" />
                      <h4 className="text-base font-bold text-white font-display">
                        AI Scenario Breakdown &amp; Trade-Offs
                      </h4>
                    </div>

                    <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap">
                      {result.ai_explanation.summary_narrative}
                    </p>

                    {result.ai_explanation.key_takeaways?.length > 0 && (
                      <div className="p-4 rounded-2xl bg-zinc-950/80 backdrop-blur-md border border-emerald-500/30 space-y-2">
                        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                          Key Advantages
                        </span>
                        <ul className="space-y-1 text-xs text-zinc-300 list-disc list-inside">
                          {result.ai_explanation.key_takeaways.map((point, idx) => (
                            <li key={idx}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {result.ai_explanation.risk_considerations?.length > 0 && (
                      <div className="p-4 rounded-2xl bg-zinc-950/80 backdrop-blur-md border border-amber-500/40 space-y-2">
                        <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Risks &amp; Liquidity Constraints
                        </span>
                        <ul className="space-y-1 text-xs text-amber-200 list-disc list-inside">
                          {result.ai_explanation.risk_considerations.map((risk, idx) => (
                            <li key={idx}>{risk}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="p-4 rounded-2xl bg-zinc-950/80 text-[11px] text-zinc-400 border border-white/10 leading-relaxed">
                      {result.disclaimer}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </ProtectedRoute>
  );
}
