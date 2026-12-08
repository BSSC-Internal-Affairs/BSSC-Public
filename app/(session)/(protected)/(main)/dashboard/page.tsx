"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { seed, TicketStatus } from "@/lib/demo";
import { Card, Page, TicketBadge } from "@/components/protected/demo/ui";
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
  const { can, user, events } = useDemo();
  const excom = can("ticket.review");
  const [unread, setUnread] = useState(d.member.notifications.map((n) => n.unread));
  const left = excom ? d.excom : d.member;
  const initials = (user?.name ?? "AD").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <Page>
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] leading-[34px] font-bold text-slate-900">{excom ? "Excom dashboard" : "Dashboard"}</h1>
          <p className="text-sm text-slate-500">{left.subtitle}</p>
        </div>
        <TopActions />
      </div>

      <div className="grid grid-cols-4 gap-4">
        {d.stats.map((s) => (
          <Card key={s.key} className="flex flex-col gap-2.5 p-5">
            <div className="flex items-center gap-2 text-[13px] font-medium text-slate-500">
              <span className="size-2 rounded-full" style={{ background: s.color }} />{excom ? s.excomLabel : s.label}
            </div>
            <div className="text-[32px] leading-10 font-bold text-slate-900">{s.value}</div>
            <div className="flex gap-1 text-[13px]"><span className="font-semibold" style={{ color: s.color }}>{s.delta}</span><span className="text-slate-500">this week</span></div>
          </Card>
        ))}
      </div>

      <div className="flex items-start gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {excom ? (
            <>
              <Card className="overflow-hidden">
                <CardHead title="Review queue" action={<ViewAll href="/ticket" />} />
                {d.excom.queue.map((q) => (
                  <Link key={q.ticketId} href={`/ticket/${q.ticketId}`} className="flex items-center gap-3.5 border-t border-slate-200 px-5 py-3.5 hover:bg-slate-50">
                    <Initials t={q.initials} />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-sm font-semibold text-slate-900">{q.title}</span>
                      <span className="text-[13px] text-slate-700">{q.meta}</span>
                      <span className="text-xs text-slate-500">{q.type}</span>
                    </div>
                    <div className="flex flex-col items-end gap-1.5"><TicketBadge status="pending" /><span className="text-xs text-slate-500">{q.time}</span></div>
                  </Link>
                ))}
              </Card>
              <Card className="overflow-hidden">
                <CardHead title="Active events" count="4 active" action={<ViewAll href="/event" />} />
                {d.excom.activeEvents.map((e) => (
                  <Link key={e.eventId} href={events.some((x) => x.id === e.eventId) ? `/event/${e.eventId}` : "/event"} className="flex items-center gap-3 border-t border-slate-200 px-5 py-3.5 hover:bg-slate-50">
                    <span className="size-2 rounded-full bg-bssc-purple" />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-sm font-semibold text-slate-900">{e.title}</span>
                      <span className="text-[13px] text-slate-500">{e.meta}</span>
                    </div>
                    <span className="text-xs text-slate-500">{e.due}</span>
                  </Link>
                ))}
              </Card>
            </>
          ) : (
            <>
              <Card className="overflow-hidden">
                <CardHead title="Recent messages" action={<ViewAll href="/ticket" />} />
                {d.member.messages.map((m) => (
                  <Link key={m.ticketId} href={`/ticket/${m.ticketId}`} className="flex items-center gap-3.5 border-t border-slate-200 px-5 py-3.5 hover:bg-slate-50">
                    <Initials t="EX" />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-sm font-semibold text-slate-900">{m.title}</span>
                      <span className="text-[13px] text-slate-700">{m.reply}</span>
                      <span className="text-xs text-slate-500">{m.from}</span>
                    </div>
                    <div className="flex flex-col items-end gap-1.5"><TicketBadge status={m.status as TicketStatus} /><span className="text-xs text-slate-500">{m.time}</span></div>
                  </Link>
                ))}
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
        <div className="w-[400px] shrink-0"><DeadlineCalendar /></div>
      </div>
    </Page>
  );
}
