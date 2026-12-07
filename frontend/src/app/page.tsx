"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroWealthShowcase3D from "@/components/HeroWealthShowcase3D";
import AuthModal from "@/components/AuthModal";
import { useAuth } from "@/context/AuthContext";
import {
  ArrowRight,
  LayoutDashboard,
  SlidersHorizontal,
  FileText,
  Scale,
  TrendingUp,
  Search,
  ShieldCheck,
  History,
  Lock,
  CheckCircle2,
} from "lucide-react";

type TabId = "overview" | "rag" | "simulator" | "guardrails";

const ARCHITECTURE_TABS: Array<{
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: "overview", label: "Wealth overview", icon: LayoutDashboard },
  { id: "rag", label: "Document RAG", icon: FileText },
  { id: "simulator", label: "Scenario simulator", icon: SlidersHorizontal },
  { id: "guardrails", label: "Safety audits", icon: ShieldCheck },
];

const MODULE_CATALOG = [
  {
    title: "Personal wealth overview",
    path: "/dashboard",
    icon: LayoutDashboard,
    desc: "Net worth tracking, monthly surplus, emergency buffer coverage, and goal shortfall checks.",
    tag: "DASHBOARD",
  },
  {
    title: "Profile & risk calibration",
    path: "/profile",
    icon: SlidersHorizontal,
    desc: "Maintain income, living costs, financial goals, and a 5-part SEBI risk tolerance score.",
    tag: "BASELINE",
  },
  {
    title: "Document library (Hybrid RAG)",
    path: "/documents",
    icon: FileText,
    desc: "Upload PDF statements, generate 768-dim pgvector embeddings, and run grounded Q&A.",
    tag: "PGVECTOR",
  },
  {
    title: "Asset comparator",
    path: "/compare",
    icon: Scale,
    desc: "Side-by-side matrix comparing Bank FD, Nifty 50 Index Funds, PPF, and Sovereign Gold Bonds.",
    tag: "MATRIX",
  },
  {
    title: "Safety audit trail",
    path: "/why-this-plan",
    icon: ShieldCheck,
    desc: "Verify every currency figure and percentage against the database numerical claim ledger.",
    tag: "AUDIT",
  },
  {
    title: "Scenario simulator",
    path: "/scenarios",
    icon: TrendingUp,
    desc: "Model step-up SIP changes and lump-sum deposits across 1 to 30 year compounding horizons.",
    tag: "SIMULATE",
  },
  {
    title: "Research agent",
    path: "/research",
    icon: Search,
    desc: "Multi-step LangGraph research synthesis with cited document chunks and statutory risk factors.",
    tag: "LANGGRAPH",
  },
  {
    title: "Analysis history & diff",
    path: "/history",
    icon: History,
    desc: "Compare two point-in-time snapshots to inspect metric deltas and superseded advice.",
    tag: "MEMORY",
  },
  {
    title: "Tenant-isolated authentication",
    path: "/login",
    icon: Lock,
    desc: "Signed JWT authentication with per-user database scoping across profiles, documents, and logs.",
    tag: "AUTH",
  },
];

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  return (
    <div className="flex flex-col min-h-screen bg-[#141415] text-[#ededed]">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 pt-12 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy & Actions */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2.5 self-start px-3 py-1 rounded-md bg-[#19191b] border border-[rgba(237,237,237,0.08)] text-xs text-[#a1a1a6]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                <span>SEBI &amp; SEC disclosure grounding</span>
                <span className="font-mono text-[11px] text-[#85858b] pl-2 border-l border-[rgba(237,237,237,0.08)]">
                  DECIMAL-EXACT
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-medium text-[#ededed] tracking-[-0.03em] leading-[1.05]">
                Wealth planning grounded in deterministic math
              </h1>

              <p className="text-base sm:text-lg text-[#a1a1a6] max-w-[36rem] leading-7">
                Calculate monthly surplus, index financial PDFs with pgvector, and verify every AI recommendation against Python Decimal metrics and regulatory guardrails.
              </p>

              {/* Actions: one primary, one secondary */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {user ? (
                  <>
                    <Link
                      href="/dashboard"
                      className="btn-primary h-11 px-5 text-sm inline-flex items-center gap-2"
                    >
                      <span>Open dashboard</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                    <Link
                      href="/scenarios"
                      className="btn-secondary h-11 px-5 text-sm inline-flex items-center gap-2"
                    >
                      <span>Simulate scenarios</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("register");
                        setIsAuthOpen(true);
                      }}
                      className="btn-primary h-11 px-5 text-sm inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Create free account</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <Link
                      href="/login"
                      className="btn-secondary h-11 px-5 text-sm inline-flex items-center"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </div>

              {/* Grounding Ledger Strip */}
              <div className="grid grid-cols-3 gap-4 pt-6 mt-2 border-t border-[rgba(237,237,237,0.08)]">
                <div>
                  <div className="text-xl sm:text-2xl font-medium text-[#ededed] tabular-nums">
                    100%
                  </div>
                  <div className="text-xs text-[#85858b] mt-1">
                    Claim ledger checks
                  </div>
                </div>
                <div className="border-l border-[rgba(237,237,237,0.08)] pl-4">
                  <div className="text-xl sm:text-2xl font-medium text-[#ededed] tabular-nums">
                    768-dim
                  </div>
                  <div className="text-xs text-[#85858b] mt-1">
                    HNSW pgvector index
                  </div>
                </div>
                <div className="border-l border-[rgba(237,237,237,0.08)] pl-4">
                  <div className="text-xl sm:text-2xl font-medium text-[#ededed]">
                    Decimal
                  </div>
                  <div className="text-xs text-[#85858b] mt-1">
                    Exact financial math
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Interactive Ledger Visual */}
            <div className="lg:col-span-6">
              <HeroWealthShowcase3D />
            </div>
          </div>
        </section>

        {/* ARCHITECTURE TABS */}
        <section
          id="architecture"
          className="py-20 px-4 sm:px-8 bg-[#0f0f10] border-y border-[rgba(237,237,237,0.08)]"
        >
          <div className="max-w-[1440px] mx-auto space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-[-0.02em]">
                  Four engines behind every plan
                </h2>
                <p className="text-sm text-[#a1a1a6] mt-2 max-w-xl">
                  Inspect how balance sheet calculations, vector document retrieval, compounding simulations, and claim audits fit together.
                </p>
              </div>

              {/* Segmented Tab Bar */}
              <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] self-start">
                {ARCHITECTURE_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`h-9 px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
                        active
                          ? "bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                          : "text-[#85858b] hover:text-[#ededed]"
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Tab Panel */}
            <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 sm:p-8">
              {activeTab === "overview" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5 space-y-4">
                    <span className="font-mono text-xs text-[#4cc38a]">
                      01 / Cash flow engine
                    </span>
                    <h3 className="text-xl sm:text-2xl font-medium text-[#ededed]">
                      Portfolio health and monthly surplus
                    </h3>
                    <p className="text-sm text-[#a1a1a6] leading-relaxed">
                      Monthly income minus fixed living expenses computes your exact investable surplus, savings rate, and emergency runway using Python Decimal arithmetic.
                    </p>
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#ededed] hover:text-[#4cc38a] transition-colors"
                    >
                      <span>Open wealth overview</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] p-5">
                      <div className="flex items-center justify-between text-xs text-[#85858b]">
                        <span>Monthly cash surplus</span>
                        <span className="font-mono text-[11px]">SURPLUS</span>
                      </div>
                      <div className="text-2xl font-medium font-mono text-[#ededed] tabular-nums mt-2">
                        ₹40,000
                      </div>
                      <div className="text-xs text-[#4cc38a] mt-2 tabular-nums">
                        40.0% savings rate on ₹1,00,000 income
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] p-5">
                      <div className="flex items-center justify-between text-xs text-[#85858b]">
                        <span>Emergency fund runway</span>
                        <span className="font-mono text-[11px]">BUFFER</span>
                      </div>
                      <div className="text-2xl font-medium font-mono text-[#ededed] tabular-nums mt-2">
                        5.0 months
                      </div>
                      <div className="text-xs text-[#a1a1a6] mt-2 tabular-nums">
                        Target benchmark: 6.0 months expenses
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "rag" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5 space-y-4">
                    <span className="font-mono text-xs text-[#4cc38a]">
                      02 / Hybrid pgvector + BM25
                    </span>
                    <h3 className="text-xl sm:text-2xl font-medium text-[#ededed]">
                      Financial PDF ingestion and citation retrieval
                    </h3>
                    <p className="text-sm text-[#a1a1a6] leading-relaxed">
                      Upload fund factsheets, 10-Ks, or account statements. Text is chunked into 768-dimensional vectors in pgvector and reranked with Reciprocal Rank Fusion.
                    </p>
                    <Link
                      href="/documents"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#ededed] hover:text-[#4cc38a] transition-colors"
                    >
                      <span>Open document library</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                  </div>

                  <div className="lg:col-span-7 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-[rgba(237,237,237,0.08)] pb-3">
                      <div className="flex items-center gap-3">
                        <FileText className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                        <div>
                          <div className="text-sm font-medium text-[#ededed]">
                            Q3_Portfolio_Holdings.pdf
                          </div>
                          <div className="text-xs text-[#85858b] font-mono">
                            18 chunks · 768-dim HNSW
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[#4cc38a]">INDEXED</span>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#19191b] border border-[rgba(237,237,237,0.08)] text-xs text-[#a1a1a6] leading-relaxed">
                      <span className="font-mono text-[#4cc38a] mr-2">[CHUNK-42]</span>
                      Domestic equity allocation stands at 65.4% across broad-market index funds and large-cap holdings.
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "simulator" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5 space-y-4">
                    <span className="font-mono text-xs text-[#4cc38a]">
                      03 / Compounding engine
                    </span>
                    <h3 className="text-xl sm:text-2xl font-medium text-[#ededed]">
                      What-if financial scenario simulator
                    </h3>
                    <p className="text-sm text-[#a1a1a6] leading-relaxed">
                      Test step-up monthly SIPs, one-time bonuses, or horizon shifts before committing capital, comparing baseline vs. adjusted outcomes year by year.
                    </p>
                    <Link
                      href="/scenarios"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#ededed] hover:text-[#4cc38a] transition-colors"
                    >
                      <span>Open scenario simulator</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                  </div>

                  <div className="lg:col-span-7 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[#ededed]">
                        Step up monthly SIP by ₹5,000
                      </span>
                      <span className="font-mono text-xs text-[#4cc38a] tabular-nums">
                        +₹18,40,000 delta
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 rounded-full bg-[#232325] overflow-hidden flex">
                        <div className="h-full bg-[#85858b] w-[70%]" />
                        <div className="h-full bg-[#4cc38a] w-[30%]" />
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#85858b] font-mono tabular-nums">
                        <span>Baseline: ₹42,50,000</span>
                        <span className="text-[#ededed]">Simulated: ₹60,90,000</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "guardrails" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5 space-y-4">
                    <span className="font-mono text-xs text-[#4cc38a]">
                      04 / Verification ledger
                    </span>
                    <h3 className="text-xl sm:text-2xl font-medium text-[#ededed]">
                      Numerical claim audit and compliance
                    </h3>
                    <p className="text-sm text-[#a1a1a6] leading-relaxed">
                      Every currency figure and percentage inside an advisor response is matched against your database context before release, with explicit risk disclosures.
                    </p>
                    <Link
                      href="/why-this-plan"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#ededed] hover:text-[#4cc38a] transition-colors"
                    >
                      <span>Inspect safety audit trail</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                  </div>

                  <div className="lg:col-span-7 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-[#4cc38a]">
                      <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
                      <span>Numerical claims coverage verified</span>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#19191b] border border-[rgba(237,237,237,0.08)] font-mono text-xs text-[#a1a1a6] tabular-nums">
                      monthly_surplus = ₹40,000 == context.metrics.monthly_surplus (MATCH)
                    </div>
                    <p className="text-xs text-[#85858b]">
                      Educational analytical tool only. Projections do not guarantee future returns.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 9 MODULAR APP SCREENS */}
        <section id="modules" className="py-20 px-4 sm:px-8 max-w-[1440px] mx-auto w-full">
          <div className="max-w-xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-[-0.02em]">
              Nine workspaces for planning and audit
            </h2>
            <p className="text-sm text-[#a1a1a6] mt-2">
              Direct entry into every module of the platform, sharing one financial baseline and verification trail.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {MODULE_CATALOG.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.path}
                  href={feature.path}
                  className="group rounded-xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] hover:border-[rgba(237,237,237,0.18)] hover:bg-[#1e1e21] p-5 flex flex-col justify-between transition-colors duration-150"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-8 h-8 rounded-lg bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#a1a1a6] group-hover:text-[#ededed] flex items-center justify-center transition-colors">
                        <Icon className="w-4 h-4" strokeWidth={1.5} />
                      </div>
                      <span className="font-mono text-[11px] text-[#85858b]">
                        {feature.tag}
                      </span>
                    </div>

                    <h3 className="text-base font-medium text-[#ededed]">
                      {feature.title}
                    </h3>
                    <p className="text-xs text-[#a1a1a6] mt-2 leading-relaxed">
                      {feature.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[rgba(237,237,237,0.06)] flex items-center justify-between text-xs text-[#85858b] group-hover:text-[#ededed] transition-colors">
                    <span>Open module</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* CALL TO ACTION */}
        <section className="py-20 px-4 sm:px-8 bg-[#0f0f10] border-t border-[rgba(237,237,237,0.08)]">
          <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-[-0.02em]">
                Set up your financial baseline
              </h2>
              <p className="text-sm text-[#a1a1a6]">
                Record your income, expenses, and goals to inspect deterministic shortfall calculations and grounded AI recommendations.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {user ? (
                <Link
                  href="/dashboard"
                  className="btn-primary h-11 px-5 text-sm inline-flex items-center gap-2"
                >
                  <span>Go to dashboard</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setIsAuthOpen(true);
                  }}
                  className="btn-primary h-11 px-5 text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Create free account</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authMode}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => {
          setIsAuthOpen(false);
          router.push("/dashboard");
        }}
      />
    </div>
  );
}
