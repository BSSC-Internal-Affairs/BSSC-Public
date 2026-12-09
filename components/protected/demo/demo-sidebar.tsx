"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, Calendar, FileText, Globe, LayoutDashboard, LogOut, MessageSquare, Shield, UserCog, Users } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { org } from "@/lib/demo";
import { cn } from "@/lib/utils";
import { Avatar } from "./ui";

const DIV_ICON = { users: Users, globe: Globe, book: BookOpen } as const;

function Item({ href, icon: Icon, label, active }: { href: string; icon: React.ElementType; label: string; active: boolean }) {
  return (
    <Link href={href} className={cn("flex h-[38px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition",
      active ? "bg-[#F3EEF9] text-bssc-purple" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900")}>
      <Icon className="size-[18px]" />{label}
    </Link>
  );
}
const Section = ({ children }: { children: React.ReactNode }) => (
  <div className="px-3 pt-5 pb-1 text-[11px] font-semibold uppercase text-slate-400">{children}</div>
);

export function DemoSidebar() {
  const path = usePathname();
  const router = useRouter();
  const { user, profile, role, can, has, canDivision, logout } = useDemo();
  const is = (p: string) => path === p || path.startsWith(p + "/");
  const divisions = org.divisions.filter((d) => canDivision(d.slug));

  return (
    <aside className="w-60 shrink-0 bg-white"><div className="sticky top-0 flex h-screen flex-col px-4 pt-6 pb-5">
      <Link href="/dashboard" className="flex items-center gap-2.5 px-2 pt-1 pb-5">
        <Image src="/images/Logo_BSSC-Puzzle_Transparent.png" alt="BSSC" width={44} height={44} className="size-11 object-contain" />
        <span className="text-base font-bold text-slate-900">BSSC</span>
      </Link>
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        <Item href="/dashboard" icon={LayoutDashboard} label="Dashboard" active={path === "/dashboard"} />
        <Item href="/event" icon={Calendar} label="Event" active={is("/event")} />
        <Item href="/ticket" icon={MessageSquare} label="Ticket" active={is("/ticket")} />

        {divisions.length > 0 && <Section>Divisions</Section>}
        {divisions.map((d) => (
          <Item key={d.slug} href={`/dashboard/${d.slug}`} icon={DIV_ICON[d.icon as keyof typeof DIV_ICON]} label={d.name} active={is(`/dashboard/${d.slug}`)} />
        ))}

        {can("content.manage") && (
          <>
            <Section>Website</Section>
            <Item href="/website/articles" icon={FileText} label="Articles" active={is("/website/articles")} />
            <Item href="/website/public-events" icon={FileText} label="Public events" active={is("/website/public-events")} />
            <Item href="/website/gallery" icon={FileText} label="Gallery" active={is("/website/gallery")} />
            <Item href="/website/achievements" icon={FileText} label="Achievements" active={is("/website/achievements")} />
            <Item href="/feedback" icon={FileText} label="Feedback" active={is("/feedback")} />
          </>
        )}

        {(has("user.view") || has("role.view") || can("guideline.manage")) && <Section>Excom</Section>}
        {has("user.view") && <Item href="/excom/accounts" icon={UserCog} label="Pengaturan akun" active={is("/excom/accounts")} />}
        {has("role.view") && <Item href="/excom/roles" icon={Shield} label="Role dan izin" active={is("/excom/roles")} />}
        {can("guideline.manage") && <Item href="/excom/guidelines" icon={FileText} label="Guideline dan template" active={is("/excom/guidelines")} />}
      </nav>

      {user && (
        <div className="mt-2 flex items-center gap-2.5 px-3">
          <Link href="/profile" title="Profile" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-1 hover:bg-slate-50">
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
    </div></aside>
  );
}
