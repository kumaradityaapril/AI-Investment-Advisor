"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";
import {
  TrendingUp,
  Sliders,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Check,
} from "lucide-react";

interface ComparisonResult {
  comparison_table: Array<{
    name: string;
    category: string;
    expected_annual_return_percent: number;
    risk_level: string;
    liquidity: string;
    lock_in_period_months: number;
    tax_implications: string;
    capital_protection: string;
    advantages: string[];
    disadvantages: string[];
    projected_future_value?: number;
    projected_total_investment?: number;
    projected_total_earnings?: number;
  }>;
  ai_explanation: {
    summary: string;
    key_differences: string[];
    suitability_analysis: Array<{
      option_name: string;
      suitable_for: string;
      unsuitable_for: string;
      key_tradeoff: string;
    }>;
    risk_tradeoffs: string[];
  };
  disclaimer: string;
}

const PRESET_OPTIONS = [
  {
    name: "Bank Fixed Deposit (FD)",
    category: "fixed_income",
    expected_annual_return_percent: 7.0,
    risk_level: "low",
    liquidity: "moderate",
    lock_in_period_months: 12,
    recommended_horizon_months: 36,
    tax_implications: "Interest taxed at investor's marginal slab rate",
    capital_protection: "DICGC insured up to ₹5,00,000 per bank",
    advantages: ["Guaranteed returns", "Capital safety", "High predictability"],
    disadvantages: ["Low real returns post-tax and inflation", "TDS deduction"],
  },
  {
    name: "Nifty 50 Index Fund",
    category: "equity_mutual_fund",
    expected_annual_return_percent: 12.0,
    risk_level: "high",
    liquidity: "high",
    lock_in_period_months: 0,
    recommended_horizon_months: 60,
    tax_implications: "12.5% LTCG on profits exceeding ₹1.25L/yr; 20% STCG",
    capital_protection: "No capital guarantee; subject to equity market volatility",
    advantages: ["High long-term inflation-beating compounding", "Low expense ratio", "T+2 liquidity"],
    disadvantages: ["Short-term market drawdowns", "Requires emotional discipline"],
  },
  {
    name: "Public Provident Fund (PPF)",
    category: "ppf",
    expected_annual_return_percent: 7.1,
    risk_level: "low",
    liquidity: "locked",
    lock_in_period_months: 180,
    recommended_horizon_months: 180,
    tax_implications: "EEE status (Exempt on investment, interest, and maturity)",
    capital_protection: "Sovereign Government of India backed",
    advantages: ["Triple tax exemption", "Zero credit risk", "Disciplined savings"],
    disadvantages: ["15-year lock-in period", "₹1.5 Lakh annual cap"],
  },
  {
    name: "Sovereign Gold Bonds (SGB)",
    category: "gold",
    expected_annual_return_percent: 9.5,
    risk_level: "moderate",
    liquidity: "moderate",
    lock_in_period_months: 96,
    recommended_horizon_months: 96,
    tax_implications: "Capital gains completely tax-free if held to maturity",
    capital_protection: "RBI guaranteed redemption linked to market gold prices",
    advantages: ["2.5% annual coupon interest", "Tax-free redemption", "No storage risk"],
    disadvantages: ["8-year maturity duration", "Gold market price cycles"],
  },
];

