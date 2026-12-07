"use client";

import { useState, useEffect } from "react";
import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";
import {
  Target,
  AlertCircle,
  Plus,
  Trash2,
  CheckCircle2,
} from "lucide-react";

interface ProfileData {
  age?: number | null;
  monthly_income?: string | number | null;
  monthly_expenses?: string | number | null;
  savings?: string | number | null;
  existing_investments?: string | number | null;
  monthly_investment_capacity?: string | number | null;
}

interface GoalItem {
  id: number;
  title: string;
  goal_type: string;
  target_amount: string | number;
  time_horizon_months: number;
  planned_monthly_investment?: string | number | null;
}

interface RiskAssessmentData {
  id?: number;
  risk_score: number;
  risk_category: "conservative" | "moderate" | "aggressive";
  assessed_at: string;
  answers?: {
    investment_experience: number;
    time_horizon: number;
    loss_reaction: number;
    growth_preference: number;
    financial_stability: number;
  };
}

interface FinancialContextSnapshot {
  profile?: ProfileData | null;
  goals?: GoalItem[];
  risk_assessment?: RiskAssessmentData | null;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData>({
    age: 28,
    monthly_income: 100000,
    monthly_expenses: 60000,
    savings: 300000,
    existing_investments: 1400000,
    monthly_investment_capacity: 40000,
  });

  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [riskAssessment, setRiskAssessment] = useState<RiskAssessmentData | null>(null);

