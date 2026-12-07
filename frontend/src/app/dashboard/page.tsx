"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import {
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Send,
  FileText,
  SlidersHorizontal,
  Target,
  TrendingUp,
  Search,
  History,
} from "lucide-react";

interface FinancialContextData {
  profile?: {
    monthly_income?: string | number;
    monthly_expenses?: string | number;
    savings?: string | number;
    existing_investments?: string | number;
    monthly_investment_capacity?: string | number;
  };
  goals?: Array<{
    id: number;
    title: string;
    goal_type: string;
    target_amount: string | number;
    time_horizon_months: number;
    planned_monthly_investment?: string | number;
  }>;
  risk_assessment?: {
    risk_score: number;
    risk_category: string;
    assessed_at: string;
  };
  metrics?: {
    total_savings_and_investments?: string | number;
    monthly_surplus?: string | number;
    savings_rate?: string | number;
    savings_rate_percent?: string | number;
    emergency_fund_coverage_months?: string | number;
    emergency_fund_target?: string | number;
    emergency_fund_shortfall?: string | number;
  };
  goal_analysis?: Array<{
    goal_id: number;
    goal_title: string;
    target_amount: string | number;
    monthly_contribution_shortfall?: string | number;
    is_on_track?: boolean;
    future_value_projection?: string | number;
  }>;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<FinancialContextData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(true);

