"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Cake, LogOut, Settings, UserRound } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { useBirthdayState, useCanSeeBirthdays } from "@/components/protected/library/use-birthdays";
import { fmtDate, getUpcomingBirthdays } from "@/lib/demo";
import { getOverview } from "@/service/request.service";
import { listFeedback } from "@/service/feedback.api";
import { TicketBadge } from "./ui";

// Top-right bell and profile buttons. Both open a small popover; click outside to close.
function usePopover() {
  const [open, setOpen] = useState<"bell" | "me" | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(null); };
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("mousedown", h); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, []);
  return { open, setOpen, ref };
}

type BellStatus = "pending" | "revision" | "completed" | "failed";
type BellItem =
  | { kind: "ticket"; id: string; href: string; title: string; note: string; status: BellStatus }
  | { kind: "feedback"; id: string; href: string; title: string; note: string; badge: string }
  | { kind: "birthday"; id: string; href: string; title: string; note: string; badge: string };

const REFRESH_MS = 60_000;
const STATUS: Record<string, BellStatus> = { submitted: "pending", revision: "revision", approved: "completed", rejected: "failed" };

// The bell reads real data: tickets waiting for this person's review (Excom, Manager, Team Design Revision),
// updates on their own tickets, unread feedback for those who may read it, and birthdays within a week.
// Deleted tickets and events never come back from the API, so they disappear from here too.
export function useNotifications() {
  const { user, has } = useDemo();
  const canFeedback = has("feedback.view");
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const { list: birthdayList, allowed: canSeeExternal } = useBirthdayState(useCanSeeBirthdays());
  const soonBirthdays = canSeeExternal ? getUpcomingBirthdays(birthdayList, 7) : [];
  const [tickets, setTickets] = useState<BellItem[]>([]);
  const [feedback, setFeedback] = useState<BellItem[]>([]);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let live = true;
    const load = async () => {
      // Tickets come from the same one call the dashboard uses; feedback is only asked for by those who may read it.
      const [overview] = await Promise.allSettled([getOverview()]);
      const review = overview.status === "fulfilled" ? { status: "fulfilled" as const, value: { items: overview.value.review } } : overview;
      const mine = overview.status === "fulfilled" ? { status: "fulfilled" as const, value: { items: overview.value.mine } } : overview;
      const access = { status: "fulfilled" as const, value: canFeedback };
      if (!live) return;
      const list: BellItem[] = [];
      if (review.status === "fulfilled") {
        for (const t of review.value.items) {
          list.push({
            kind: "ticket", id: `review-${t.id}`, href: `/dashboard/ticket/${t.id}`, title: t.title, status: "pending",
            note: t.recipient === "design-revision" ? "New design revision request" : "Waiting for your review",
          });
        }
      }
      if (mine.status === "fulfilled") {
        for (const t of mine.value.items) {
          if (t.status === "draft" || t.status === "submitted") continue;
          list.push({ kind: "ticket", id: `mine-${t.id}-${t.status}`, href: `/dashboard/ticket/${t.id}`, title: t.title, status: STATUS[t.status] ?? "pending", note: "Update on your ticket" });
        }
      }
      setTickets(list);
      if (access.status === "fulfilled" && access.value) {
        try {
          const page = await listFeedback({ unread: true, limit: 5 });
          if (!live) return;
          setFeedback(page.items.map((f) => ({
            kind: "feedback" as const, id: `feedback-${f.id}`, href: "/dashboard/feedback", title: `New feedback from ${f.name}`,
            note: f.message.length > 70 ? `${f.message.slice(0, 70)}...` : f.message, badge: "New",
          })));
        } catch { if (live) setFeedback([]); }
      } else setFeedback([]);
    };
    void load();
    const timer = setInterval(() => { if (!document.hidden) void load(); }, REFRESH_MS);
    const onVisible = () => { if (!document.hidden) void load(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { live = false; clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [userId, canFeedback]);

  const items: BellItem[] = !user ? [] : [
    ...soonBirthdays.map((b) => ({
      kind: "birthday" as const,
      id: `bday-${b.id}`,
      href: "/dashboard/external-affairs",
      title: `Ultah ${b.name}`,
      note: `${fmtDate(b.nextDate, false)} · ${b.subdivision || b.division}`,
      badge: b.daysUntil === 0 ? "Hari ini!" : b.daysUntil === 1 ? "Besok" : `${b.daysUntil} hari lagi`,
    })),
    ...feedback,
    ...tickets,
  ].slice(0, 10);

  const unread = items.filter((i) => !seen.has(i.id)).length;
  return { items, seen, setSeen, unread };
}

export function NotificationList({ items, seen, setSeen, unread, onNavigate, className = "max-h-80" }: ReturnType<typeof useNotifications> & { onNavigate?: () => void; className?: string }) {
  return (
    <>
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <span className="text-sm font-semibold text-slate-900">Notifications</span>
        {unread > 0 && (
          <button type="button" onClick={() => setSeen(new Set(items.map((i) => i.id)))} className="text-xs font-medium text-bssc-purple">
            Mark all read
          </button>
        )}
      </div>
      <ul className={`${className} divide-y divide-slate-100 overflow-auto`}>
        {items.map((i) => (
          <li key={i.id}>
            <Link href={i.href} onClick={() => { setSeen((s) => new Set(s).add(i.id)); onNavigate?.(); }} className="flex items-start gap-2.5 px-4 py-3 hover:bg-slate-50">
              <span className={`mt-1.5 size-2 shrink-0 rounded-full ${seen.has(i.id) ? "bg-transparent" : i.kind === "birthday" ? "bg-[#6E8F19]" : "bg-bssc-purple"}`} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 truncate text-sm font-medium text-slate-900">
                  {i.kind === "birthday" && <Cake className="size-3.5 shrink-0 text-[#587012]" />}
                  <span className="truncate">{i.title}</span>
                </span>
                <span className="text-xs text-slate-500">{i.note}</span>
              </span>
              {i.kind === "feedback" ? (
                <span className="shrink-0 rounded-full bg-[#EDE7F6] px-2 py-0.5 text-[11px] font-medium text-[#593883]">{i.badge}</span>
              ) : i.kind === "birthday" ? (
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${i.badge === "Hari ini!" ? "bg-[#EEF5D3] text-[#587012]" : "bg-[#FDF1D8] text-[#9A6410]"}`}>{i.badge}</span>
              ) : (
                <TicketBadge status={i.status} />
              )}
            </Link>
          </li>
        ))}
        {!items.length && <li className="px-4 py-6 text-center text-sm text-slate-400">You are all caught up.</li>}
      </ul>
      <Link href="/dashboard/ticket" onClick={onNavigate} className="block border-t border-slate-100 px-4 py-2.5 text-center text-[13px] font-medium text-bssc-purple hover:bg-slate-50">
        View all tickets
      </Link>
    </>
  );
}

// Desktop only: bell and profile popovers in the page header. On mobile they live in the bottom navigation.
export function TopActions() {
  const { user, role, can, logout } = useDemo();
  const router = useRouter();
  const { open, setOpen, ref } = usePopover();
  const { items, seen, setSeen, unread } = useNotifications();
  if (!user) return null;
  const initials = user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div ref={ref} className="relative hidden gap-3 lg:flex">
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={open === "bell"}
        onClick={() => setOpen(open === "bell" ? null : "bell")}
        className="relative flex size-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
      >
        <Bell className="size-[18px]" />
        {unread > 0 && <span className="absolute top-[5px] right-[7px] size-2.5 rounded-full border-2 border-white bg-[#DC2626]" />}
      </button>
      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={open === "me"}
        onClick={() => setOpen(open === "me" ? null : "me")}
        className="flex size-10 items-center justify-center rounded-full bg-[#E4DAF1] text-[13px] font-semibold text-[#593883] hover:ring-2 hover:ring-[#E4DAF1]/60"
      >
        {initials}
      </button>

      {open === "bell" && (
        <div className="absolute top-12 right-0 z-30 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          <NotificationList items={items} seen={seen} setSeen={setSeen} unread={unread} onNavigate={() => setOpen(null)} />
        </div>
      )}

      {open === "me" && (
        <div className="absolute top-12 right-0 z-30 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          <div className="border-b border-slate-100 px-4 py-3">
            <div className="truncate text-sm font-semibold text-slate-900">{user.name}</div>
            <div className="truncate text-xs text-slate-500">{user.email}</div>
            {role && <div className="mt-1 text-xs font-medium text-[#593883]">{role.name}</div>}
          </div>
          <Link href="/dashboard/profile" onClick={() => setOpen(null)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
            <UserRound className="size-4" />
            My profile
          </Link>
          {can("*") && (
            <Link href="/dashboard/excom/accounts" onClick={() => setOpen(null)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
              <Settings className="size-4" />
              Account settings
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              logout();
              router.replace("/login");
            }}
            className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-slate-50"
          >
            <LogOut className="size-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
