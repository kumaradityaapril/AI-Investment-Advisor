import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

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
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body className="min-h-screen bg-[#141415] text-[#ededed] antialiased selection:bg-[#34b87a]/25 selection:text-[#ededed]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
