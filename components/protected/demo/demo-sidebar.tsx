"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, Calendar, FileText, Globe, Palette, LayoutDashboard, LogOut, MessageSquare, Shield, UserCog, Users } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { org } from "@/lib/demo";
import { getOverview } from "@/service/request.service";
import { cn } from "@/lib/utils";
import { Avatar } from "./ui";

const DIV_ICON = { users: Users, globe: Globe, book: BookOpen } as const;

export type NavLink = { href: string; icon: React.ElementType; label: string };
export type NavSection = { title?: string; links: NavLink[] };

// One menu definition for the desktop sidebar and the mobile "Menu" sheet, so they never drift apart.
export function useNavSections(): NavSection[] {
  const { can, has, canDivision } = useDemo();
  const divisions = org.divisions.filter((d) => canDivision(d.slug));
  // Team Design Revision page: for its members, and for whoever manages the team.
  const [designAccess, setDesignAccess] = useState(false);
  useEffect(() => { getOverview().then((o) => setDesignAccess(o.design.member || o.design.canManage)).catch(() => {}); }, []);
  const sections: NavSection[] = [{
    links: [
      { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
      { href: "/dashboard/event", icon: Calendar, label: "Event" },
      { href: "/dashboard/ticket", icon: MessageSquare, label: "Ticket" },
    ],
  }];
  if (divisions.length > 0) {
    sections.push({ title: "Divisions", links: divisions.map((d) => ({ href: `/dashboard/${d.slug}`, icon: DIV_ICON[d.icon as keyof typeof DIV_ICON], label: d.name })) });
  }
  const website: NavLink[] = [];
  if (can("content.manage")) {
    website.push(
      { href: "/dashboard/website/articles", icon: FileText, label: "Articles" },
      { href: "/dashboard/website/public-events", icon: FileText, label: "Public events" },
      { href: "/dashboard/website/gallery", icon: FileText, label: "Gallery" },
      { href: "/dashboard/website/achievements", icon: FileText, label: "Achievements" },
    );
  }
  if (has("feedback.view")) website.push({ href: "/dashboard/feedback", icon: FileText, label: "Feedback" });
  if (designAccess) website.push({ href: "/dashboard/website/design-revision", icon: Palette, label: "Design Revision" });
  if (website.length > 0) sections.push({ title: "Website", links: website });
  const excom: NavLink[] = [];
  if (has("user.view")) excom.push({ href: "/dashboard/excom/accounts", icon: UserCog, label: "Pengaturan akun" });
  if (has("user.view")) excom.push({ href: "/dashboard/excom/members", icon: Users, label: "Data anggota" });
  if (has("role.view")) excom.push({ href: "/dashboard/excom/roles", icon: Shield, label: "Role dan izin" });
  if (can("guideline.manage")) excom.push({ href: "/dashboard/excom/guidelines", icon: FileText, label: "Guideline dan template" });
  if (excom.length > 0) sections.push({ title: "Excom", links: excom });
  return sections;
}

// A link is active on its own path and below it, except /dashboard, which only matches exactly.
export function isActivePath(path: string, href: string) {
  return href === "/dashboard" ? path === href : path === href || path.startsWith(href + "/");
}

function Item({ link, active }: { link: NavLink; active: boolean }) {
  const Icon = link.icon;
  return (
    <Link prefetch={false} href={link.href} className={cn("flex h-[38px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition",
      active ? "bg-[#F3EEF9] text-bssc-purple" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900")}>
      <Icon className="size-[18px]" />{link.label}
    </Link>
  );
}
const Section = ({ children }: { children: React.ReactNode }) => (
  <div className="px-3 pt-5 pb-1 text-[11px] font-semibold uppercase text-slate-400">{children}</div>
);

// Desktop only (lg and up). On mobile the app uses MobileNav instead.
export function DemoSidebar() {
  const path = usePathname();
  const router = useRouter();
  const { user, profile, role, logout } = useDemo();
  const sections = useNavSections();

  return (
    <aside className="hidden w-60 shrink-0 border-r border-slate-200/70 bg-white lg:block">
      <div className="sticky top-0 flex h-screen flex-col px-4 pt-6 pb-5">
        <Link prefetch={false} href="/dashboard" className="flex items-center gap-2.5 px-2 pt-1 pb-5">
          <Image src="/images/Logo_BSSC-Puzzle_Transparent.png" alt="BSSC" width={44} height={44} className="size-11 object-contain" />
          <span className="text-base font-bold text-slate-900">BSSC</span>
        </Link>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {sections.map((s, i) => (
            <div key={i} className="flex flex-col gap-1">
              {s.title && <Section>{s.title}</Section>}
              {s.links.map((l) => <Item key={l.href} link={l} active={isActivePath(path, l.href)} />)}
            </div>
          ))}
        </nav>

        {user && (
          <div className="mt-2 flex items-center gap-2.5 px-3">
            <Link prefetch={false} href="/dashboard/profile" title="Profile" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-1 hover:bg-slate-50">
              <Avatar name={user.name} size={36} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-semibold text-slate-900">{user.name}</div>
                <div className="truncate text-xs text-slate-500">{profile?.role ?? role?.name}</div>
              </div>
            </Link>
            <button title="Log out" onClick={() => { logout(); router.replace("/login"); }} className="text-slate-400 hover:text-slate-700">
              <LogOut className="size-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
