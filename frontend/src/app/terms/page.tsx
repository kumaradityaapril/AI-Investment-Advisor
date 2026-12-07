"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { ArrowLeft, AlertTriangle } from "lucide-react";

export default function TermsAndConditionsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#141415] text-[#ededed]">
      <Navbar />

      <main className="flex-1 py-12 px-4 sm:px-8 max-w-[960px] mx-auto w-full">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#a1a1a6] hover:text-[#ededed] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Back to home</span>
          </Link>
        </div>

        {/* Page Header */}
        <header className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 sm:p-8 mb-6">
          <div className="inline-flex items-center gap-2 text-xs text-[#a1a1a6] mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
            <span>Statutory legal agreement</span>
            <span className="font-mono text-[11px] text-[#85858b]">EFFECTIVE 2026-01-01</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-tight">
            Terms and conditions
          </h1>
          <p className="text-sm text-[#a1a1a6] mt-2 max-w-2xl leading-relaxed">
            Please read these terms carefully before accessing or using AI Investment Advisor.
          </p>
        </header>

        {/* Terms Body */}
        <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 sm:p-8 space-y-8 text-sm text-[#a1a1a6] leading-relaxed">
          {/* Mandatory Statutory Disclaimer */}
          <div className="p-4 rounded-xl bg-[#d99b26]/10 border border-[#d99b26]/25 space-y-2">
            <div className="flex items-center gap-2 font-medium text-xs text-[#d99b26]">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
              <span>Mandatory statutory disclaimer</span>
            </div>
            <p className="text-xs text-[#ededed] leading-relaxed">
              AI Investment Advisor is an educational and analytical decision-support workspace combining deterministic calculations with retrieval-augmented language models. It does not provide individualized investment advice under the SEBI (Investment Advisers) Regulations, 2013 or SEC Investment Advisers Act of 1940. Consult a licensed financial professional before executing investment transactions.
            </p>
          </div>

          <section className="space-y-2.5">
            <h2 className="text-base font-medium text-[#ededed] flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-md bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#ededed] font-mono text-xs flex items-center justify-center">
                1
              </span>
              <span>Acceptance of agreement</span>
            </h2>
            <p>
              By creating an account or using any portion of this application, you agree to be bound by these Terms and Conditions and our Privacy Policy. If you do not accept these terms, discontinue use of the platform immediately.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-medium text-[#ededed] flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-md bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#ededed] font-mono text-xs flex items-center justify-center">
                2
              </span>
              <span>Nature of service &amp; non-execution</span>
            </h2>
            <p>
              The platform provides computational tools including cash-flow analysis, goal simulations, hybrid document search, and asset comparisons:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <span className="text-[#ededed] font-medium">No brokerage or execution:</span>{" "}
                We do not hold custody of assets, execute trades, route orders, or manage portfolios.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">No performance guarantees:</span>{" "}
                Market instruments fluctuate in value and carry risk of principal loss. Projections do not guarantee future returns.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Human-in-the-loop:</span>{" "}
                You retain sole discretion and legal responsibility for any financial decisions made.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-medium text-[#ededed] flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-md bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#ededed] font-mono text-xs flex items-center justify-center">
                3
              </span>
              <span>User obligations &amp; profile accuracy</span>
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <span className="text-[#ededed] font-medium">Accurate figures:</span>{" "}
                Deterministic outputs depend directly on the accuracy of user-entered income, expenses, and goals.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Authorized documents:</span>{" "}
                Upload only statements and reports you are lawfully authorized to possess and process.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Credential security:</span>{" "}
                You are responsible for safeguarding your login credentials.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-medium text-[#ededed] flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-md bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#ededed] font-mono text-xs flex items-center justify-center">
                4
              </span>
              <span>Prohibited activities</span>
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Uploading malicious or corrupted PDFs intended to compromise extraction pipelines.</li>
              <li>Attempting to bypass rate limits, authentication boundaries, tenant isolation, or audit filters.</li>
              <li>Reverse engineering underlying prompts, schemas, or proprietary logic.</li>
              <li>Automated scraping of platform endpoints without prior written authorization.</li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-medium text-[#ededed] flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-md bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#ededed] font-mono text-xs flex items-center justify-center">
                5
              </span>
              <span>Limitation of liability</span>
            </h2>
            <p>
              To the fullest extent permitted by law, AI Investment Advisor and its contributors shall not be liable for any direct, indirect, incidental, or consequential damages resulting from your use of or reliance upon platform calculations, simulations, or AI outputs.
            </p>
          </section>

          <section className="space-y-2 border-t border-[rgba(237,237,237,0.08)] pt-6">
            <h2 className="text-base font-medium text-[#ededed]">
              Governing law &amp; inquiries
            </h2>
            <p className="text-xs text-[#a1a1a6]">
              These terms are governed by the laws of India. Contact{" "}
              <span className="font-mono text-[#ededed]">
                legal@aiinvestmentadvisor.com
              </span>{" "}
              for legal inquiries.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
