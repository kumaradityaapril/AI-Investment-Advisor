"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Lock, Mail, AlertCircle, ArrowRight, X, User as UserIcon } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: "login" | "register";
  onClose: () => void;
  onSuccess?: (email: string) => void;
}

export default function AuthModal({
  isOpen,
  initialMode = "login",
  onClose,
  onSuccess,
}: AuthModalProps) {
  useEffect(() => {
    if (isOpen) {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL ||
        "https://ai-investment-advisor-api.onrender.com";
      fetch(`${apiUrl}/health`, { mode: "cors" }).catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AuthModalContent
      key={initialMode}
      initialMode={initialMode}
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
}

function AuthModalContent({
  initialMode = "login",
  onClose,
  onSuccess,
}: Omit<AuthModalProps, "isOpen">) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (mode === "register") {
        if (password.length < 8) {
          throw new Error("Password must be at least 8 characters long.");
        }
        await register(email, password, name);
      } else {
        await login(email, password);
      }

      if (onSuccess) {
        onSuccess(email);
      }
      onClose();
    } catch (err: any) {
      setError(
        err.message ||
          (mode === "register"
            ? "Registration failed. An account with this email may already exist."
            : "Invalid email or password.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.12)] p-6 sm:p-8 shadow-2xl animate-enter">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-2 rounded-lg text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="mb-6 pr-8">
          <h2
            id="auth-modal-title"
            className="text-xl font-medium text-[#ededed] tracking-tight"
          >
            {mode === "login" ? "Sign in to workspace" : "Create investor account"}
          </h2>
          <p className="text-sm text-[#a1a1a6] mt-1">
            {mode === "login"
              ? "Access your financial profile, uploaded statements, and audit history"
              : "Set up your private ledger for deterministic goal and cash-flow planning"}
          </p>
        </div>

        {/* Mode toggle */}
        <div className="grid grid-cols-2 rounded-lg bg-[#0f0f10] p-1 mb-6 border border-[rgba(237,237,237,0.08)]">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`h-8 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === "login"
                ? "bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                : "text-[#85858b] hover:text-[#ededed]"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`h-8 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === "register"
                ? "bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                : "text-[#85858b] hover:text-[#ededed]"
            }`}
          >
            Create account
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#e5484d]/10 border border-[#e5484d]/30 text-[#e5484d] flex items-start gap-2.5 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
            <div className="flex-1">{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                Full name
              </label>
              <div className="relative">
                <UserIcon
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#85858b]"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priya Sharma"
                  className="w-full h-10 pl-9 pr-3 ledger-input text-sm"
                />
              </div>
            </div>
          )}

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
                className="w-full h-10 pl-9 pr-3 ledger-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
              Password {mode === "register" && "(min 8 characters)"}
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
                className="w-full h-10 pl-9 pr-3 ledger-input text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 btn-primary text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-[#141415]/40 border-t-[#141415] rounded-full animate-spin" />
            ) : (
              <>
                <span>{mode === "login" ? "Sign in" : "Create account"}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
