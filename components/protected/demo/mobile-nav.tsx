"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Calendar, ChevronRight, LayoutDashboard, LogOut, MessageSquare, UserRound } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { cn } from "@/lib/utils";
import { Avatar } from "./ui";
import { isActivePath, useNavSections } from "./demo-sidebar";
import { NotificationList, useNotifications } from "./top-actions";

type SheetKind = "bell" | "me";

// Bottom sheet. It is tied to the page it was opened on, so navigating closes it without an effect.
function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", k);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", k); };
  }, [open, onClose]);
  return (
    <div className={cn("fixed inset-0 z-[60] lg:hidden", !open && "pointer-events-none")} aria-hidden={!open}>
      <div onClick={onClose} className={cn("absolute inset-0 bg-slate-900/40 transition-opacity", open ? "opacity-100" : "opacity-0")} />
      <div role="dialog" aria-modal="true"
        className={cn("absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl transition-transform duration-200",
          open ? "translate-y-0" : "translate-y-full")}>
        <div className="flex shrink-0 justify-center pt-2.5 pb-1"><span className="h-1 w-10 rounded-full bg-slate-200" /></div>
        <div className="min-h-0 flex-1 overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}

const tab = "flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors";

// Mobile app chrome (below lg): a slim top bar with the page title, and a bottom navigation with
// Home, Event, Ticket, Alerts and Me. Notifications and the account menu open as bottom sheets.
export function MobileNav() {
  const path = usePathname();
  const router = useRouter();
  const { user, profile, role, logout } = useDemo();
  const sections = useNavSections();
  const notes = useNotifications();
  const [sheet, setSheet] = useState<{ kind: SheetKind; path: string } | null>(null);
  const openKind = sheet && sheet.path === path ? sheet.kind : null;
  const close = () => setSheet(null);
  const toggle = (kind: SheetKind) => setSheet(openKind === kind ? null : { kind, path });

  const all = sections.flatMap((s) => s.links);
  const current = all.filter((l) => isActivePath(path, l.href)).sort((a, b) => b.href.length - a.href.length)[0];
  const title = path.startsWith("/dashboard/profile") ? "Profile" : current?.label ?? "BSSC";

  const tabs = [
    { href: "/dashboard", label: "Home", icon: LayoutDashboard },
    { href: "/dashboard/event", label: "Event", icon: Calendar },
    { href: "/dashboard/ticket", label: "Ticket", icon: MessageSquare },
  ];
  const menu = sections.filter((s) => s.title);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex h-[calc(3.5rem+env(safe-area-inset-top))] items-center gap-2.5 border-b border-slate-200 bg-white/95 px-4 pt-[env(safe-area-inset-top)] backdrop-blur lg:hidden">
        <Link prefetch={false} href="/dashboard" aria-label="BSSC dashboard" className="shrink-0">
          <Image src="/images/Logo_BSSC-Puzzle_Transparent.png" alt="BSSC" width={32} height={32} className="size-8 object-contain" />
        </Link>
        <p className="min-w-0 flex-1 truncate text-[17px] font-semibold text-slate-900">{title}</p>
      </header>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <div className="flex h-16">
          {tabs.map((t) => {
            const active = isActivePath(path, t.href);
            const Icon = t.icon;
            return (
              <Link prefetch={false} key={t.href} href={t.href} aria-current={active ? "page" : undefined} className={cn(tab, active ? "text-bssc-purple" : "text-slate-500")}>
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active && "bg-[#F3EEF9]")}><Icon className="size-[22px]" /></span>
                {t.label}
              </Link>
            );
          })}
          <button type="button" onClick={() => toggle("bell")} aria-expanded={openKind === "bell"} className={cn(tab, openKind === "bell" ? "text-bssc-purple" : "text-slate-500")}>
            <span className={cn("relative flex h-7 w-12 items-center justify-center rounded-full transition-colors", openKind === "bell" && "bg-[#F3EEF9]")}>
              <Bell className="size-[22px]" />
              {notes.unread > 0 && <span className="absolute top-0.5 right-2.5 flex min-w-4 items-center justify-center rounded-full border-2 border-white bg-[#DC2626] px-0.5 text-[9px] leading-3 font-bold text-white">{notes.unread}</span>}
            </span>
            Alerts
          </button>
          <button type="button" onClick={() => toggle("me")} aria-expanded={openKind === "me"} className={cn(tab, openKind === "me" || path.startsWith("/dashboard/profile") ? "text-bssc-purple" : "text-slate-500")}>
            <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", (openKind === "me" || path.startsWith("/dashboard/profile")) && "bg-[#F3EEF9]")}>
              {user ? <Avatar name={user.name} size={24} /> : <UserRound className="size-[22px]" />}
            </span>
            Me
          </button>
        </div>
      </nav>

      <Sheet open={openKind === "bell"} onClose={close}>
        <NotificationList {...notes} onNavigate={close} className="max-h-[55dvh]" />
      </Sheet>

      <Sheet open={openKind === "me"} onClose={close}>
        {user && (
          <div className="flex flex-col gap-1 px-4 pb-2">
            <Link prefetch={false} href="/dashboard/profile" onClick={close} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 active:bg-slate-50">
              <Avatar name={user.name} size={44} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-slate-900">{user.name}</span>
                <span className="block truncate text-xs text-slate-500">{user.email}</span>
                <span className="block truncate text-xs font-medium text-[#593883]">{profile?.role ?? role?.name}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-slate-400" />
            </Link>
            {menu.map((s) => (
              <div key={s.title} className="pt-3">
                <div className="px-1 pb-1.5 text-[11px] font-semibold uppercase text-slate-400">{s.title}</div>
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  {s.links.map((l) => {
                    const Icon = l.icon;
                    const active = isActivePath(path, l.href);
                    return (
                      <Link prefetch={false} key={l.href} href={l.href} onClick={close}
                        className={cn("flex h-12 items-center gap-3 border-t border-slate-100 px-3.5 text-sm font-medium first:border-t-0 active:bg-slate-50", active ? "bg-[#F3EEF9] text-bssc-purple" : "text-slate-700")}>
                        <Icon className="size-[18px] shrink-0" /><span className="min-w-0 flex-1 truncate">{l.label}</span>
                        <ChevronRight className="size-4 shrink-0 text-slate-300" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
            <button type="button" onClick={() => { close(); logout(); router.replace("/login"); }}
              className="mt-4 flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-medium text-red-600 active:bg-red-50">
              <LogOut className="size-4" />Sign out
            </button>
          </div>
        )}
      </Sheet>
    </>
  );
}
