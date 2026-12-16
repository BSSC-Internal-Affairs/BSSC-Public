"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { seed, TicketStatus } from "@/lib/demo";
import { Card, Page, TicketBadge } from "@/components/protected/demo/ui";
import { RequestBadge, shortDateTime } from "@/components/protected/ticket/request-ui";
import { EventRow, fmtDates, toRow } from "@/lib/event-utils";
import { listAllEvents } from "@/service/event.service";
import { listForwards } from "@/service/eventtask.service";
import type { ForwardItem } from "@/model/eventtask";
import { RequestActivity, listActivity, getOverview } from "@/service/request.service";
import { RequestPage, RequestStatus } from "@/model/request";
import { TopActions } from "@/components/protected/demo/top-actions";
import { DeadlineCalendar } from "@/components/protected/demo/deadline-calendar";
import { cn } from "@/lib/utils";

const d = seed.dashboard;

function CardHead({ title, count, action }: { title: string; count?: string; action: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-5 pt-[18px] pb-3.5">
      <div className="flex items-center gap-2">
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        {count && <span className="rounded-full bg-bssc-purple px-2 py-0.5 text-[11px] leading-[13px] font-medium text-white">{count}</span>}
      </div>
      {action}
    </div>
  );
}
const ViewAll = ({ href }: { href: string }) => <Link href={href} className="text-[13px] font-medium text-bssc-purple">View all</Link>;
const Initials = ({ t }: { t: string }) => <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-500">{t}</span>;

