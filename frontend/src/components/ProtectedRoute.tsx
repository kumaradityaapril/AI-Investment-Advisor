"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Lock, ArrowRight, ShieldCheck } from "lucide-react";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#141415] text-[#ededed]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-[rgba(237,237,237,0.16)] border-t-[#4cc38a] rounded-full animate-spin" />
          <p className="text-sm text-[#a1a1a6]">Verifying session</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-[#141415] text-[#ededed]">
        <div className="max-w-md w-full rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-8">
          <div className="w-10 h-10 rounded-lg bg-[#232325] border border-[rgba(237,237,237,0.08)] flex items-center justify-center text-[#a1a1a6] mb-5">
            <Lock className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <h2 className="text-xl font-medium text-[#ededed] tracking-tight">
            Sign in required
          </h2>
          <p className="text-sm text-[#a1a1a6] mt-2 leading-relaxed">
            Sign in or create an account to open your wealth overview, financial baseline, and compliance ledger.
          </p>

          <div className="flex flex-col gap-2.5 mt-6">
            <Link
              href="/login"
              className="w-full h-10 btn-primary text-sm flex items-center justify-center gap-2"
            >
              <span>Sign in</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
            <Link
              href="/register"
              className="w-full h-10 btn-secondary text-sm flex items-center justify-center"
            >
              Create account
            </Link>
          </div>

          <div className="mt-6 pt-5 border-t border-[rgba(237,237,237,0.08)] flex items-center gap-2 text-xs text-[#85858b]">
            <ShieldCheck className="w-4 h-4 text-[#4cc38a]" strokeWidth={1.5} />
            <span>Tenant-isolated JWT session</span>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
