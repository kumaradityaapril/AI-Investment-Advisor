import type { Metadata } from "next";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "AI Investment Advisor — Wealth Planning & Compliance Ledger",
  description:
    "Deterministic financial planning with Python Decimal math, hybrid pgvector document grounding, and SEBI/SEC compliance audit trails.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#141415] text-[#ededed] antialiased selection:bg-[#34b87a]/25 selection:text-[#ededed]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
