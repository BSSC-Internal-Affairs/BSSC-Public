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
import { RequestActivity, listActivity, listRequests } from "@/service/request.service";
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
  const excom = has("ticket.review_all") || has("ticket.review_division");
  // Real ticket numbers: status counts over what this user can see, and the review queue.
  const [stats, setStats] = useState<RequestPage["counts"] | null>(null);
  const [queue, setQueue] = useState<RequestPage["items"]>([]);
  useEffect(() => {
    listRequests({ limit: 1 }).then((p) => setStats(p.counts)).catch(() => setStats({}));
  }, []);
  useEffect(() => {
    if (!excom) return;
    listRequests({ box: "review", status: "submitted", limit: 5 }).then((p) => setQueue(p.items)).catch(() => setQueue([]));
  }, [excom]);
  // EXCOM: documents EXCOM has to send on to SSO BSQ, with their deadlines.
  const [forwards, setForwards] = useState<ForwardItem[]>([]);
  const canForward = has("event.manage");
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
  const initials = (user?.name ?? "AD").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <Page>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-[22px] leading-7 font-bold break-words text-slate-900 sm:text-[28px] sm:leading-[34px]">{excom ? "Excom dashboard" : "Dashboard"}</h1>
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
              {canForward && (
                <Card className="overflow-hidden">
                  <CardHead title="EXCOM to send" count={forwards.length ? `${forwards.filter((f) => f.ready).length} ready` : undefined} action={<ViewAll href="/dashboard/event" />} />
                  {forwards.slice(0, 6).map((f) => {
                    const days = f.deadline ? Math.round((new Date(`${f.deadline}T00:00:00`).getTime() - new Date(new Date().toDateString()).getTime()) / 86_400_000) : null;
                    return (
                      <Link key={f.taskId} href={`/dashboard/event/${f.eventId}`} className="flex items-center gap-3 border-t border-slate-200 px-5 py-3.5 hover:bg-slate-50">
                        <span className={cn("size-2 shrink-0 rounded-full", f.status === "progress" ? "bg-[#F4B344]" : f.ready ? "bg-bssc-purple" : "bg-slate-300")} />
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="truncate text-sm font-semibold text-slate-900">{f.group} · {f.eventName}</span>
                          <span className="text-[13px] text-slate-500">
                            {(() => { const to = f.target === "tfi" ? "TFI" : "SSO BSQ"; return f.status === "progress" ? `Sent, waiting for ${to} approval` : f.ready ? `Ready to send to ${to}` : "Waiting for earlier approval first"; })()}
                          </span>
                        </div>
                        {f.deadline && (
                          <span className={cn("text-right text-xs", days !== null && days < 0 && f.status === "todo" ? "font-medium text-red-600" : "text-slate-500")}>
                            {new Date(`${f.deadline}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                            {days !== null && f.status === "todo" && <><br />{days < 0 ? `${-days}d late` : days === 0 ? "today" : `in ${days}d`}</>}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                  {forwards.length === 0 && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">Nothing for EXCOM to send to SSO BSQ or TFI.</p>}
                </Card>
              )}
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
