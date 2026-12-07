"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";
import {
  SlidersHorizontal,
  AlertCircle,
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
    advantages: [
      "High long-term inflation-beating compounding",
      "Low expense ratio",
      "T+2 liquidity",
    ],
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

  const maxFutureValue = result
    ? Math.max(...result.comparison_table.map((i) => Number(i.projected_future_value || 0)), 1)
    : 1;

  return (
    <ProtectedRoute>
      <AppShell>
        {/* Header */}
        <header className="pb-6 border-b border-[rgba(237,237,237,0.08)] mb-8">
          <div className="inline-flex items-center gap-2 text-xs text-[#a1a1a6] mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
            <span>Compounding matrix</span>
            <span className="font-mono text-[11px] text-[#85858b]">DECIMAL-FV</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-[-0.02em]">
            Multi-asset investment comparator
          </h1>
          <p className="text-sm text-[#a1a1a6] max-w-2xl mt-1">
            Compare Fixed Deposit, Nifty 50 Index Fund, PPF, and Sovereign Gold Bonds with deterministic future values and suitability trade-offs.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 5 cols: Controls */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleRunComparison}
              className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-6"
            >
              <div>
                <h2 className="text-base font-medium text-[#ededed]">
                  1. Select assets (2 to 5)
                </h2>
                <p className="text-xs text-[#85858b] mt-0.5 mb-3">
                  Toggle instruments to include in the comparison matrix
                </p>

                <div className="space-y-2">
                  {PRESET_OPTIONS.map((opt) => {
                    const isSelected = selectedPresetNames.includes(opt.name);
                    return (
                      <button
                        type="button"
                        key={opt.name}
                        onClick={() => toggleOption(opt.name)}
                        className={`w-full p-3.5 rounded-xl border text-left transition-colors duration-150 flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? "bg-[#232325] border-[#4cc38a]/40 text-[#ededed]"
                            : "bg-[#141415] border-[rgba(237,237,237,0.08)] text-[#a1a1a6] hover:border-[rgba(237,237,237,0.16)]"
                        }`}
                      >
                        <div>
                          <span className="text-xs font-medium text-[#ededed] block">
                            {opt.name}
                          </span>
                          <span className="text-[11px] text-[#85858b] tabular-nums mt-0.5 block">
                            Expected {opt.expected_annual_return_percent}% p.a. ·{" "}
                            <span className="capitalize">{opt.risk_level} risk</span>
                          </span>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 ${
                            isSelected
                              ? "bg-[#34b87a] text-[#081810]"
                              : "border border-[rgba(237,237,237,0.16)]"
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" strokeWidth={2} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Parameters */}
              <div className="pt-5 border-t border-[rgba(237,237,237,0.08)] space-y-4">
                <h2 className="text-base font-medium text-[#ededed]">
                  2. Projection parameters
                </h2>

                <div className="grid grid-cols-2 gap-1 p-1 bg-[#141415] border border-[rgba(237,237,237,0.08)] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setInvType("monthly_sip")}
                    className={`h-8 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      invType === "monthly_sip"
                        ? "bg-[#232325] text-[#ededed]"
                        : "text-[#85858b] hover:text-[#ededed]"
                    }`}
                  >
                    Monthly SIP
                  </button>
                  <button
                    type="button"
                    onClick={() => setInvType("lump_sum")}
                    className={`h-8 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      invType === "lump_sum"
                        ? "bg-[#232325] text-[#ededed]"
                        : "text-[#85858b] hover:text-[#ededed]"
                    }`}
                  >
                    Lump sum
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                    {invType === "monthly_sip"
                      ? "Monthly contribution (₹)"
                      : "Initial capital (₹)"}
                  </label>
                  <input
                    type="number"
                    min="500"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full h-10 px-3.5 ledger-input text-sm tabular-nums"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#a1a1a6]">Time horizon</span>
                    <span className="font-mono text-[#ededed] tabular-nums">
                      {horizonYears} yrs ({horizonYears * 12} mos)
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="25"
                    value={horizonYears}
                    onChange={(e) => setHorizonYears(Number(e.target.value))}
                    className="w-full accent-[#34b87a] cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                    Specific question (optional)
                  </label>
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Tax efficiency for a 30% slab investor"
                    className="w-full h-10 px-3.5 ledger-input text-xs"
                  />
                </div>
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
                {isLoading ? "Calculating projections..." : "Run comparison"}
              </button>
            </form>
          </div>

          {/* Right 7 cols: Matrix & Analysis */}
          <div className="lg:col-span-7 space-y-6">
            {!result && !isLoading && (
              <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-12 text-center">
                <SlidersHorizontal
                  className="w-6 h-6 text-[#85858b] mx-auto mb-3"
                  strokeWidth={1.5}
                />
                <h2 className="text-base font-medium text-[#ededed]">
                  Configure and run comparison
                </h2>
                <p className="text-xs text-[#85858b] max-w-md mx-auto mt-1 leading-relaxed">
                  Select assets and parameters on the left to inspect deterministic future values and risk trade-offs.
                </p>
              </div>
            )}

            {isLoading && (
              <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-12 text-center">
                <div className="w-6 h-6 border-2 border-[rgba(237,237,237,0.16)] border-t-[#4cc38a] rounded-full animate-spin mx-auto mb-3" />
                <h2 className="text-sm font-medium text-[#ededed]">
                  Computing compounding curves
                </h2>
                <p className="text-xs text-[#85858b] mt-1">
                  Running Python Decimal projections across selected assets
                </p>
              </div>
            )}

            {result && (
              <div className="space-y-6">
                {/* Ranked Future Value Bar Visual */}
                <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[rgba(237,237,237,0.08)]">
                    <h2 className="text-base font-medium text-[#ededed]">
                      Projected future value comparison
                    </h2>
                    <span className="font-mono text-xs text-[#85858b] tabular-nums">
                      {horizonYears}Y horizon
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    {result.comparison_table.map((item) => {
                      const fv = Number(item.projected_future_value || 0);
                      const pct = Math.max(4, Math.round((fv / maxFutureValue) * 100));
                      const isHighest = fv === maxFutureValue;
                      return (
                        <div key={item.name} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#ededed] font-medium">
                              {item.name}
                            </span>
                            <span className="font-mono text-[#ededed] tabular-nums">
                              ₹{Math.round(fv).toLocaleString("en-IN")}
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-[#232325] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                isHighest ? "bg-[#4cc38a]" : "bg-[#85858b]"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-[#85858b] tabular-nums">
                            <span>
                              Return: {item.expected_annual_return_percent}% p.a. ·{" "}
                              <span className="capitalize">{item.risk_level} risk</span>
                            </span>
                            <span>
                              Lock-in:{" "}
                              {item.lock_in_period_months > 0
                                ? `${item.lock_in_period_months} mos`
                                : "None"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Structured Matrix Table */}
                <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#141415] border-b border-[rgba(237,237,237,0.08)] text-[#85858b]">
                        <tr>
                          <th className="py-3 px-4 font-medium">Asset</th>
                          <th className="py-3 px-4 font-medium text-right">Return</th>
                          <th className="py-3 px-4 font-medium">Liquidity</th>
                          <th className="py-3 px-4 font-medium">Tax treatment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgba(237,237,237,0.06)]">
                        {result.comparison_table.map((item) => (
                          <tr key={item.name} className="hover:bg-[#232325]/50">
                            <td className="py-3 px-4 font-medium text-[#ededed]">
                              {item.name}
                            </td>
                            <td className="py-3 px-4 font-mono text-right text-[#4cc38a] tabular-nums">
                              {item.expected_annual_return_percent}%
                            </td>
                            <td className="py-3 px-4 text-[#a1a1a6] capitalize">
                              {item.liquidity}
                            </td>
                            <td className="py-3 px-4 text-[#a1a1a6]">
                              {item.tax_implications}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* AI Explanation & Trade-offs */}
                <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[rgba(237,237,237,0.08)]">
                    <span className="flex items-center gap-2 text-base font-medium text-[#ededed]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                      <span>Comparative trade-off analysis</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#85858b]">UNBIASED</span>
                  </div>

                  <p className="text-sm text-[#ededed] leading-relaxed whitespace-pre-wrap">
                    {result.ai_explanation.summary}
                  </p>

                  {result.ai_explanation.key_differences?.length > 0 && (
                    <div className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-2">
                      <h3 className="text-xs font-medium text-[#ededed]">
                        Key structural differences
                      </h3>
                      <ul className="space-y-1.5 text-xs text-[#a1a1a6] list-disc list-inside">
                        {result.ai_explanation.key_differences.map((diff, idx) => (
                          <li key={idx}>{diff}</li>
                        ))}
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
