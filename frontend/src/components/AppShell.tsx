"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { BrandMark } from "./BrandMark";
import Footer from "./Footer";
import {
  LayoutDashboard,
  SlidersHorizontal,
  FileText,
  Scale,
  TrendingUp,
  Search,
  ShieldCheck,
  History,
  LogOut,
  Menu,
  X,
} from "lucide-react";

interface NavGroup {
  label: string;
  items: Array<{
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { name: "Profile & risk", href: "/profile", icon: SlidersHorizontal },
      { name: "Documents", href: "/documents", icon: FileText },
    ],
  },
  {
    label: "Analysis",
    items: [
      { name: "Compare assets", href: "/compare", icon: Scale },
      { name: "Scenario simulator", href: "/scenarios", icon: TrendingUp },
      { name: "Research agent", href: "/research", icon: Search },
    ],
  },
  {
    label: "Verification",
    items: [
      { name: "Safety audits", href: "/why-this-plan", icon: ShieldCheck },
      { name: "History & diff", href: "/history", icon: History },
    ],
  },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = user?.name
    ? user.name.trim().slice(0, 2).toUpperCase()
    : user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : "IN";

  const displayName = user?.name || (user?.email ? user.email.split("@")[0] : "Investor");

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0f0f10] text-[#ededed]">
      {/* Brand */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[rgba(237,237,237,0.08)] flex-shrink-0">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 text-[#ededed] hover:opacity-90 transition-opacity"
        >
          <BrandMark size={26} />
          <span className="text-[15px] font-medium tracking-tight whitespace-nowrap">
            AI Investment Advisor
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group, groupIdx) => (
          <div key={group.label} className={groupIdx === 0 ? "" : "mt-6"}>
            <div className="px-2.5 mb-2 text-xs font-medium text-[#85858b]">
              {group.label}
            </div>
            <div className="flex flex-col gap-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`h-9 px-2.5 rounded-lg flex items-center justify-between text-sm transition-colors duration-150 ${
                      isActive
                        ? "bg-[#232325] text-[#ededed] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                        : "text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#19191b]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                        <Icon
                          className={`w-4 h-4 ${
                            isActive ? "text-[#ededed]" : "text-[#85858b]"
                          }`}
                          strokeWidth={1.5}
                        />
                      </span>
                      <span className="truncate">{item.name}</span>
                    </span>
                    {isActive && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#4cc38a] flex-shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Regulatory signature & User */}
      <div className="p-3 border-t border-[rgba(237,237,237,0.08)] space-y-2 flex-shrink-0">
        <div className="px-2.5 py-2 rounded-lg bg-[#141415] border border-[rgba(237,237,237,0.06)] flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs text-[#a1a1a6]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
            <span>SEBI / SEC grounded</span>
          </span>
          <span className="font-mono text-[11px] text-[#85858b]">DECIMAL</span>
        </div>

        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <Link
            href="/profile"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 min-w-0 flex-1 rounded-lg p-1 hover:bg-[#19191b] transition-colors"
          >
            <span className="w-7 h-7 rounded-md bg-[#232325] border border-[rgba(237,237,237,0.1)] text-xs font-mono font-medium text-[#ededed] flex items-center justify-center flex-shrink-0">
              {initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-medium text-[#ededed] truncate">
                {displayName}
              </span>
              {user?.email && (
                <span className="block text-[11px] text-[#85858b] truncate">
                  {user.email}
                </span>
              )}
            </span>
          </Link>

          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="p-2 rounded-lg text-[#85858b] hover:text-[#e5484d] hover:bg-[#232325] transition-colors cursor-pointer flex-shrink-0"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#141415] text-[#ededed] flex flex-col lg:flex-row">
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-[256px] flex-shrink-0 border-r border-[rgba(237,237,237,0.08)]">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-40 h-14 px-4 bg-[#0f0f10] border-b border-[rgba(237,237,237,0.08)] flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark size={24} />
          <span className="text-sm font-medium text-[#ededed]">
            AI Investment Advisor
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors"
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" strokeWidth={1.5} />
        </button>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-[272px] max-w-[85vw] h-full border-r border-[rgba(237,237,237,0.08)]">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main workspace column */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-8">
          {children}
        </main>
        <Footer compact />
      </div>
    </div>
  );
}
