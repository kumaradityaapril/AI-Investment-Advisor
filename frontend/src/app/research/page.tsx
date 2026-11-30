"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";
import {
  Sparkles,
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  ShieldCheck,
  Send,
  Clock,
  Layers,
  ArrowRight,
} from "lucide-react";

interface ResearchStep {
  step_number: number;
  tool_name: string;
  description: string;
  output_summary?: string;
}

interface EvidenceItem {
  source_type: string;
  source_title: string;
  reference_id: string;
  content_snippet: string;
  confidence_score?: number | null;
}

interface ResearchReport {
  query: string;
  executive_summary: string;
  key_findings: string[];
  synthesis: string;
  supporting_evidence?: EvidenceItem[];
  sources?: string[];
  risk_factors: string[];
  execution_steps?: ResearchStep[];
  regulatory_disclaimer: string;
}

export default function ResearchPage() {
  const [query, setQuery] = useState(
    "What are the tax implications and lock-in differences between PPF and Sovereign Gold Bonds?"
  );
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<ResearchReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRunResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const data = await apiRequest<ResearchReport>("/research", {
        method: "POST",
        body: JSON.stringify({ question: query, query }),
      });
      setReport(data);
    } catch (err: any) {
      setError(err.message || "Autonomous research agent encountered an error.");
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
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Autonomous LangGraph Research Agent</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-display tracking-tight">
                AI Deep Research Dossier
              </h1>
              <p className="text-sm sm:text-base text-zinc-400 max-w-2xl mt-1">
                Dispatch an autonomous multi-step research agent. It plans sub-tasks, queries your indexed pgvector documents, runs deterministic calculations, and synthesizes institutional-grade research dossiers.
              </p>
            </div>
          </div>

          {/* SPREAD OUT 12-COLUMN WORKSPACE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
            {/* CONTROLS (5 COLS) */}
            <div className="lg:col-span-5 space-y-6">
              <form onSubmit={handleRunResearch} className="rounded-3xl p-6 sm:p-8 bg-zinc-900/60 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)] space-y-5">
                <h3 className="text-base font-bold text-white font-display">
                  Research Mission Prompt
                </h3>
                <p className="text-xs text-zinc-400">
                  Ask complex financial questions requiring multi-source analysis
                </p>

                <div>
                  <textarea
                    rows={4}
                    required
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Enter research topic..."
                    className="w-full p-4 rounded-2xl border border-white/15 text-xs sm:text-sm font-medium outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 leading-relaxed bg-zinc-950/90 text-white placeholder-zinc-500 transition-all"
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
                  disabled={isLoading || !query.trim()}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-zinc-950 font-bold text-xs shadow-[0_0_20px_rgba(16,185,129,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-zinc-950/40 border-t-zinc-950 rounded-full animate-spin"></span>
                      Executing LangGraph Workflow...
                    </span>
                  ) : (
                    <>
                      Execute Autonomous Research <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Sample Mission Presets */}
              <div className="rounded-3xl p-6 bg-zinc-900/60 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)] space-y-3">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Recommended Missions
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setQuery(
                      "What are the LTCG tax rules on equity mutual funds after the 2024 Budget and how does it compare to debt funds?"
                    )
                  }
                  className="w-full text-left p-3.5 rounded-2xl bg-zinc-950/70 hover:bg-zinc-900 border border-white/10 text-xs font-semibold text-zinc-200 hover:border-emerald-500/30 transition-all block cursor-pointer"
                >
                  2024 Budget LTCG Tax Changes on Mutual Funds
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setQuery(
                      "Compare emergency fund requirements for salaried individuals vs freelancers with fluctuating incomes."
                    )
                  }
                  className="w-full text-left p-3.5 rounded-2xl bg-zinc-950/70 hover:bg-zinc-900 border border-white/10 text-xs font-semibold text-zinc-200 hover:border-emerald-500/30 transition-all block cursor-pointer"
                >
                  Emergency Fund Calibration: Salaried vs Freelance
                </button>
              </div>
            </div>

            {/* RESULTS (7 COLS) */}
            <div className="lg:col-span-7 space-y-6">
              {!report && !isLoading && (
                <div className="rounded-3xl p-12 bg-zinc-900/60 backdrop-blur-xl border border-white/10 text-center shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)]">
                  <Sparkles className="w-12 h-12 text-emerald-400 mx-auto mb-4 opacity-80" />
                  <h3 className="text-lg font-bold text-white font-display">
                    Dispatch Research Agent
                  </h3>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto mt-1 leading-relaxed">
                    Provide a query on the left to see autonomous tool execution steps, verified citations, and an executive research report.
                  </p>
                </div>
              )}

              {isLoading && (
                <div className="rounded-3xl p-12 bg-zinc-900/60 backdrop-blur-xl border border-white/10 text-center shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)] space-y-4">
                  <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-400 rounded-full animate-spin mx-auto"></div>
                  <h4 className="text-sm font-bold text-white">Agent Running Autonomous Loops...</h4>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto">
                    Retrieving document chunks from pgvector, validating statutory facts, and synthesizing findings.
                  </p>
                </div>
              )}

              {report && (
                <div className="space-y-6">
                  {/* Executive Summary Card */}
                  <div className="rounded-3xl p-6 sm:p-8 bg-zinc-900/60 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)] space-y-5">
                    <div className="flex items-center justify-between pb-4 border-b border-white/10">
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-emerald-400" /> Research Dossier
                      </span>
                      <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-500/30 px-2.5 py-0.5 rounded-md">
                        Evidence Grounded
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                        Executive Summary
                      </h4>
                      <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap">
                        {report.executive_summary}
                      </p>
                    </div>

                    {report.key_findings?.length > 0 && (
                      <div className="p-5 rounded-2xl bg-zinc-950/80 backdrop-blur-md border border-emerald-500/30 space-y-2.5 shadow-inner">
                        <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                          Key Findings
                        </h4>
                        <ul className="space-y-1.5 text-xs text-zinc-300 list-disc list-inside">
                          {report.key_findings.map((f, i) => (
                            <li key={i}>{f}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {report.synthesis && report.synthesis !== report.executive_summary && (
                      <div>
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                          Detailed Synthesis
                        </h4>
                        <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap">
                          {report.synthesis}
                        </p>
                      </div>
                    )}

                    {report.supporting_evidence && report.supporting_evidence.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Verified Supporting Evidence ({report.supporting_evidence.length})
                          </h4>
                        </div>
                        <div className="space-y-2.5">
                          {report.supporting_evidence.map((ev, idx) => (
                            <div
                              key={idx}
                              className="p-4 rounded-2xl bg-zinc-950/70 border border-white/10 space-y-1.5 hover:border-emerald-500/30 transition-all"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-white">
                                  {ev.source_title}
                                </span>
                                <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
                                  {ev.source_type === "financial_document"
                                    ? "Your Document"
                                    : ev.source_type === "financial_calculation"
                                    ? "Calculation"
                                    : "Verified Reference"}{" "}
                                  • {ev.reference_id}
                                </span>
                              </div>
                              <p className="text-xs text-zinc-400 leading-relaxed">
                                {ev.content_snippet}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {report.sources && report.sources.length > 0 && (
                      <div className="p-4 rounded-2xl bg-zinc-950/80 border border-emerald-500/30 space-y-2">
                        <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                          Cited Sources
                        </h4>
                        <ul className="space-y-1 text-xs text-zinc-300 list-disc list-inside">
                          {report.sources.map((src, i) => (
                            <li key={i}>{src}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {report.risk_factors?.length > 0 && (
                      <div className="p-4 rounded-2xl bg-zinc-950/80 border border-amber-500/40 space-y-2">
                        <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                          Risk Factors &amp; Regulatory Caveats
                        </h4>
                        <ul className="space-y-1 text-xs text-amber-200 list-disc list-inside">
                          {report.risk_factors.map((rf, i) => (
                            <li key={i}>{rf}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {report.regulatory_disclaimer && (
                      <div className="p-4 rounded-2xl bg-zinc-950/80 text-[11px] text-zinc-400 border border-white/10 leading-relaxed">
                        {report.regulatory_disclaimer}
                      </div>
                    )}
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
