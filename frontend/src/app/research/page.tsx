"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";
import {
  Search,
  AlertCircle,
  ShieldCheck,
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
      setError(
        err.message || "Autonomous research agent encountered an error."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        {/* Header */}
        <header className="pb-6 border-b border-[rgba(237,237,237,0.08)] mb-8">
          <div className="inline-flex items-center gap-2 text-xs text-[#a1a1a6] mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
            <span>LangGraph workflow</span>
            <span className="font-mono text-[11px] text-[#85858b]">CITED-DOSSIER</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-[-0.02em]">
            Research agent
          </h1>
          <p className="text-sm text-[#a1a1a6] max-w-2xl mt-1">
            Run multi-step financial research combining indexed pgvector documents, calculations, and statutory citations.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 5 cols: Prompt & Presets */}
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleRunResearch}
              className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-4"
            >
              <div>
                <h2 className="text-base font-medium text-[#ededed]">
                  Research prompt
                </h2>
                <p className="text-xs text-[#85858b] mt-0.5">
                  Ask multi-part questions across tax rules, instruments, and uploaded filings
                </p>
              </div>

              <textarea
                rows={4}
                required
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter research topic"
                className="w-full p-3.5 ledger-input text-sm leading-relaxed"
              />

              {error && (
                <div className="p-3 rounded-lg bg-[#e5484d]/10 border border-[#e5484d]/25 text-[#e5484d] text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="w-full h-10 btn-primary text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-[#141415]/40 border-t-[#141415] rounded-full animate-spin" />
                    <span>Running research workflow...</span>
                  </span>
                ) : (
                  <>
                    <span>Run research</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </>
                )}
              </button>
            </form>

            {/* Sample Prompts */}
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-2.5">
              <h3 className="text-xs font-medium text-[#85858b] mb-1">
                Sample research questions
              </h3>
              <button
                type="button"
                onClick={() =>
                  setQuery(
                    "What are the LTCG tax rules on equity mutual funds after the 2024 Budget and how does it compare to debt funds?"
                  )
                }
                className="w-full text-left p-3.5 rounded-xl bg-[#141415] hover:bg-[#232325] border border-[rgba(237,237,237,0.08)] text-xs text-[#ededed] transition-colors cursor-pointer"
              >
                2024 Budget LTCG tax rules on equity vs. debt mutual funds
              </button>
              <button
                type="button"
                onClick={() =>
                  setQuery(
                    "Compare emergency fund requirements for salaried individuals vs freelancers with fluctuating incomes."
                  )
                }
                className="w-full text-left p-3.5 rounded-xl bg-[#141415] hover:bg-[#232325] border border-[rgba(237,237,237,0.08)] text-xs text-[#ededed] transition-colors cursor-pointer"
              >
                Emergency fund sizing: salaried vs. freelance income
              </button>
            </section>
          </div>

          {/* Right 7 cols: Dossier Output */}
          <div className="lg:col-span-7">
            {!report && !isLoading && (
              <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-12 text-center">
                <Search className="w-6 h-6 text-[#85858b] mx-auto mb-3" strokeWidth={1.5} />
                <h2 className="text-base font-medium text-[#ededed]">
                  Dispatch a research query
                </h2>
                <p className="text-xs text-[#85858b] max-w-md mx-auto mt-1 leading-relaxed">
                  Submit a topic on the left to view supporting evidence, key findings, and regulatory disclosures.
                </p>
              </div>
            )}

            {isLoading && (
              <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-12 text-center space-y-3">
                <div className="w-6 h-6 border-2 border-[rgba(237,237,237,0.16)] border-t-[#4cc38a] rounded-full animate-spin mx-auto" />
                <h2 className="text-sm font-medium text-[#ededed]">
                  Executing research steps
                </h2>
                <p className="text-xs text-[#85858b] max-w-md mx-auto">
                  Retrieving document chunks, validating figures, and compiling citations
                </p>
              </div>
            )}

            {report && (
              <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[rgba(237,237,237,0.08)]">
                  <span className="flex items-center gap-2 text-base font-medium text-[#ededed]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                    <span>Research dossier</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#4cc38a]">
                    EVIDENCE-GROUNDED
                  </span>
                </div>

                <div>
                  <h3 className="text-xs font-medium text-[#85858b] mb-2">
                    Executive summary
                  </h3>
                  <p className="text-sm text-[#ededed] leading-relaxed whitespace-pre-wrap">
                    {report.executive_summary}
                  </p>
                </div>

                {report.key_findings?.length > 0 && (
                  <div className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-2">
                    <h3 className="text-xs font-medium text-[#4cc38a]">
                      Key findings
                    </h3>
                    <ul className="space-y-1.5 text-xs text-[#a1a1a6] list-disc list-inside">
                      {report.key_findings.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {report.synthesis &&
                  report.synthesis !== report.executive_summary && (
                    <div>
                      <h3 className="text-xs font-medium text-[#85858b] mb-2">
                        Detailed synthesis
                      </h3>
                      <p className="text-sm text-[#a1a1a6] leading-relaxed whitespace-pre-wrap">
                        {report.synthesis}
                      </p>
                    </div>
                  )}

                {report.supporting_evidence &&
                  report.supporting_evidence.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-medium text-[#85858b] flex items-center gap-1.5">
                        <ShieldCheck
                          className="w-4 h-4 text-[#4cc38a]"
                          strokeWidth={1.5}
                        />
                        <span>
                          Supporting evidence ({report.supporting_evidence.length})
                        </span>
                      </h3>
                      <div className="space-y-2.5">
                        {report.supporting_evidence.map((ev, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-1.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-medium text-[#ededed]">
                                {ev.source_title}
                              </span>
                              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#19191b] text-[#4cc38a] border border-[rgba(237,237,237,0.08)]">
                                {ev.source_type === "financial_document"
                                  ? "Document"
                                  : ev.source_type === "financial_calculation"
                                  ? "Calculation"
                                  : "Reference"}{" "}
                                · {ev.reference_id}
                              </span>
                            </div>
                            <p className="text-xs text-[#a1a1a6] leading-relaxed">
                              {ev.content_snippet}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {report.sources && report.sources.length > 0 && (
                  <div className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-2">
                    <h3 className="text-xs font-medium text-[#ededed]">
                      Cited sources
                    </h3>
                    <ul className="space-y-1 text-xs text-[#a1a1a6] list-disc list-inside">
                      {report.sources.map((src, i) => (
                        <li key={i}>{src}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {report.risk_factors?.length > 0 && (
                  <div className="p-4 rounded-xl bg-[#d99b26]/10 border border-[#d99b26]/25 space-y-2">
                    <h3 className="text-xs font-medium text-[#d99b26]">
                      Risk factors &amp; caveats
                    </h3>
                    <ul className="space-y-1 text-xs text-[#ededed] list-disc list-inside">
                      {report.risk_factors.map((rf, i) => (
                        <li key={i}>{rf}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {report.regulatory_disclaimer && (
                  <div className="p-3.5 rounded-lg bg-[#141415] text-xs text-[#85858b] border border-[rgba(237,237,237,0.08)] leading-relaxed">
                    {report.regulatory_disclaimer}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
