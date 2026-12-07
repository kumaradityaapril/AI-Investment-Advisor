"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import AuthModal from "./AuthModal";
import { BrandMark } from "./BrandMark";
import { LogOut, Menu, X } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const publicLinks = [
    { name: "Overview", href: "/#architecture" },
    { name: "Modules", href: "/#modules" },
    { name: "Privacy", href: "/privacy" },
    { name: "Terms", href: "/terms" },
  ];

  const handleOpenAuth = (mode: "login" | "register") => {
    setAuthMode(mode);
    setIsAuthOpen(true);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-[#0f0f10]/95 backdrop-blur-sm border-b border-[rgba(237,237,237,0.08)]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 h-full flex items-center justify-between gap-6">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#ededed] hover:opacity-90 transition-opacity flex-shrink-0"
          >
            <BrandMark size={28} />
            <span className="text-[16px] font-medium tracking-tight whitespace-nowrap">
              AI Investment Advisor
            </span>
          </Link>

          {/* Quiet Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            {publicLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm transition-colors duration-150 whitespace-nowrap ${
                    isActive
                      ? "text-[#ededed] font-medium"
                      : "text-[#a1a1a6] hover:text-[#ededed]"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            {user && (
              <Link
                href="/dashboard"
                className={`text-sm transition-colors duration-150 whitespace-nowrap ${
                  pathname === "/dashboard"
                    ? "text-[#ededed] font-medium"
                    : "text-[#a1a1a6] hover:text-[#ededed]"
                }`}
              >
                Dashboard
              </Link>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-4 flex-shrink-0">
            {user ? (
              <div className="hidden md:flex items-center gap-3">
                <Link
                  href="/dashboard"
                  className="btn-primary h-9 px-4 text-sm inline-flex items-center"
                >
                  Open workspace
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="p-2 rounded-lg text-[#85858b] hover:text-[#e5484d] hover:bg-[#19191b] transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-4">
                <Link
                  href="/login"
                  className="text-sm text-[#a1a1a6] hover:text-[#ededed] transition-colors whitespace-nowrap"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="btn-primary h-9 px-4 text-sm inline-flex items-center whitespace-nowrap"
                >
                  Get started
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#19191b] transition-colors"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" strokeWidth={1.5} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-[#0f0f10] border-b border-[rgba(237,237,237,0.08)] px-4 py-4 space-y-3">
            <div className="flex flex-col gap-1">
              {publicLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#19191b] transition-colors"
                >
                  {link.name}
                </Link>
              ))}
              {user && (
                <Link
                  href="/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm text-[#ededed] font-medium bg-[#232325]"
                >
                  Dashboard
                </Link>
              )}
            </div>

            <div className="pt-3 border-t border-[rgba(237,237,237,0.08)] flex items-center gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full h-9 rounded-lg btn-secondary text-sm text-[#e5484d]"
                >
                  Sign out
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleOpenAuth("login")}
                    className="flex-1 h-9 rounded-lg btn-secondary text-sm"
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenAuth("register")}
                    className="flex-1 h-9 rounded-lg btn-primary text-sm"
                  >
                    Get started
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authMode}
        onClose={() => setIsAuthOpen(false)}
      />
    </>
  );
}