  const [riskAnswers, setRiskAnswers] = useState({
    investment_experience: 2,
    time_horizon: 3,
    loss_reaction: 2,
    growth_preference: 3,
    financial_stability: 3,
  });

  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalType, setNewGoalType] = useState("Retirement");
  const [newGoalTarget, setNewGoalTarget] = useState("");
  const [newGoalHorizonMonths, setNewGoalHorizonMonths] = useState("60");
  const [newGoalMonthlySip, setNewGoalMonthlySip] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [isSubmittingRisk, setIsSubmittingRisk] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadProfileContext() {
      try {
        const ctx = await apiRequest<FinancialContextSnapshot>(
          "/financial-analysis/me"
        );
        if (cancelled) return;

        if (ctx.profile) {
          setProfile({
            age: ctx.profile.age ?? 28,
            monthly_income: ctx.profile.monthly_income ?? 0,
            monthly_expenses: ctx.profile.monthly_expenses ?? 0,
            savings: ctx.profile.savings ?? 0,
            existing_investments: ctx.profile.existing_investments ?? 0,
            monthly_investment_capacity:
              ctx.profile.monthly_investment_capacity ?? 0,
          });
        }

        if (Array.isArray(ctx.goals)) {
          setGoals(ctx.goals);
        }

        if (ctx.risk_assessment) {
          setRiskAssessment(ctx.risk_assessment);
          if (ctx.risk_assessment.answers) {
            setRiskAnswers(ctx.risk_assessment.answers);
          }
        }
      } catch {
        // Ignore initial load failure; user can still submit baseline
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadProfileContext();
    return () => {
      cancelled = true;
    };
  }, []);

  const incomeNum = Number(profile.monthly_income) || 0;
  const expenseNum = Number(profile.monthly_expenses) || 0;
  const savingsNum = Number(profile.savings) || 0;
  const surplus = Math.max(0, incomeNum - expenseNum);
  const savingsRate = incomeNum > 0 ? ((surplus / incomeNum) * 100).toFixed(1) : "0.0";
  const emergencyCoverage = expenseNum > 0 ? (savingsNum / expenseNum).toFixed(1) : "0.0";

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setStatusMessage(null);

    try {
      const updated = await apiRequest<ProfileData>("/profile/me", {
        method: "PUT",
        body: JSON.stringify({
          age: Number(profile.age) || null,
          monthly_income: Number(profile.monthly_income) || 0,
          monthly_expenses: Number(profile.monthly_expenses) || 0,
          savings: Number(profile.savings) || 0,
          existing_investments: Number(profile.existing_investments) || 0,
          monthly_investment_capacity:
            Number(profile.monthly_investment_capacity) || surplus,
        }),
      });
      setProfile(updated);
      setStatusMessage({
        type: "success",
        text: "Financial baseline saved to database.",
      });
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update profile.",
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle || !newGoalTarget) return;

    setIsAddingGoal(true);
    setStatusMessage(null);

    try {
      const created = await apiRequest<GoalItem>("/goals", {
        method: "POST",
        body: JSON.stringify({
          title: newGoalTitle,
          goal_type: newGoalType,
          target_amount: parseFloat(newGoalTarget),
          time_horizon_months: parseInt(newGoalHorizonMonths) || 60,
          planned_monthly_investment: newGoalMonthlySip
            ? parseFloat(newGoalMonthlySip)
            : null,
        }),
      });

      setGoals((prev) => [...prev, created]);
      setNewGoalTitle("");
      setNewGoalTarget("");
      setNewGoalMonthlySip("");
      setStatusMessage({
        type: "success",
        text: `Goal "${created.title}" registered.`,
      });
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to create goal.",
      });
    } finally {
      setIsAddingGoal(false);
    }
  };

  const handleDeleteGoal = async (goalId: number) => {
    try {
      await apiRequest(`/goals/${goalId}`, { method: "DELETE" });
      setGoals((prev) => prev.filter((g) => g.id !== goalId));
      setStatusMessage({ type: "success", text: "Goal removed." });
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Could not delete goal.",
      });
    }
  };

  const handleSubmitRisk = async () => {
    setIsSubmittingRisk(true);
    setStatusMessage(null);

    try {
      const res = await apiRequest<RiskAssessmentData>("/risk-assessments", {
        method: "POST",
        body: JSON.stringify(riskAnswers),
      });
      setRiskAssessment(res);
      setStatusMessage({
        type: "success",
        text: `Risk assessment updated: ${res.risk_category} (${res.risk_score}/20).`,
      });
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to evaluate risk.",
      });
    } finally {
      setIsSubmittingRisk(false);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between pb-6 border-b border-[rgba(237,237,237,0.08)] gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs text-[#a1a1a6] mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
              <span>Financial baseline</span>
              <span className="font-mono text-[11px] text-[#85858b]">PROFILE-DB</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-[-0.02em]">
              Profile &amp; risk calibration
            </h1>
            <p className="text-sm text-[#a1a1a6] max-w-2xl mt-1">
              Set monthly income, expenses, liquid savings, goals, and your 5-question SEBI risk profile.
            </p>
          </div>

          {statusMessage && (
            <div
              className={`px-4 py-2.5 rounded-lg flex items-center gap-2.5 text-xs ${
                statusMessage.type === "success"
                  ? "bg-[#4cc38a]/10 text-[#4cc38a] border border-[#4cc38a]/25"
                  : "bg-[#e5484d]/10 text-[#e5484d] border border-[#e5484d]/25"
              }`}
            >
              {statusMessage.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
              ) : (
                <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Cash Flow & Goals */}
          <div className="lg:col-span-7 space-y-6">
            {/* Cash Flow Form */}
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[rgba(237,237,237,0.08)] mb-5">
                <div>
                  <h2 className="text-base font-medium text-[#ededed]">
                    Cash flow &amp; balance sheet
                  </h2>
                  <p className="text-xs text-[#85858b] mt-0.5">
                    Monthly inflows, living costs, and accumulated capital
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#85858b]">
                  {isLoading ? "LOADING" : "SYNCED"}
                </span>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                      Monthly income (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={profile.monthly_income ?? ""}
                      onChange={(e) =>
                        setProfile({ ...profile, monthly_income: e.target.value })
                      }
                      className="w-full h-10 px-3.5 ledger-input text-sm tabular-nums"
                      placeholder="100000"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                      Monthly expenses (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={profile.monthly_expenses ?? ""}
                      onChange={(e) =>
                        setProfile({ ...profile, monthly_expenses: e.target.value })
                      }
                      className="w-full h-10 px-3.5 ledger-input text-sm tabular-nums"
                      placeholder="60000"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                      Emergency savings (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={profile.savings ?? ""}
                      onChange={(e) =>
                        setProfile({ ...profile, savings: e.target.value })
                      }
                      className="w-full h-10 px-3.5 ledger-input text-sm tabular-nums"
                      placeholder="300000"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                      Existing investments (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={profile.existing_investments ?? ""}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          existing_investments: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3.5 ledger-input text-sm tabular-nums"
                      placeholder="1400000"
                    />
                  </div>
                </div>

                {/* Live Derived Preview */}
                <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)]">
                  <div>
                    <span className="text-xs text-[#85858b] block">Monthly surplus</span>
                    <p className="text-lg font-medium text-[#ededed] tabular-nums mt-1">
                      ₹{surplus.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="border-l border-[rgba(237,237,237,0.08)] pl-4">
                    <span className="text-xs text-[#85858b] block">Savings rate</span>
                    <p className="text-lg font-medium text-[#4cc38a] tabular-nums mt-1">
                      {savingsRate}%
                    </p>
                  </div>
                  <div className="border-l border-[rgba(237,237,237,0.08)] pl-4">
                    <span className="text-xs text-[#85858b] block">Emergency buffer</span>
                    <p className="text-lg font-medium text-[#ededed] tabular-nums mt-1">
                      {emergencyCoverage} mos
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="btn-primary h-10 px-5 text-sm cursor-pointer disabled:opacity-60"
                >
                  {isSavingProfile ? "Saving..." : "Save financial baseline"}
                </button>
              </form>
            </section>

            {/* Goals Management */}
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[rgba(237,237,237,0.08)] mb-5">
                <div>
                  <h2 className="text-base font-medium text-[#ededed]">
                    Financial goals ledger
                  </h2>
                  <p className="text-xs text-[#85858b] mt-0.5">
                    Targets used for deterministic shortfall calculations
                  </p>
                </div>
                <span className="font-mono text-xs text-[#a1a1a6] tabular-nums">
                  {goals.length} registered
                </span>
              </div>

              <div className="space-y-3 mb-6">
                {goals.length === 0 ? (
                  <div className="p-8 text-center rounded-xl bg-[#141415] border border-dashed border-[rgba(237,237,237,0.12)]">
                    <Target className="w-5 h-5 text-[#85858b] mx-auto mb-2" strokeWidth={1.5} />
                    <p className="text-sm font-medium text-[#ededed]">
                      No financial goals added
                    </p>
                    <p className="text-xs text-[#85858b] mt-1">
                      Add a target below to include it in shortfall checks.
                    </p>
                  </div>
                ) : (
                  goals.map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)]"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-medium text-[#ededed]">
                            {g.title}
                          </h3>
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#19191b] text-[#a1a1a6] border border-[rgba(237,237,237,0.08)]">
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
                          {g.planned_monthly_investment && (
                            <span>
                              SIP:{" "}
                              <span className="text-[#ededed] font-mono">
                                ₹{Math.round(Number(g.planned_monthly_investment)).toLocaleString("en-IN")}/mo
                              </span>
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteGoal(g.id)}
                        className="p-2 text-[#85858b] hover:text-[#e5484d] hover:bg-[#232325] rounded-lg transition-colors cursor-pointer"
                        title="Delete goal"
                        aria-label={`Delete ${g.title}`}
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Add Goal Form */}
              <form
                onSubmit={handleCreateGoal}
                className="p-5 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-4"
              >
                <div className="flex items-center gap-2 text-xs font-medium text-[#ededed]">
                  <Plus className="w-4 h-4 text-[#4cc38a]" strokeWidth={1.5} />
                  <span>Add goal target</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#a1a1a6] mb-1.5">
                      Goal title
                    </label>
                    <input
                      type="text"
                      required
                      value={newGoalTitle}
                      onChange={(e) => setNewGoalTitle(e.target.value)}
                      placeholder="Family home down payment"
                      className="w-full h-9 px-3 ledger-input text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#a1a1a6] mb-1.5">
                      Goal category
                    </label>
                    <select
                      value={newGoalType}
                      onChange={(e) => setNewGoalType(e.target.value)}
                      className="w-full h-9 px-3 ledger-input text-xs"
                    >
                      <option value="Retirement">Retirement</option>
                      <option value="Real Estate">Real Estate</option>
                      <option value="Education">Education</option>
                      <option value="Wealth Accumulation">Wealth Accumulation</option>
                      <option value="Emergency Fund">Emergency Fund</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#a1a1a6] mb-1.5">
                      Target amount (₹)
                    </label>
                    <input
                      type="number"
                      required
                      min="1000"
                      value={newGoalTarget}
                      onChange={(e) => setNewGoalTarget(e.target.value)}
                      placeholder="5000000"
                      className="w-full h-9 px-3 ledger-input text-xs tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#a1a1a6] mb-1.5">
                      Horizon (months)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={newGoalHorizonMonths}
                      onChange={(e) => setNewGoalHorizonMonths(e.target.value)}
                      placeholder="60"
                      className="w-full h-9 px-3 ledger-input text-xs tabular-nums"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isAddingGoal}
                  className="btn-accent h-9 px-4 text-xs cursor-pointer disabled:opacity-60"
                >
                  {isAddingGoal ? "Adding goal..." : "Add goal target"}
                </button>
              </form>
            </section>
          </div>

          {/* Right 5 cols: Risk Calibration */}
          <div className="lg:col-span-5">
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[rgba(237,237,237,0.08)] mb-5">
                <div>
                  <h2 className="text-base font-medium text-[#ededed]">
                    Risk calibration
                  </h2>
                  <p className="text-xs text-[#85858b] mt-0.5">
                    SEBI-standard risk tolerance questionnaire
                  </p>
                </div>
                {riskAssessment && (
                  <span className="font-mono text-xs text-[#4cc38a] capitalize">
                    {riskAssessment.risk_category}
                  </span>
                )}
              </div>

              {riskAssessment && (
                <div className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] mb-6 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#85858b] block">
                      Current risk score
                    </span>
                    <div className="text-2xl font-medium text-[#ededed] tabular-nums mt-0.5">
                      {riskAssessment.risk_score} / 20
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-[#4cc38a]/10 border border-[#4cc38a]/25 font-mono text-xs text-[#4cc38a] capitalize">
                    {riskAssessment.risk_category}
                  </span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                    1. Investment experience
                  </label>
                  <select
                    value={riskAnswers.investment_experience}
                    onChange={(e) =>
                      setRiskAnswers({
                        ...riskAnswers,
                        investment_experience: parseInt(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 ledger-input text-xs"
                  >
                    <option value={0}>Novice (FDs &amp; savings only) [0 pts]</option>
                    <option value={1}>Beginner (Mutual funds under 2 yrs) [1 pt]</option>
                    <option value={2}>Intermediate (Stocks &amp; MFs 2-5 yrs) [2 pts]</option>
                    <option value={3}>Advanced (Active portfolio over 5 yrs) [3 pts]</option>
                    <option value={4}>Expert (Derivatives, PE, real estate) [4 pts]</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                    2. Primary horizon
                  </label>
                  <select
                    value={riskAnswers.time_horizon}
                    onChange={(e) =>
                      setRiskAnswers({
                        ...riskAnswers,
                        time_horizon: parseInt(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 ledger-input text-xs"
                  >
                    <option value={0}>Less than 1 year (high liquidity) [0 pts]</option>
                    <option value={1}>1 to 3 years [1 pt]</option>
                    <option value={2}>3 to 5 years [2 pts]</option>
                    <option value={3}>5 to 10 years [3 pts]</option>
                    <option value={4}>More than 10 years [4 pts]</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                    3. Reaction to 20% portfolio drawdown
                  </label>
                  <select
                    value={riskAnswers.loss_reaction}
                    onChange={(e) =>
                      setRiskAnswers({
                        ...riskAnswers,
                        loss_reaction: parseInt(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 ledger-input text-xs"
                  >
                    <option value={0}>Liquidate everything immediately [0 pts]</option>
                    <option value={1}>Move part to fixed deposits [1 pt]</option>
                    <option value={2}>Hold and wait for recovery [2 pts]</option>
                    <option value={3}>Invest moderately more at lower levels [3 pts]</option>
                    <option value={4}>Deploy spare liquidity aggressively [4 pts]</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                    4. Growth preference
                  </label>
                  <select
                    value={riskAnswers.growth_preference}
                    onChange={(e) =>
                      setRiskAnswers({
                        ...riskAnswers,
                        growth_preference: parseInt(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 ledger-input text-xs"
                  >
                    <option value={0}>Preserve capital strictly (~5-6%) [0 pts]</option>
                    <option value={1}>Modest growth with low drawdowns [1 pt]</option>
                    <option value={2}>Balanced return (inflation + 4%) [2 pts]</option>
                    <option value={3}>High growth with moderate volatility [3 pts]</option>
                    <option value={4}>Maximum long-term compounding [4 pts]</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                    5. Income stability
                  </label>
                  <select
                    value={riskAnswers.financial_stability}
                    onChange={(e) =>
                      setRiskAnswers({
                        ...riskAnswers,
                        financial_stability: parseInt(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 ledger-input text-xs"
                  >
                    <option value={0}>Variable or commission-dependent [0 pts]</option>
                    <option value={1}>Freelance or contract income [1 pt]</option>
                    <option value={2}>Private sector salaried [2 pts]</option>
                    <option value={3}>Established corporate or practice [3 pts]</option>
                    <option value={4}>Tenured or multiple passive streams [4 pts]</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleSubmitRisk}
                  disabled={isSubmittingRisk}
                  className="w-full h-10 btn-accent text-sm cursor-pointer disabled:opacity-60 mt-2"
                >
                  {isSubmittingRisk ? "Evaluating..." : "Calibrate & save risk tier"}
                </button>
              </div>
            </section>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