  // Quick Advisor Consultation State
  const [promptQuery, setPromptQuery] = useState("");
  const [aiAnswer, setAiAnswer] = useState<any | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [advisorError, setAdvisorError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboard() {
      setIsLoading(true);
      try {
        const res = await apiRequest<FinancialContextData>("/financial-analysis/me");
        setData(res);
        setHasProfile(Boolean(res?.profile));
      } catch (err: any) {
        if (err.message && err.message.includes("404")) {
          setHasProfile(false);
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const handleAskAdvisor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptQuery.trim()) return;

    setIsGenerating(true);
    setAdvisorError(null);

    try {
      const res = await apiRequest("/advisor/analyze", {
        method: "POST",
        body: JSON.stringify({ question: promptQuery }),
      });
      setAiAnswer(res);
    } catch (err: any) {
      setAdvisorError(err.message || "Failed to generate AI advice.");
    } finally {
      setIsGenerating(false);
    }
  };

  const metrics = data?.metrics || {};
  const profile = data?.profile || {};
  const goals = data?.goals || [];
  const risk = data?.risk_assessment;
  const goalAnalysis = data?.goal_analysis || [];

  const rawSavings = Number(profile.savings || 0);
  const rawInvestments = Number(profile.existing_investments || 0);
  const computedTotalWealth = rawSavings + rawInvestments;

  const totalWealthValue = metrics.total_savings_and_investments
    ? Number(metrics.total_savings_and_investments)
    : computedTotalWealth;
  const totalWealth = `₹${Math.round(totalWealthValue).toLocaleString("en-IN")}`;

  const monthlySurplusValue = Number(metrics.monthly_surplus || 0);
  const monthlySurplus = `₹${Math.round(monthlySurplusValue).toLocaleString("en-IN")}`;

  const rawSavingsRate =
    metrics.savings_rate_percent !== undefined && metrics.savings_rate_percent !== null
      ? metrics.savings_rate_percent
      : metrics.savings_rate !== undefined && metrics.savings_rate !== null
      ? metrics.savings_rate
      : profile.monthly_income && Number(profile.monthly_income) > 0 && metrics.monthly_surplus
      ? (Number(metrics.monthly_surplus) / Number(profile.monthly_income)) * 100
      : 0;

  const savingsRate = `${Number(rawSavingsRate).toFixed(1)}%`;

  const monthlyExp = Number(profile.monthly_expenses || 0);
  const computedEmergencyMonths =
    monthlyExp > 0 && rawSavings > 0 ? rawSavings / monthlyExp : 0;

  const emergencyMonthsNum = metrics.emergency_fund_coverage_months
    ? Number(metrics.emergency_fund_coverage_months)
    : computedEmergencyMonths;
  const emergencyMonths = `${emergencyMonthsNum.toFixed(1)} mos`;

  const displayAccount =
    user?.name || (user?.email ? user.email.split("@")[0] : "Investor");
  const riskScore = risk?.risk_score ?? 12;

  return (
    <ProtectedRoute>
      <AppShell>
        {/* Page Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between pb-6 border-b border-[rgba(237,237,237,0.08)] gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs text-[#a1a1a6] mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
              <span>Portfolio ledger · {displayAccount}</span>
              <span className="font-mono text-[11px] text-[#85858b]">SEBI-GROUNDED</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-[-0.02em]">
              Wealth overview
            </h1>
            <p className="text-sm text-[#a1a1a6] mt-1">
              Deterministic cash-flow summary, active goal tracking, and grounded advisor consultation.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/profile"
              className="btn-secondary h-9 px-3.5 text-xs inline-flex items-center gap-2"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
              <span>Adjust baseline</span>
            </Link>
            <Link
              href="/documents"
              className="btn-primary h-9 px-3.5 text-xs inline-flex items-center gap-2"
            >
              <FileText className="w-4 h-4" strokeWidth={1.5} />
              <span>Ingest documents</span>
            </Link>
          </div>
        </header>

        {/* Empty profile notice */}
        {!isLoading && !hasProfile && (
          <div className="mb-8 p-6 rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.12)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs text-[#d99b26] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#d99b26]" />
                <span>BASELINE REQUIRED</span>
              </div>
              <h2 className="text-lg font-medium text-[#ededed]">
                Complete your financial profile
              </h2>
              <p className="text-sm text-[#a1a1a6] max-w-xl">
                Add your monthly income, living expenses, and goals to compute cash-flow metrics and shortfall checks.
              </p>
            </div>
            <Link
              href="/profile"
              className="btn-primary h-10 px-4 text-sm inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span>Set up profile</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        )}

        {/* 4-column KPI strip (numbers, label, comparison reference only) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-5">
            <span className="text-xs text-[#85858b] block">Total tracked wealth</span>
            <div className="text-[28px] leading-none font-medium text-[#ededed] tabular-nums tracking-tight mt-3">
              {totalWealth}
            </div>
            <p className="text-xs text-[#a1a1a6] mt-3 tabular-nums">
              Savings + existing investments
            </p>
          </div>

          <div className="rounded-xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-5">
            <span className="text-xs text-[#85858b] block">Monthly surplus</span>
            <div className="text-[28px] leading-none font-medium text-[#4cc38a] tabular-nums tracking-tight mt-3">
              {monthlySurplus}
            </div>
            <p className="text-xs text-[#a1a1a6] mt-3 tabular-nums">
              Income minus monthly expenses
            </p>
          </div>

          <div className="rounded-xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-5">
            <span className="text-xs text-[#85858b] block">Savings rate</span>
            <div className="text-[28px] leading-none font-medium text-[#ededed] tabular-nums tracking-tight mt-3">
              {savingsRate}
            </div>
            <p className="text-xs text-[#a1a1a6] mt-3 tabular-nums">
              Share of monthly income retained
            </p>
          </div>

          <div className="rounded-xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-5">
            <span className="text-xs text-[#85858b] block">Emergency buffer</span>
            <div className="text-[28px] leading-none font-medium text-[#ededed] tabular-nums tracking-tight mt-3">
              {emergencyMonths}
            </div>
            <p className="text-xs text-[#a1a1a6] mt-3 tabular-nums">
              {emergencyMonthsNum >= 6
                ? "Meets 6.0 mo reserve benchmark"
                : `${Math.max(0, 6 - emergencyMonthsNum).toFixed(1)} mos below 6.0 mo target`}
            </p>
          </div>
        </section>

        {/* Main 12-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols */}
          <div className="lg:col-span-8 space-y-6">
            {/* Financial Goals Ledger */}
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[rgba(237,237,237,0.08)] mb-5">
                <div>
                  <h2 className="text-base font-medium text-[#ededed]">
                    Active financial goals &amp; shortfall
                  </h2>
                  <p className="text-xs text-[#85858b] mt-0.5">
                    Evaluated against current monthly investment capacity
                  </p>
                </div>
                <Link
                  href="/profile"
                  className="text-xs font-medium text-[#a1a1a6] hover:text-[#ededed] inline-flex items-center gap-1 transition-colors"
                >
                  <span>Manage goals</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </Link>
              </div>

              {goals.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-[#141415] border border-dashed border-[rgba(237,237,237,0.12)]">
                  <Target className="w-5 h-5 text-[#85858b] mx-auto mb-2" strokeWidth={1.5} />
                  <p className="text-sm font-medium text-[#ededed]">No active goals registered</p>
                  <p className="text-xs text-[#85858b] mt-1">
                    Add a financial target to track monthly contribution shortfalls.
                  </p>
                  <Link
                    href="/profile"
                    className="btn-primary h-9 px-4 text-xs inline-flex items-center mt-4"
                  >
                    Add goal in profile
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {goals.map((g) => {
                    const analysis = goalAnalysis.find((a) => a.goal_id === g.id);
                    const shortfall = analysis?.monthly_contribution_shortfall
                      ? Number(analysis.monthly_contribution_shortfall)
                      : 0;

                    return (
                      <div
                        key={g.id}
                        className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5">
                            <h3 className="text-sm font-medium text-[#ededed]">{g.title}</h3>
                            <span className="font-mono text-[11px] text-[#85858b] px-2 py-0.5 rounded bg-[#19191b] border border-[rgba(237,237,237,0.08)]">
                              {g.goal_type}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-4 text-xs text-[#85858b] tabular-nums">
                            <span>
                              Target:{" "}
                              <span className="text-[#ededed] font-mono">
                                ₹{Math.round(Number(g.target_amount)).toLocaleString("en-IN")}
                              </span>
                            </span>
                            <span>
                              Horizon:{" "}
                              <span className="text-[#ededed] font-mono">
                                {g.time_horizon_months} mos
                              </span>
                            </span>
                          </div>
                        </div>

                        <div className="flex-shrink-0">
                          {shortfall > 0 ? (
                            <span className="inline-flex items-center gap-1.5 text-xs text-[#e5484d] bg-[#e5484d]/10 px-2.5 py-1 rounded-md border border-[#e5484d]/25 font-mono tabular-nums">
                              <AlertCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                              <span>₹{Math.round(shortfall).toLocaleString("en-IN")}/mo shortfall</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs text-[#4cc38a] bg-[#4cc38a]/10 px-2.5 py-1 rounded-md border border-[#4cc38a]/25">
                              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                              <span>On track</span>
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Advisor Consultation */}
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[rgba(237,237,237,0.08)] mb-5">
                <div>
                  <h2 className="text-base font-medium text-[#ededed]">
                    Consult investment advisor
                  </h2>
                  <p className="text-xs text-[#85858b] mt-0.5">
                    Responses are grounded in your verified balance sheet and indexed PDF statements
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#85858b]">RAG + DECIMAL</span>
              </div>

              <form onSubmit={handleAskAdvisor} className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promptQuery}
                    onChange={(e) => setPromptQuery(e.target.value)}
                    placeholder="Ask about shortfall, asset allocation, or indexed statements"
                    className="flex-1 h-10 px-3.5 ledger-input text-sm"
                  />
                  <button
                    type="submit"
                    disabled={isGenerating || !promptQuery.trim()}
                    aria-label="Submit advisor question"
                    className="h-10 px-4 btn-accent text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 flex-shrink-0"
                  >
                    {isGenerating ? (
                      <span className="w-4 h-4 border-2 border-[#081810]/40 border-t-[#081810] rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Analyze</span>
                        <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </>
                    )}
                  </button>
                </div>

                {advisorError && (
                  <div className="p-3.5 rounded-lg bg-[#e5484d]/10 border border-[#e5484d]/25 text-[#e5484d] text-xs">
                    {advisorError}
                  </div>
                )}

                {aiAnswer && (
                  <div className="mt-4 p-5 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-4">
                    <div className="flex items-center justify-between border-b border-[rgba(237,237,237,0.08)] pb-3">
                      <span className="flex items-center gap-2 text-xs font-medium text-[#ededed]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                        <span>Advisor assessment</span>
                      </span>
                      <span className="font-mono text-[11px] text-[#4cc38a]">
                        CLAIMS-VERIFIED
                      </span>
                    </div>

                    <p className="text-sm text-[#ededed] leading-relaxed whitespace-pre-wrap">
                      {aiAnswer.overall_assessment ||
                        aiAnswer.summary_narrative ||
                        aiAnswer.recommendation ||
                        JSON.stringify(aiAnswer, null, 2)}
                    </p>

                    {Array.isArray(aiAnswer.recommendations) &&
                      aiAnswer.recommendations.length > 0 && (
                        <div className="space-y-3 pt-2">
                          <h3 className="text-xs font-medium text-[#a1a1a6]">
                            Actionable recommendations
                          </h3>
                          {aiAnswer.recommendations.map(
                            (
                              rec: {
                                title: string;
                                explanation: string;
                                suggested_action: string;
                                priority: string;
                              },
                              idx: number
                            ) => (
                              <div
                                key={idx}
                                className="bg-[#19191b] p-4 rounded-lg border border-[rgba(237,237,237,0.08)] space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-medium text-[#ededed]">
                                    {rec.title}
                                  </span>
                                  <span
                                    className={`font-mono text-[11px] px-2 py-0.5 rounded border ${
                                      rec.priority === "high"
                                        ? "bg-[#e5484d]/10 text-[#e5484d] border-[#e5484d]/25"
                                        : rec.priority === "medium"
                                        ? "bg-[#d99b26]/10 text-[#d99b26] border-[#d99b26]/25"
                                        : "bg-[#232325] text-[#a1a1a6] border-[rgba(237,237,237,0.08)]"
                                    }`}
                                  >
                                    {rec.priority}
                                  </span>
                                </div>
                                <p className="text-xs text-[#a1a1a6] leading-relaxed">
                                  {rec.explanation}
                                </p>
                                <p className="text-xs text-[#4cc38a] pt-0.5">
                                  Action: {rec.suggested_action}
                                </p>
                              </div>
                            )
                          )}
                        </div>
                      )}

                    {Array.isArray(aiAnswer.limitations) &&
                      aiAnswer.limitations.length > 0 && (
                        <div className="pt-3 text-xs text-[#85858b] space-y-1 border-t border-[rgba(237,237,237,0.08)]">
                          <span className="font-medium block text-[#a1a1a6]">
                            Disclosures &amp; limitations
                          </span>
                          <ul className="list-disc pl-4 space-y-0.5">
                            {aiAnswer.limitations.map((lim: string, i: number) => (
                              <li key={i}>{lim}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                )}
              </form>
            </section>
          </div>

          {/* Right 4 cols */}
          <div className="lg:col-span-4 space-y-6">
            {/* Risk Profile Card */}
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#85858b]">SEBI risk calibration</span>
                <span className="font-mono text-xs text-[#4cc38a] tabular-nums">
                  {riskScore} / 20
                </span>
              </div>

              <div>
                <h2 className="text-xl font-medium text-[#ededed] capitalize">
                  {risk?.risk_category || "Moderate"}
                </h2>
                <p className="text-xs text-[#a1a1a6] mt-0.5">
                  Tolerance tier used to constrain suitability recommendations
                </p>
              </div>

              <div className="w-full bg-[#232325] h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#4cc38a] h-full rounded-full transition-[width] duration-200 ease-out"
                  style={{ width: `${(riskScore / 20) * 100}%` }}
                />
              </div>

              <Link
                href="/profile"
                className="btn-secondary w-full h-9 text-xs flex items-center justify-center gap-1.5"
              >
                <span>Recalibrate risk score</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </section>

            {/* Quick Workspace Shortcuts */}
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-3">
              <span className="text-xs text-[#85858b] block mb-1">
                Analysis modules
              </span>

              {[
                {
                  href: "/scenarios",
                  title: "Scenario simulator",
                  sub: "Model SIP step-ups and lump sums",
                  icon: SlidersHorizontal,
                },
                {
                  href: "/compare",
                  title: "Asset comparator",
                  sub: "FD vs PPF vs Nifty 50 Index",
                  icon: TrendingUp,
                },
                {
                  href: "/research",
                  title: "Research agent",
                  sub: "Multi-step cited synthesis",
                  icon: Search,
                },
                {
                  href: "/history",
                  title: "History & diff",
                  sub: "Compare point-in-time snapshots",
                  icon: History,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#141415] hover:bg-[#232325] border border-[rgba(237,237,237,0.08)] transition-colors duration-150 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className="w-4 h-4 text-[#85858b] group-hover:text-[#ededed] flex-shrink-0 transition-colors"
                        strokeWidth={1.5}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#ededed] truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#85858b] truncate">
                          {item.sub}
                        </div>
                      </div>
                    </div>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#85858b] group-hover:text-[#ededed] flex-shrink-0 transition-colors"
                      strokeWidth={1.5}
                    />
                  </Link>
                );
              })}
            </section>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
