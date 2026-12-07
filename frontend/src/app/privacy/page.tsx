"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

export default function PrivacyPolicyPage() {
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
            <span>Data protection policy</span>
            <span className="font-mono text-[11px] text-[#85858b]">EFFECTIVE 2026-01-01</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-tight">
            Privacy policy
          </h1>
          <p className="text-sm text-[#a1a1a6] mt-2 max-w-2xl leading-relaxed">
            How AI Investment Advisor collects, processes, and safeguards investor financial records, uploaded documents, and analytical snapshots.
          </p>
        </header>

        {/* Policy Body */}
        <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 sm:p-8 space-y-8 text-sm text-[#a1a1a6] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-base font-medium text-[#ededed] flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-md bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#ededed] font-mono text-xs flex items-center justify-center">
                1
              </span>
              <span>Information we collect</span>
            </h2>
            <p>
              We collect only the records needed for deterministic portfolio analysis, cash-flow calculations, and risk calibration:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <span className="text-[#ededed] font-medium">Account credentials:</span>{" "}
                Email address and salted bcrypt password hashes.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Financial profile data:</span>{" "}
                Monthly income, living expenses, liquid savings, existing investments, and investment capacity.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Financial objectives:</span>{" "}
                Target corpus amounts, categories, and investment horizons.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Risk assessment responses:</span>{" "}
                Answers to the five-part risk tolerance questionnaire.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Uploaded documents:</span>{" "}
                PDF financial statements and fund factsheets uploaded voluntarily for text extraction and hybrid RAG indexing.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-medium text-[#ededed] flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-md bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#ededed] font-mono text-xs flex items-center justify-center">
                2
              </span>
              <span>How we process financial information</span>
            </h2>
            <p>
              Your data is processed strictly for analytical and educational decision-support:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <span className="text-[#ededed] font-medium">Deterministic calculations:</span>{" "}
                Computing surplus, savings rate, emergency buffer coverage, and shortfall targets with Python Decimal precision.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Hybrid document search:</span>{" "}
                Chunking uploaded PDFs and generating 768-dimensional vector embeddings stored in PostgreSQL pgvector.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Grounded AI analysis:</span>{" "}
                Supplying verified context to language models so responses include citations.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Compliance audits:</span>{" "}
                Cross-checking numerical claims against database ground truth and appending regulatory disclosures.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-medium text-[#ededed] flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-md bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#ededed] font-mono text-xs flex items-center justify-center">
                3
              </span>
              <span>No public model training or third-party sale</span>
            </h2>
            <div className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#ededed]">
                <CheckCircle2 className="w-4 h-4 text-[#4cc38a]" strokeWidth={1.5} />
                <span>Isolated inference boundary</span>
              </div>
              <p className="text-xs text-[#a1a1a6]">
                Uploaded documents, balance sheet entries, and queries are not used to train public foundation models. We do not sell, rent, or disclose financial records to brokers, lenders, or data aggregators.
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-medium text-[#ededed] flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-md bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#ededed] font-mono text-xs flex items-center justify-center">
                4
              </span>
              <span>Storage security &amp; tenant isolation</span>
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <span className="text-[#ededed] font-medium">Multi-tenant scoping:</span>{" "}
                Database queries are scoped to the authenticated user ID.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Authentication:</span>{" "}
                Signed JSON Web Tokens (JWT) transmitted over TLS.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Encrypted transport &amp; storage:</span>{" "}
                TLS 1.3 in transit and encrypted database volumes at rest.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-medium text-[#ededed] flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-md bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#ededed] font-mono text-xs flex items-center justify-center">
                5
              </span>
              <span>User rights &amp; deletion</span>
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <span className="text-[#ededed] font-medium">Update &amp; rectification:</span>{" "}
                Modify income, expenses, goals, and risk calibration at any time from the Profile workspace.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Document removal:</span>{" "}
                Deleting an uploaded PDF removes the file and its pgvector chunks.
              </li>
              <li>
                <span className="text-[#ededed] font-medium">Account deletion:</span>{" "}
                Accounts and associated analysis snapshots are permanently removed upon request.
              </li>
            </ul>
          </section>

          <section className="space-y-2 border-t border-[rgba(237,237,237,0.08)] pt-6">
            <h2 className="text-base font-medium text-[#ededed]">
              Privacy compliance contact
            </h2>
            <p className="text-xs text-[#a1a1a6]">
              For inquiries regarding data protection practices, contact{" "}
              <span className="font-mono text-[#ededed]">
                privacy@aiinvestmentadvisor.com
              </span>
              .
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
