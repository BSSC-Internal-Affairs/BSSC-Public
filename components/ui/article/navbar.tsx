"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", href: "/bssc/home" },
  { label: "Team", href: "/bssc/team" },
  { label: "Events", href: "/bssc/event" },
  { label: "Articles", href: "/bssc/article" },
  { label: "Achievements", href: "/bssc/achivement" },
  { label: "Contact", href: "/bssc/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-[0_2px_20px_rgba(15,23,42,0.04)]">
      {/* Subtle BSSC 4-Color Top Accent Line */}
      <div className="flex h-1 w-full">
        <div className="w-1/4 bg-bssc-yellow" />
        <div className="w-1/4 bg-bssc-blue" />
        <div className="w-1/4 bg-bssc-green" />
        <div className="w-1/4 bg-bssc-purple" />
      </div>

      <nav
        aria-label="Main navigation"
        className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10"
      >
        <div className="flex items-center justify-between h-16 sm:h-[72px]">
          {/* Brand Logo */}
          <Link
            href="/bssc/home"
            className="group flex items-center gap-3 shrink-0"
          >
            <img
              src="/images/Logo_BSSC-Puzzle_Transparent.png"
              className="h-10 sm:h-11 w-auto transition-transform duration-300 group-hover:scale-105"
              alt="BSSC Logo"
            />
            <div className="flex flex-col leading-none">
              <span className="whitespace-nowrap text-xl sm:text-2xl font-black tracking-[0.18em]">
                <span className="text-bssc-yellow">B</span>
                <span className="text-bssc-blue">S</span>
                <span className="text-bssc-green">S</span>
                <span className="text-bssc-purple">C</span>
              </span>
              <span className="text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase mt-0.5 hidden sm:block">
                16th Presidency
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Pills */}
          <ul className="hidden lg:flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`inline-flex items-center rounded-full px-4 py-2 text-sm transition-all duration-200 ${
                      isActive
                        ? "bg-slate-100/95 font-bold text-[#0F172A] shadow-2xs ring-1 ring-slate-200/80"
                        : "font-semibold text-slate-600 hover:bg-slate-100/70 hover:text-[#0F172A]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            aria-controls="navbar-mobile-menu"
            aria-expanded={isMenuOpen}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMenuOpen && (
          <div
            id="navbar-mobile-menu"
            className="lg:hidden pb-5 pt-2 border-t border-slate-100"
          >
            <ul className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setIsMenuOpen(false)}
                        className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm transition-colors ${
                          isActive
                            ? "bg-slate-100 font-bold text-[#0F172A]"
                            : "font-semibold text-slate-600 hover:bg-slate-50 hover:text-[#0F172A]"
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Active
                          </span>
                        )}
                      </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </nav>
    </header>
  );
}
