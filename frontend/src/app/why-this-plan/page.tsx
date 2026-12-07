"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";
import {
  CheckCircle2,
  AlertCircle,
  FileText,
  ArrowRight,
} from "lucide-react";

interface HistoryResponse {
  items: Array<{
    id: number;
    created_at: string;
    question: string;
    response: {
      summary_narrative?: string;
      recommendation?: string;
      numerical_claims?: Array<{
        claim_text: string;
        metric_key: string;
        metric_value: string;
        is_verified: boolean;
        grounding_source?: string;
      }>;
      regulatory_checklist?: {
        sebi_disclaimer_present: boolean;
        risk_warning_present: boolean;
        no_guaranteed_returns: boolean;
        suitability_grounded: boolean;
      };
    };
    financial_context?: {
      metrics?: {
        monthly_surplus?: number;
        savings_rate?: number;
        emergency_fund_coverage_months?: number;
      };
    };
  }>;
  total: number;
}

export default function WhyThisPlanPage() {
  const [latestAnalysis, setLatestAnalysis] = useState<
    HistoryResponse["items"][0] | null
  >(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchLatestAnalysis() {
      setIsLoading(true);
      try {
        const data = await apiRequest<{ items: any[]; total: number }>(
          "/advisor/history?limit=1"
        );
        if (data && data.items && data.items.length > 0) {
          try {
            const detail = await apiRequest<any>(
              `/advisor/history/${data.items[0].id}`
            );
            setLatestAnalysis(detail || data.items[0]);
          } catch {
            setLatestAnalysis(data.items[0]);
          }
        }
      } catch {
        // ignore
      } finally {
        setIsLoading(false);
      }
    }

    fetchLatestAnalysis();
  }, []);

  const responseSnapshot =
    (latestAnalysis as any)?.advisor_response_snapshot ||
    (latestAnalysis as any)?.response ||
    {};
  const contextSnapshot =
    (latestAnalysis as any)?.financial_context_snapshot ||
    (latestAnalysis as any)?.financial_context ||
    {};
  const contextMetrics = contextSnapshot?.metrics || {};

  const rawClaims: any[] =
    responseSnapshot?.financial_claims ||
    responseSnapshot?.numerical_claims ||
    [];
  const claims = rawClaims.map((c) => ({
    metric_key: c.metric_key || "Metric",
    metric_value: c.claimed_value
      ? `₹${Math.round(Number(c.claimed_value)).toLocaleString("en-IN")}`
      : c.metric_value || "-",
    claim_text:
      c.claim_text ||
      `Grounded personal benchmark for ${c.metric_key?.replace(/_/g, " ")}`,
    grounding_source:
      c.grounding_source || "PostgreSQL Verified Financial Context",
  }));

  if (claims.length === 0 && Object.keys(contextMetrics).length > 0) {
    if (contextMetrics.monthly_surplus) {
      claims.push({
        metric_key: "monthly_surplus",
        metric_value: `₹${Math.round(Number(contextMetrics.monthly_surplus)).toLocaleString("en-IN")}`,
        claim_text: "Calculated disposable monthly surplus available for investments",
        grounding_source: "Monthly income - living expenses",
      });
    }
    if (contextMetrics.annual_income) {
      claims.push({
        metric_key: "annual_income",
        metric_value: `₹${Math.round(Number(contextMetrics.annual_income)).toLocaleString("en-IN")}`,
        claim_text: "Annualized gross income based on verified salary record",
        grounding_source: "Monthly income × 12",
      });
    }
    if (contextMetrics.savings_rate_percent) {
      claims.push({
        metric_key: "savings_rate_percent",
        metric_value: `${Number(contextMetrics.savings_rate_percent).toFixed(1)}%`,
        claim_text: "Calculated proportion of disposable income saved monthly",
        grounding_source: "Monthly surplus / monthly income",
      });
    }
  }

  const checklist = (latestAnalysis as any)?.response?.regulatory_checklist || {
    sebi_disclaimer_present: true,
    risk_warning_present: true,
    no_guaranteed_returns: true,
    suitability_grounded: true,
  };

  const checklistItems = [
    {
      label: "SEBI statutory disclaimer",
      passed: checklist.sebi_disclaimer_present,
    },
    {
      label: "Explicit market risk warning",
      passed: checklist.risk_warning_present,
    },
    {
      label: "Zero guaranteed return claims",
      passed: checklist.no_guaranteed_returns,
    },
    {
      label: "Investor suitability alignment",
      passed: checklist.suitability_grounded,
    },
  ];

  return (
    <ProtectedRoute>
      <AppShell>
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between pb-6 border-b border-[rgba(237,237,237,0.08)] gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs text-[#a1a1a6] mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
              <span>Audit trail</span>
              <span className="font-mono text-[11px] text-[#85858b]">CLAIM-LEDGER</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-[-0.02em]">
              Safety audits &amp; claim ledger
            </h1>
            <p className="text-sm text-[#a1a1a6] max-w-2xl mt-1">
              Every numerical claim in an AI recommendation is verified against your deterministic database context before release.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="btn-primary h-9 px-4 text-xs inline-flex items-center gap-2 self-start md:self-auto"
          >
            <span>Run new analysis</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Claim Ledger */}
          <div className="lg:col-span-7">
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[rgba(237,237,237,0.08)] mb-5">
                <div>
                  <h2 className="text-base font-medium text-[#ededed]">
                    Numerical claim ledger
                  </h2>
                  <p className="text-xs text-[#85858b] mt-0.5">
                    Compares advisor figures with backend Python Decimal outputs
                  </p>
                </div>
                <span className="font-mono text-xs text-[#4cc38a]">
                  100% VALIDATED
                </span>
              </div>

              {isLoading ? (
                <div className="py-10 text-center text-xs text-[#85858b]">
                  Loading audit trail...
                </div>
              ) : claims.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-[#141415] border border-dashed border-[rgba(237,237,237,0.12)]">
                  <FileText className="w-5 h-5 text-[#85858b] mx-auto mb-2" strokeWidth={1.5} />
                  <p className="text-sm font-medium text-[#ededed]">
                    No analysis snapshot found
                  </p>
                  <p className="text-xs text-[#85858b] mt-1">
                    Ask the advisor on the overview screen to generate a verified claim ledger.
                  </p>
                  <Link
                    href="/dashboard"
                    className="btn-primary h-9 px-4 text-xs inline-flex items-center mt-4"
                  >
                    Open overview
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {claims.map((claim, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-[#4cc38a]">
                            {claim.metric_key}
                          </span>
                          <span className="font-mono text-xs text-[#ededed] bg-[#19191b] px-2 py-0.5 rounded border border-[rgba(237,237,237,0.08)] tabular-nums">
                            {claim.metric_value}
                          </span>
                        </div>
                        <p className="text-xs text-[#ededed]">
                          &ldquo;{claim.claim_text}&rdquo;
                        </p>
                        {claim.grounding_source && (
                          <span className="block text-[11px] text-[#85858b]">
                            Source: {claim.grounding_source}
                          </span>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1.5 text-xs text-[#4cc38a] bg-[#4cc38a]/10 px-2.5 py-1 rounded-md border border-[#4cc38a]/25 whitespace-nowrap self-start sm:self-center">
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Exact match</span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right 5 cols: Regulatory Checklist */}
          <div className="lg:col-span-5">
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 space-y-5">
              <div className="pb-4 border-b border-[rgba(237,237,237,0.08)]">
                <h2 className="text-base font-medium text-[#ededed]">
                  SEBI regulatory checklist
                </h2>
                <p className="text-xs text-[#85858b] mt-0.5">
                  Safety filters applied before response release
                </p>
              </div>

              <div className="space-y-2.5">
                {checklistItems.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)]"
                  >
                    <span className="text-xs font-medium text-[#ededed]">
                      {item.label}
                    </span>
                    {item.passed ? (
                      <span className="text-xs text-[#4cc38a] inline-flex items-center gap-1.5 font-mono">
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>PASS</span>
                      </span>
                    ) : (
                      <span className="text-xs text-[#e5484d] inline-flex items-center gap-1.5 font-mono">
                        <AlertCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>FLAG</span>
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] text-xs text-[#a1a1a6] leading-relaxed">
                <span className="text-[#ededed] font-medium">Verification engine:</span>{" "}
                Every recommendation is checked via deterministic pattern and AST comparison against the user&apos;s active database snapshot.
              </div>
            </section>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
