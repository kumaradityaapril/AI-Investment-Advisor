"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Lock, Mail, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL ||
      "https://ai-investment-advisor-api.onrender.com";
    fetch(`${apiUrl}/health`, { mode: "cors" }).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to sign in. Please verify your email and password."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#141415] text-[#ededed]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-16">
        <div className="w-full max-w-md animate-enter">
          <div className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6 sm:p-8">
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 text-xs text-[#a1a1a6] mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                <span>Investor workspace</span>
                <span className="font-mono text-[11px] text-[#85858b]">JWT</span>
              </div>
              <h1 className="text-2xl font-medium text-[#ededed] tracking-tight">
                Sign in
              </h1>
              <p className="text-sm text-[#a1a1a6] mt-1">
                Access your wealth baseline, documents, and audit history
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3.5 rounded-lg bg-[#e5484d]/10 border border-[#e5484d]/25 text-[#e5484d] flex items-start gap-2.5 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                <div className="flex-1">{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#85858b]"
                    strokeWidth={1.5}
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full h-10 pl-9 pr-3.5 ledger-input text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#85858b]"
                    strokeWidth={1.5}
                  />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full h-10 pl-9 pr-3.5 ledger-input text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-10 btn-primary text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full border-2 border-[#141415]/40 border-t-[#141415] animate-spin" />
                    <span>Verifying credentials...</span>
                  </span>
                ) : (
                  <>
                    <span>Sign in to dashboard</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[rgba(237,237,237,0.08)] text-center">
              <p className="text-xs text-[#a1a1a6]">
                Need an account?{" "}
                <Link
                  href="/register"
                  className="font-medium text-[#ededed] hover:text-[#4cc38a] underline underline-offset-4 transition-colors"
                >
                  Create one
                </Link>
              </p>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#85858b] bg-[#141415] border border-[rgba(237,237,237,0.06)] py-2 px-3 rounded-lg">
              <ShieldCheck className="w-4 h-4 text-[#4cc38a]" strokeWidth={1.5} />
              <span>Tenant-isolated data · bcrypt &amp; JWT</span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
