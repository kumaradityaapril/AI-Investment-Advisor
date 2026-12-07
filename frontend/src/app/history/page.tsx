"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";
import {
  History,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  AlertCircle,
  ArrowLeftRight,
} from "lucide-react";

interface HistoryItem {
  id: number;
  created_at: string;
  question: string;
  response: {
    summary_narrative?: string;
    recommendation?: string;
  };
  financial_context?: {
    metrics?: {
      total_savings_and_investments?: number;
      monthly_surplus?: number;
      savings_rate?: number;
    };
    risk_assessment?: {
      risk_category?: string;
      risk_score?: number;
    };
  };
}

interface DiffResponse {
  baseline_id?: number;
  baseline_analysis_id?: number;
  current_id?: number;
  current_analysis_id?: number;
  metric_deltas: Array<{
    metric_name: string;
    metric_key: string;
    baseline_value: string;
    current_value: string;
    delta_value: string;
    percentage_change?: string;
    trend: "improved" | "declined" | "neutral" | "unchanged";
  }>;
  risk_shift: {
    baseline_category?: string;
    current_category?: string;
    baseline_score?: number;
    current_score?: number;
    score_delta?: number;
    category_changed?: boolean;
  };
  ai_explanation: {
    summary_narrative: string;
    key_improvements: string[];
    areas_of_concern?: string[];
    key_concerns?: string[];
    obsolete_advice?: string[];
    stale_recommendations?: string[];
  };
}