export default function DashboardPage() {
  const { user, has, profile } = useDemo();
  const [events, setEvents] = useState<EventRow[]>([]);
  useEffect(() => { listAllEvents().then((l) => setEvents(l.map(toRow))).catch(() => setEvents([])); }, []);
  const active = events.filter((e) => e.status === "on-going" || e.status === "coming-soon");
  // One call for the ticket numbers, the review queue and whether this person is in Team Design Revision.
  const [stats, setStats] = useState<RequestPage["counts"] | null>(null);
  const [queue, setQueue] = useState<RequestPage["items"]>([]);
  const [designer, setDesigner] = useState(false);
  useEffect(() => {
    getOverview()
      .then((o) => { setStats(o.counts); setQueue(o.review.slice(0, 5)); setDesigner(o.design.member); })
      .catch(() => setStats({}));
  }, []);
  const excom = has("ticket.review_all") || has("ticket.review_division") || designer;
  // Event Secretary / PM / Treasurer: approved documents to email to SSO BSQ, with their deadlines.
  const [forwards, setForwards] = useState<ForwardItem[]>([]);
  const canForward = has("event.view");
  useEffect(() => {
    if (!canForward) return;
    listForwards().then(setForwards).catch(() => setForwards([]));
  }, [canForward]);
  // Member view: latest replies and decisions from reviewers on my tickets.
  const [replies, setReplies] = useState<RequestActivity[] | null>(null);
  useEffect(() => {
    if (excom) return;
    listActivity(20).then((a) => setReplies(a.filter((x) => x.kind !== "submit" && x.authorName !== profile?.fullname).slice(0, 5))).catch(() => setReplies([]));
  }, [excom, profile?.fullname]);
  const STAT_STATUS: Record<string, RequestStatus> = { pending: "submitted", revision: "revision", completed: "approved", failed: "rejected" };
  const [unread, setUnread] = useState(d.member.notifications.map((n) => n.unread));
  const left = excom ? d.excom : d.member;
  // Greeting follows the visitor's clock; it is set after mount so server and browser markup match.
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setHour(new Date().getHours());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 60_000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, []);
  const greeting = hour === null ? "Hello" : hour < 4 ? "Good evening" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const firstName = (user?.name ?? "").trim().split(/\s+/)[0];
  const initials = (user?.name ?? "AD").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  // Emailing approved documents to SSO BSQ / TFI is the event Secretary's job (PM and Treasurer too): the server only lists their own events.
  const forwardsCard = !canForward || forwards.length === 0 ? null : (() => {
                const dayDiff = (dl: string) => Math.round((new Date(`${dl}T00:00:00`).getTime() - new Date(new Date().toDateString()).getTime()) / 86_400_000);
                // To-do order: ready to send (most urgent first), then sent and waiting, then blocked by an earlier approval.
                const rank = (f: ForwardItem) => (f.status === "progress" ? 1 : f.ready ? 0 : 2);
                const todo = [...forwards].sort((a, b) => rank(a) - rank(b) || (a.deadline || "9999").localeCompare(b.deadline || "9999"));
                const toSend = forwards.filter((f) => f.ready && f.status === "todo").length;
                return (
                  <Card className="overflow-hidden">
                    <CardHead title="Send to SSO" count={forwards.length ? `${toSend} to send` : undefined} action={<ViewAll href="/dashboard/event" />} />
                    {todo.slice(0, 8).map((f) => {
                      const days = f.deadline ? dayDiff(f.deadline) : null;
                      const to = f.target === "tfi" ? "TFI" : "SSO BSQ";
                      const late = days !== null && days < 0 && f.status === "todo" && f.ready;
                      return (
                        <Link key={f.taskId} href={`/dashboard/event/${f.eventId}?tab=Tasks`} className={cn("flex items-center gap-3 border-t border-slate-200 px-5 py-3.5 hover:bg-slate-50", !f.ready && f.status === "todo" && "opacity-60")}>
                          <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-md border", f.status === "progress" ? "border-[#F4B344] bg-[#FDF1D8]" : f.ready ? "border-bssc-purple bg-white" : "border-slate-300 bg-slate-50")} aria-hidden>
                            {f.status === "progress" && <span className="size-1.5 rounded-full bg-[#9A6410]" />}
                          </span>
                          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="truncate text-sm font-semibold text-slate-900">Send {f.group} to {to}</span>
                            <span className="truncate text-[13px] text-slate-500">
                              {f.eventName} · {f.status === "progress" ? `sent, waiting for ${to} approval` : f.ready ? "ready to send" : "waiting for earlier approval"}
                            </span>
                          </div>
                          {f.deadline && (
                            <span className={cn("shrink-0 text-right text-xs", late ? "font-medium text-red-600" : "text-slate-500")}>
                              {new Date(`${f.deadline}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                              {days !== null && f.status === "todo" && <><br />{days < 0 ? `${-days}d late` : days === 0 ? "today" : `in ${days}d`}</>}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                    {forwards.length > 8 && <Link href="/dashboard/event" className="block border-t border-slate-200 px-5 py-3 text-[13px] font-medium text-bssc-purple hover:bg-slate-50">+{forwards.length - 8} more to-dos</Link>}
                    {forwards.length === 0 && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">All clear. Nothing to send to SSO BSQ or TFI.</p>}
                  </Card>
                );
              })();

  return (
    <Page>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-[22px] leading-7 font-bold break-words text-slate-900 sm:text-[28px] sm:leading-[34px]">{greeting}{firstName ? `, ${firstName}` : ""}</h1>
          <p className="text-sm text-slate-500">{left.subtitle}</p>
        </div>
        <TopActions />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {d.stats.map((s) => (
          <Card key={s.key} className="flex flex-col gap-2.5 p-5">
            <div className="flex items-center gap-2 text-[13px] font-medium text-slate-500">
              <span className="size-2 rounded-full" style={{ background: s.color }} />{excom ? s.excomLabel : s.label}
            </div>
            <div className="text-[26px] leading-8 font-bold text-slate-900 sm:text-[32px] sm:leading-10">{stats ? stats[STAT_STATUS[s.key]] ?? 0 : "-"}</div>
            <div className="text-[13px] text-slate-500">tickets</div>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {excom ? (
            <>
              <Card className="overflow-hidden">
                <CardHead title="Review queue" action={<ViewAll href="/dashboard/ticket" />} />
                {queue.map((q) => (
                  <Link key={q.id} href={`/dashboard/ticket/${q.id}`} className="flex items-center gap-3.5 border-t border-slate-200 px-5 py-3.5 hover:bg-slate-50">
                    <Initials t={(q.creatorName || "?").split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase()} />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-sm font-semibold text-slate-900">{q.title}</span>
                      <span className="text-[13px] text-slate-700">{q.creatorName || "-"} · {q.kind === "event" ? q.eventName : "General"}{q.recipient === "manager" ? ` · to ${q.divisionName} Manager` : " · to Excom"}</span>
                      <span className="text-xs text-slate-500">{q.type}</span>
                    </div>
                    <div className="flex flex-col items-end gap-1.5"><RequestBadge status={q.status} /><span className="text-xs text-slate-500">{shortDateTime(q.updatedAt)}</span></div>
                  </Link>
                ))}
                {queue.length === 0 && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">Nothing is waiting for your review.</p>}
              </Card>
              {forwardsCard}
              <Card className="overflow-hidden">
                <CardHead title="Active events" count={`${active.length} active`} action={<ViewAll href="/dashboard/event" />} />
                {active.slice(0, 5).map((e) => (
                  <Link key={e.id} href={`/dashboard/event/${e.id}`} className="flex items-center gap-3 border-t border-slate-200 px-5 py-3.5 hover:bg-slate-50">
                    <span className={cn("size-2 rounded-full", e.status === "on-going" ? "bg-[#6E8F19]" : "bg-bssc-purple")} />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-sm font-semibold text-slate-900">{e.title}</span>
                      <span className="text-[13px] text-slate-500">{e.status === "on-going" ? "On going" : "Coming soon"}</span>
                    </div>
                    <span className="text-xs text-slate-500">{fmtDates(e.dates)}</span>
                  </Link>
                ))}
                {active.length === 0 && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">No active events.</p>}
              </Card>
            </>
          ) : (
            <>
              {forwardsCard}
              <Card className="overflow-hidden">
                <CardHead title="Recent messages" action={<ViewAll href="/dashboard/ticket" />} />
                {replies?.map((m) => (
                  <Link key={m.id} href={`/dashboard/ticket/${m.ticketId}`} className="flex items-center gap-3.5 border-t border-slate-200 px-5 py-3.5 hover:bg-slate-50">
                    <Initials t={(m.authorName || "?").split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase()} />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-sm font-semibold text-slate-900">{m.ticketTitle}</span>
                      <span className="truncate text-[13px] text-slate-700">{m.body || (m.kind === "approve" ? "Accepted." : "No message.")}</span>
                      <span className="text-xs text-slate-500">{m.authorName}{m.authorLabel ? ` · ${m.authorLabel}` : ""}</span>
                    </div>
                    <div className="flex flex-col items-end gap-1.5"><RequestBadge status={m.ticketStatus as RequestStatus} /><span className="text-xs text-slate-500">{shortDateTime(m.createdAt)}</span></div>
                  </Link>
                ))}
                {replies && replies.length === 0 && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">No replies on your tickets yet.</p>}
                {!replies && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">Loading...</p>}
              </Card>
              <Card className="overflow-hidden">
                <CardHead title="Notifications" count={`${unread.filter(Boolean).length} new`}
                  action={<button onClick={() => setUnread(unread.map(() => false))} className="text-[13px] font-medium text-bssc-purple">Mark all as read</button>} />
                {d.member.notifications.map((n, i) => (
                  <div key={n.title} className="flex items-center gap-3 border-t border-slate-200 px-5 py-3.5">
                    <span className={cn("size-2 rounded-full", unread[i] ? "bg-bssc-purple" : "bg-slate-300")} />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className={cn("text-sm text-slate-900", unread[i] ? "font-semibold" : "font-medium")}>{n.title}</span>
                      <span className="text-[13px] text-slate-500">{n.text}</span>
                    </div>
                    <span className="text-xs text-slate-500">{n.time}</span>
                  </div>
                ))}
              </Card>
            </>
          )}
        </div>
        <div className="w-full shrink-0 xl:w-[400px]"><DeadlineCalendar /></div>
      </div>
    </Page>
  );
}
