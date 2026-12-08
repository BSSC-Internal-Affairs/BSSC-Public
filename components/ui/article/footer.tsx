import Link from "next/link";
import { Mail, MapPin, ArrowUpRight } from "lucide-react";

interface FooterProps {
  backgroundColor?: string;
}

const ORGANIZATION_LINKS = [
  { label: "About Us", href: "/bssc/home" },
  { label: "Team & Structure", href: "/bssc/team" },
  { label: "Contact Us", href: "/bssc/contact" },
];

const EXPLORE_LINKS = [
  { label: "Achievements", href: "/bssc/achivement" },
  { label: "Events & Gallery", href: "/bssc/event" },
  { label: "Articles & Stories", href: "/bssc/article" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/bs.stucom/" },
  { label: "TikTok", href: "https://www.tiktok.com/@bs_stucom" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/binus-square-student-committee",
  },
  { label: "YouTube", href: "https://www.youtube.com/@BSSCofficial" },
];

export default function Footer({ backgroundColor }: FooterProps) {
  // Support both Tailwind bg-* classes and raw CSS color values passed by callers
  const isTailwindClass = backgroundColor?.startsWith("bg-");
  const inlineBg =
    backgroundColor && !isTailwindClass ? backgroundColor : undefined;

  return (
    <footer
      className={`relative overflow-hidden border-t border-slate-200/80 ${
        isTailwindClass ? backgroundColor : "bg-gradient-to-b from-white via-[#F8FAFC]/60 to-[#F8FAFC]"
      }`}
      style={inlineBg ? { backgroundColor: inlineBg } : undefined}
    >
      {/* Top BSSC 4-Color Stripe */}
      <div className="flex h-1 w-full">
        <div className="w-1/4 bg-bssc-yellow" />
        <div className="w-1/4 bg-bssc-blue" />
        <div className="w-1/4 bg-bssc-green" />
        <div className="w-1/4 bg-bssc-purple" />
      </div>

      {/* Subtle Ambient Glow */}
      <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-100/35 blur-3xl pointer-events-none" />
      <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-purple-100/30 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand & Info Column */}
          <div className="lg:col-span-5 space-y-4">
            <Link href="/bssc/home" className="inline-block">
              <img
                src="/images/Logo_BSSC-BINUS_University_Color_Transparent.png"
                alt="BINUS and BSSC logo"
                className="h-24 sm:h-28 w-auto"
              />
            </Link>

            <p className="font-[family-name:var(--font-caveat)] text-2xl font-bold text-slate-700 italic select-none">
              Together, Yes We Can!
            </p>

            <p className="text-sm text-slate-500 leading-relaxed max-w-sm">
              BINUS Square Student Committee — Building a better campus, creating greater impact, and growing together as one community.
            </p>

            <div className="pt-1 space-y-2 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-bssc-purple shrink-0" />
                <span>BINUS Square Hall of Residence, Jakarta Barat</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-bssc-blue shrink-0" />
                <a
                  href="mailto:bssc@binus.edu"
                  className="font-semibold text-slate-600 hover:text-bssc-blue transition-colors"
                >
                  bssc@binus.edu
                </a>
              </div>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-8 pt-2">
            <FooterColumn
              title="Organization"
              accentColor="#F4B344"
              links={ORGANIZATION_LINKS}
            />
            <FooterColumn
              title="Explore"
              accentColor="#63A4D9"
              links={EXPLORE_LINKS}
            />
            <FooterColumn
              title="Social"
              accentColor="#ADD24B"
              links={SOCIAL_LINKS}
              external
              className="col-span-2 md:col-span-1"
            />
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-bssc-yellow" />
            <span className="w-2 h-2 rounded-full bg-bssc-blue" />
            <span className="w-2 h-2 rounded-full bg-bssc-green" />
            <span className="w-2 h-2 rounded-full bg-bssc-purple" />
            <span className="ml-1.5 text-xs font-bold tracking-wider uppercase text-slate-400">
              BINUS Square Student Committee
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-500 text-center sm:text-right">
            Copyright © 2026 ITDM BSSC 16th Presidency. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

interface FooterColumnProps {
  title: string;
  accentColor: string;
  links: { label: string; href: string }[];
  external?: boolean;
  className?: string;
}

function FooterColumn({
  title,
  accentColor,
  links,
  external = false,
  className = "",
}: FooterColumnProps) {
  return (
    <div className={className}>
      <div className="flex items-center gap-2 mb-4">
        <span
          className="w-1.5 h-5 rounded-full shrink-0"
          style={{ backgroundColor: accentColor }}
        />
        <h3 className="text-xs font-black tracking-[0.22em] text-[#0F172A] uppercase">
          {title}
        </h3>
      </div>

      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            {external ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-[#0F172A] transition-colors"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-y-0.5 transition-all group-hover:opacity-100 group-hover:translate-x-0.5" />
              </a>
            ) : (
              <Link
                href={link.href}
                className="text-sm font-medium text-slate-500 hover:text-[#0F172A] transition-colors"
              >
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
