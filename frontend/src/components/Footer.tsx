import Link from "next/link";
import { BrandMark } from "./BrandMark";

interface FooterProps {
  compact?: boolean;
}

export default function Footer({ compact = false }: FooterProps) {
  if (compact) {
    return (
      <footer className="w-full border-t border-[rgba(237,237,237,0.08)] bg-[#0f0f10] px-4 sm:px-8 py-5 text-xs text-[#85858b]">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <span>© 2026 AI Investment Advisor</span>
            <Link
              href="/privacy"
              className="hover:text-[#ededed] transition-colors"
            >
              Privacy policy
            </Link>
            <Link
              href="/terms"
              className="hover:text-[#ededed] transition-colors"
            >
              Terms of service
            </Link>
          </div>
          <p className="text-[#85858b]">
            Analytical decision-support only. Not SEBI-registered investment advice.
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full bg-[#0f0f10] border-t border-[rgba(237,237,237,0.08)] py-16 px-4 sm:px-8 text-[#a1a1a6]">
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row items-start justify-between gap-12">
        <div className="flex flex-col gap-4 max-w-sm">
          <div className="flex items-center gap-2.5">
            <BrandMark size={26} />
            <span className="text-base font-medium text-[#ededed] tracking-tight">
              AI Investment Advisor
            </span>
          </div>
          <p className="text-xs text-[#a1a1a6] leading-relaxed">
            Deterministic personal wealth planning backed by Python Decimal math,
            pgvector hybrid document retrieval, and SEBI/SEC compliance checks.
          </p>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#19191b] border border-[rgba(237,237,237,0.08)] text-xs text-[#a1a1a6] w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
            <span>SEC &amp; SEBI disclosures grounded</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-xs">
          <div className="flex flex-col gap-2.5">
            <span className="font-medium text-[#ededed]">Modules</span>
            <Link href="/dashboard" className="hover:text-[#ededed] transition-colors">
              Wealth overview
            </Link>
            <Link href="/profile" className="hover:text-[#ededed] transition-colors">
              Profile &amp; risk
            </Link>
            <Link href="/documents" className="hover:text-[#ededed] transition-colors">
              Documents (RAG)
            </Link>
            <Link href="/compare" className="hover:text-[#ededed] transition-colors">
              Compare assets
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="font-medium text-[#ededed]">Engines</span>
            <Link href="/scenarios" className="hover:text-[#ededed] transition-colors">
              Scenario simulator
            </Link>
            <Link href="/research" className="hover:text-[#ededed] transition-colors">
              Research agent
            </Link>
            <Link href="/why-this-plan" className="hover:text-[#ededed] transition-colors">
              Safety audits
            </Link>
            <Link href="/history" className="hover:text-[#ededed] transition-colors">
              History &amp; diff
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="font-medium text-[#ededed]">Guardrails</span>
            <span className="text-[#85858b]">Claim ledger check</span>
            <span className="text-[#85858b]">768-dim vector search</span>
            <span className="text-[#85858b]">Decimal compounding</span>
            <span className="text-[#85858b]">Tenant isolation</span>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="font-medium text-[#ededed]">Compliance</span>
            <Link href="/privacy" className="hover:text-[#ededed] transition-colors">
              Privacy policy
            </Link>
            <Link href="/terms" className="hover:text-[#ededed] transition-colors">
              Terms of service
            </Link>
            <span className="text-[#85858b]">SEBI disclosures</span>
            <span className="text-[#85858b]">JWT &amp; bcrypt auth</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto mt-12 pt-6 border-t border-[rgba(237,237,237,0.08)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#85858b]">
        <div className="flex flex-wrap items-center gap-4">
          <p>© 2026 AI Investment Advisor</p>
          <Link href="/privacy" className="hover:text-[#ededed] transition-colors">
            Privacy policy
          </Link>
          <Link href="/terms" className="hover:text-[#ededed] transition-colors">
            Terms of service
          </Link>
        </div>
        <p className="max-w-md sm:text-right">
          All projections rely on user inputs and historical assumptions. Not SEBI-registered investment advice.
        </p>
      </div>
    </footer>
  );
}