export default function HistoryPage() {
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [baselineId, setBaselineId] = useState<number | null>(null);
  const [comparisonId, setComparisonId] = useState<number | null>(null);

  const [isDiffing, setIsDiffing] = useState(false);
  const [diffResult, setDiffResult] = useState<DiffResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHistory() {
      setIsLoading(true);
      try {
        const data = await apiRequest<{ items: HistoryItem[]; total: number }>(
          "/advisor/history?limit=20"
        );
        if (data && data.items) {
          setHistoryItems(data.items);
          if (data.items.length >= 2) {
            setBaselineId(data.items[data.items.length - 1].id);
            setComparisonId(data.items[0].id);
          } else if (data.items.length === 1) {
            setBaselineId(data.items[0].id);
          }
        }
      } catch {
        // ignore
      } finally {
        setIsLoading(false);
      }
    }

    fetchHistory();
  }, []);

  const handleComputeDiff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!baselineId || !comparisonId) return;
    if (baselineId === comparisonId) {
      setError("Choose two different snapshots to compare.");
      return;
    }

    setIsDiffing(true);
    setError(null);

    try {
      const data = await apiRequest<DiffResponse>("/advisor/history/diff", {
        method: "POST",
        body: JSON.stringify({
          baseline_analysis_id: baselineId,
          current_analysis_id: comparisonId,
          comparison_analysis_id: comparisonId,
        }),
      });
      setDiffResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to compute analysis diff.");
    } finally {
      setIsDiffing(false);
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
              <span>Memory diff</span>
              <span className="font-mono text-[11px] text-[#85858b]">SNAPSHOTS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-[-0.02em]">
              Analysis history &amp; snapshot diff
            </h1>
            <p className="text-sm text-[#a1a1a6] max-w-2xl mt-1">
              Review past advisor consultations and compute exact deltas between two point-in-time financial snapshots.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="btn-primary h-9 px-4 text-xs inline-flex items-center gap-2 self-start md:self-auto"
          >
            <span>New consultation</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 5 cols: Timeline & Diff Form */}
          <div className="lg:col-span-5 space-y-6">
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[rgba(237,237,237,0.08)] mb-4">
                <h2 className="text-base font-medium text-[#ededed]">
                  Consultation timeline
                </h2>
                <span className="font-mono text-xs text-[#a1a1a6] tabular-nums">
                  {historyItems.length} snapshots
                </span>
              </div>

              {isLoading ? (
                <div className="py-10 text-center text-xs text-[#85858b]">
                  Loading history...
                </div>
              ) : historyItems.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-[#141415] border border-dashed border-[rgba(237,237,237,0.12)]">
                  <History className="w-5 h-5 text-[#85858b] mx-auto mb-2" strokeWidth={1.5} />
                  <p className="text-sm font-medium text-[#ededed]">
                    No consultation snapshots yet
                  </p>
                  <p className="text-xs text-[#85858b] mt-1">
                    Run an advisor analysis on the overview page to record your first snapshot.
                  </p>
                  <Link
                    href="/dashboard"
                    className="btn-primary h-9 px-4 text-xs inline-flex items-center mt-4"
                  >
                    Open overview
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {historyItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono text-[#4cc38a]">
                          Snapshot #{item.id}
                        </span>
                        <span className="font-mono text-[11px] text-[#85858b] tabular-nums">
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-xs font-medium text-[#ededed] line-clamp-2">
                        &ldquo;{item.question}&rdquo;
                      </h3>
                      <div className="pt-2 border-t border-[rgba(237,237,237,0.06)] flex items-center justify-between text-xs text-[#85858b] tabular-nums">
                        <span>
                          Surplus:{" "}
                          <span className="text-[#ededed] font-mono">
                            ₹{Math.round(Number(item.financial_context?.metrics?.monthly_surplus || 0)).toLocaleString("en-IN")}
                          </span>
                        </span>
                        <span className="capitalize">
                          Risk:{" "}
                          <span className="text-[#a1a1a6]">
                            {item.financial_context?.risk_assessment?.risk_category ||
                              "Moderate"}
                          </span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {historyItems.length >= 2 && (
              <form
                onSubmit={handleComputeDiff}
                className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-4"
              >
                <h3 className="text-sm font-medium text-[#ededed] flex items-center gap-2">
                  <ArrowLeftRight className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                  <span>Compare two snapshots</span>
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#a1a1a6] mb-1.5">
                      Baseline (earlier)
                    </label>
                    <select
                      value={baselineId || ""}
                      onChange={(e) => setBaselineId(Number(e.target.value))}
                      className="w-full h-9 px-2.5 ledger-input text-xs"
                    >
                      {historyItems.map((item) => (
                        <option key={item.id} value={item.id}>
                          #{item.id} ({new Date(item.created_at).toLocaleDateString()})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#a1a1a6] mb-1.5">
                      Current (later)
                    </label>
                    <select
                      value={comparisonId || ""}
                      onChange={(e) => setComparisonId(Number(e.target.value))}
                      className="w-full h-9 px-2.5 ledger-input text-xs"
                    >
                      {historyItems.map((item) => (
                        <option key={item.id} value={item.id}>
                          #{item.id} ({new Date(item.created_at).toLocaleDateString()})
                        </option>
                      ))}
                    </select>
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
                  disabled={isDiffing}
                  className="w-full h-10 btn-primary text-xs cursor-pointer disabled:opacity-60"
                >
                  {isDiffing ? "Computing deltas..." : "Compute snapshot diff"}
                </button>
              </form>
            )}
          </div>

          {/* Right 7 cols: Diff Results */}
          <div className="lg:col-span-7">
            {!diffResult && !isDiffing && (
              <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-12 text-center">
                <ArrowLeftRight
                  className="w-6 h-6 text-[#85858b] mx-auto mb-3"
                  strokeWidth={1.5}
                />
                <h2 className="text-base font-medium text-[#ededed]">
                  Select snapshots to compare
                </h2>
                <p className="text-xs text-[#85858b] max-w-md mx-auto mt-1 leading-relaxed">
                  Compare an earlier baseline snapshot against a newer consultation to inspect metric deltas and superseded advice.
                </p>
              </div>
            )}

            {isDiffing && (
              <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-12 text-center space-y-3">
                <div className="w-6 h-6 border-2 border-[rgba(237,237,237,0.16)] border-t-[#4cc38a] rounded-full animate-spin mx-auto" />
                <h2 className="text-sm font-medium text-[#ededed]">
                  Diffing point-in-time contexts
                </h2>
                <p className="text-xs text-[#85858b]">
                  Comparing numerical matrices and detecting outdated recommendations
                </p>
              </div>
            )}

            {diffResult && (
              <div className="space-y-6">
                {/* Metric Deltas */}
                <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[rgba(237,237,237,0.08)]">
                    <h2 className="text-base font-medium text-[#ededed]">
                      Metric deltas
                    </h2>
                    <span className="font-mono text-xs text-[#4cc38a] tabular-nums">
                      #{diffResult.baseline_analysis_id || diffResult.baseline_id}{" "}
                      &rarr; #
                      {diffResult.current_analysis_id || diffResult.current_id}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {diffResult.metric_deltas.map((m, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] flex items-center justify-between gap-4 text-xs"
                      >
                        <div className="space-y-1">
                          <span className="font-medium text-[#ededed] block">
                            {m.metric_name}
                          </span>
                          <span className="text-[#85858b] font-mono tabular-nums block">
                            ₹{Math.round(Number(m.baseline_value || 0)).toLocaleString("en-IN")}{" "}
                            &rarr; ₹{Math.round(Number(m.current_value || 0)).toLocaleString("en-IN")}
                          </span>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1.5 font-mono px-2.5 py-1 rounded-md border tabular-nums ${
                            m.trend === "improved"
                              ? "bg-[#4cc38a]/10 text-[#4cc38a] border-[#4cc38a]/25"
                              : m.trend === "declined"
                              ? "bg-[#e5484d]/10 text-[#e5484d] border-[#e5484d]/25"
                              : "bg-[#232325] text-[#a1a1a6] border-[rgba(237,237,237,0.08)]"
                          }`}
                        >
                          {m.trend === "improved" && (
                            <TrendingUp className="w-3.5 h-3.5" strokeWidth={1.5} />
                          )}
                          {m.trend === "declined" && (
                            <TrendingDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                          )}
                          <span>Δ {m.delta_value}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* AI Narrative Diff */}
                <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[rgba(237,237,237,0.08)]">
                    <span className="flex items-center gap-2 text-base font-medium text-[#ededed]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                      <span>Advice evolution</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#85858b]">
                      DIFF-SUMMARY
                    </span>
                  </div>

                  <p className="text-sm text-[#ededed] leading-relaxed whitespace-pre-wrap">
                    {diffResult.ai_explanation.summary_narrative}
                  </p>

                  {((diffResult.ai_explanation.stale_recommendations?.length || 0) >
                    0 ||
                    (diffResult.ai_explanation.obsolete_advice?.length || 0) >
                      0) && (
                    <div className="p-4 rounded-xl bg-[#e5484d]/10 border border-[#e5484d]/25 space-y-2">
                      <span className="text-xs font-medium text-[#e5484d] block">
                        Superseded advice
                      </span>
                      <ul className="space-y-1 text-xs text-[#ededed] list-disc list-inside">
                        {(
                          diffResult.ai_explanation.stale_recommendations ||
                          diffResult.ai_explanation.obsolete_advice ||
                          []
                        ).map((obs, idx) => (
                          <li key={idx}>{obs}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              </div>
            )}
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