export default function ComparePage() {
  const [selectedPresetNames, setSelectedPresetNames] = useState<string[]>([
    "Bank Fixed Deposit (FD)",
    "Nifty 50 Index Fund",
    "Public Provident Fund (PPF)",
  ]);
  const [invType, setInvType] = useState<"monthly_sip" | "lump_sum">("monthly_sip");
  const [amount, setAmount] = useState<number>(10000);
  const [horizonYears, setHorizonYears] = useState<number>(5);
  const [question, setQuestion] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggleOption = (name: string) => {
    if (selectedPresetNames.includes(name)) {
      if (selectedPresetNames.length <= 2) {
        setError("At least 2 options are required for comparison.");
        return;
      }
      setSelectedPresetNames(selectedPresetNames.filter((n) => n !== name));
    } else {
      if (selectedPresetNames.length >= 5) {
        setError("You can compare a maximum of 5 options at once.");
        return;
      }
      setSelectedPresetNames([...selectedPresetNames, name]);
    }
    setError(null);
  };

  const handleRunComparison = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const chosenOptions = PRESET_OPTIONS.filter((opt) =>
      selectedPresetNames.includes(opt.name)
    );

    try {
      const data = await apiRequest<ComparisonResult>("/investment-comparison/compare", {
        method: "POST",
        body: JSON.stringify({
          options: chosenOptions,
          investment_amount: amount,
          investment_type: invType,
          time_horizon_months: horizonYears * 12,
          investor_question: question || null,
        }),
      });
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to run investment comparison.");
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
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>Deterministic Future Value Projections</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-display tracking-tight">
                Multi-Asset Investment Comparator
              </h1>
              <p className="text-sm sm:text-base text-zinc-400 max-w-2xl mt-1">
                Compare Fixed Income, Mutual Funds, PPF, and Gold side-by-side. The advisor uses exact compound interest formulas and unbiased AI suitability trade-offs without declaring false winners.
              </p>
            </div>
          </div>

          {/* SPREAD OUT 12-COLUMN WORKSPACE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
            {/* CONTROLS (5 COLS) */}
            <div className="lg:col-span-5 space-y-6">
              <form onSubmit={handleRunComparison} className="rounded-3xl p-6 sm:p-8 bg-zinc-900/60 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)] space-y-6">
                <div>
                  <h3 className="text-base font-bold text-white font-display mb-1">
                    1. Select Assets to Compare (2 to 5)
                  </h3>
                  <p className="text-xs text-zinc-400 mb-3">
                    Click to toggle options into your comparison matrix
                  </p>
                  <div className="space-y-2">
                    {PRESET_OPTIONS.map((opt) => {
                      const isSelected = selectedPresetNames.includes(opt.name);
                      return (
                        <div
                          key={opt.name}
                          onClick={() => toggleOption(opt.name)}
                          className={`p-3.5 rounded-2xl border text-xs font-semibold cursor-pointer transition-all flex items-center justify-between ${
                            isSelected
                              ? "bg-emerald-950/80 border-emerald-500/50 text-white shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                              : "bg-zinc-950/70 border-white/10 text-zinc-300 hover:bg-zinc-900/80"
                          }`}
                        >
                          <div>
                            <span className="text-white">{opt.name}</span>
                            <span className="block text-[11px] font-normal text-zinc-400 mt-0.5">
                              Exp. Return: <strong className="text-emerald-400">{opt.expected_annual_return_percent}% p.a.</strong> • Risk: <span className="capitalize">{opt.risk_level}</span>
                            </span>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center text-xs ${
                              isSelected ? "bg-emerald-500 text-zinc-950 font-bold" : "border border-zinc-700"
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Investment Type & Amount */}
                <div className="pt-4 border-t border-white/10 space-y-4">
                  <h3 className="text-base font-bold text-white font-display mb-1">
                    2. Projection Parameters
                  </h3>

                  <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-950/80 border border-white/10 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setInvType("monthly_sip")}
                      className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                        invType === "monthly_sip" ? "bg-emerald-500 text-zinc-950 font-bold shadow-[0_0_15px_rgba(16,185,129,0.3)]" : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Monthly SIP
                    </button>
                    <button
                      type="button"
                      onClick={() => setInvType("lump_sum")}
                      className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                        invType === "lump_sum" ? "bg-emerald-500 text-zinc-950 font-bold shadow-[0_0_15px_rgba(16,185,129,0.3)]" : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Lump Sum
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">
                      {invType === "monthly_sip" ? "Monthly Contribution (₹)" : "Initial Capital (₹)"}
                    </label>
                    <input
                      type="number"
                      min="500"
                      value={amount}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      className="w-full px-4 py-2.5 rounded-xl border border-white/15 text-sm font-semibold text-white bg-zinc-950/90 placeholder-zinc-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1">
                      <span>Time Horizon</span>
                      <strong className="text-emerald-400">{horizonYears} Years ({horizonYears * 12} mos)</strong>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="25"
                      value={horizonYears}
                      onChange={(e) => setHorizonYears(Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">
                      Specific Question (Optional)
                    </label>
                    <input
                      type="text"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="e.g. Which option has better tax treatment for a 30% slab?"
                      className="w-full px-4 py-2.5 rounded-xl border border-white/15 text-xs text-white bg-zinc-950/90 placeholder-zinc-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
                    />
                  </div>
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
                  {isLoading ? "Running Mathematical Projections..." : "Run Side-by-Side Comparison"}
                </button>
              </form>
            </div>

            {/* RESULTS (7 COLS) */}
            <div className="lg:col-span-7 space-y-6">
              {!result && !isLoading && (
                <div className="rounded-3xl p-12 bg-zinc-900/60 backdrop-blur-xl border border-white/10 text-center shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)]">
                  <Sliders className="w-12 h-12 text-emerald-400 mx-auto mb-4 opacity-80" />
                  <h3 className="text-lg font-bold text-white font-display">
                    Configure and Run Comparison
                  </h3>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto mt-1 leading-relaxed">
                    Select your asset options and parameters on the left to see deterministic future values and AI-generated risk trade-offs.
                  </p>
                </div>
              )}

              {isLoading && (
                <div className="rounded-3xl p-12 bg-zinc-900/60 backdrop-blur-xl border border-white/10 text-center shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)]">
                  <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-400 rounded-full animate-spin mx-auto mb-4"></div>
                  <h4 className="text-sm font-bold text-white">Calculating Compounding Curves...</h4>
                  <p className="text-xs text-zinc-400 mt-1">Applying Python Decimal compound interest algorithms</p>
                </div>
              )}

              {result && (
                <div className="space-y-6">
                  {/* Future Value Projection Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {result.comparison_table.map((item) => (
                      <div
                        key={item.name}
                        className="rounded-3xl p-5 bg-zinc-900/60 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)] hover:border-emerald-500/40 transition-all flex flex-col justify-between"
                      >
                        <div>
                          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                            {item.category.replace("_", " ")}
                          </span>
                          <h4 className="text-sm font-bold text-white">{item.name}</h4>
                          <div className="mt-3">
                            <span className="text-xs text-zinc-400">Projected Future Value</span>
                            <p className="text-2xl font-black text-emerald-400 font-display">
                              ₹{Number(item.projected_future_value || 0).toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
                          <span>Return: <strong className="text-zinc-200">{item.expected_annual_return_percent}%</strong></span>
                          <span>Risk: <strong className="capitalize text-zinc-200">{item.risk_level}</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* AI Explanation & Trade-offs */}
                  <div className="rounded-3xl p-6 sm:p-8 bg-zinc-900/60 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)] space-y-4">
                    <div className="flex items-center gap-2 pb-4 border-b border-white/10">
                      <Sparkles className="w-5 h-5 text-emerald-400" />
                      <h4 className="text-base font-bold text-white font-display">
                        Objective Comparative Analysis
                      </h4>
                    </div>

                    <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap">
                      {result.ai_explanation.summary}
                    </p>

                    {result.ai_explanation.key_differences?.length > 0 && (
                      <div className="p-4 rounded-2xl bg-zinc-950/80 backdrop-blur-md border border-emerald-500/30 space-y-2">
                        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                          Key Structural Differences
                        </span>
                        <ul className="space-y-1.5 text-xs text-zinc-300 list-disc list-inside">
                          {result.ai_explanation.key_differences.map((diff, idx) => (
                            <li key={idx}>{diff}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Disclaimer */}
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
