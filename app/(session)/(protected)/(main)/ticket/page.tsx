"use client";

import Link from "next/link";
import { useState } from "react";
import { useDemo } from "@/context/demo.context";
import { TEAM_NAME, TicketStatus, fmtDate, ticketStatusLabel } from "@/lib/demo";
import { cn } from "@/lib/utils";
import { LinkBtn, Page, PageHeader, Pills, Row, Table, TicketBadge } from "@/components/protected/demo/ui";

type F = "all" | TicketStatus;
type Scope = "all" | "event" | "general";
const COLS = "1fr 130px 210px 140px 110px 110px 120px";

export default function TicketPage() {
  const { tickets, events, can, role, user } = useDemo();
  const [f, setF] = useState<F>("all");
  const [scope, setScope] = useState<Scope>("all");

  const team = user?.team ? `Team ${TEAM_NAME[user.team] ?? user.team}` : null;
  const mineT = (t: (typeof tickets)[number]) => !!user && (t.owner === team || t.owner === user.name || (!!t.sendTo && t.sendTo === user.division && (user.role === "manager" || user.role === "vice-manager")) || t.createdBy === user.id);
  const visible = tickets.filter((t) => (t.inList !== false && can("ticket.view_all")) || mineT(t));
  const scoped = visible.filter((t) => scope === "all" || (scope === "event" ? t.kind === "event" : t.kind === "general"));
  const count = (s: F) => (s === "all" ? scoped.length : scoped.filter((t) => t.status === s).length);
  const rows = scoped.filter((t) => f === "all" || t.status === f);
  void role;

  return (
    <Page>
      <PageHeader title="Ticket" description="Approval requests to Excom, a manager or a vice manager, inside an event or sent in general"
        action={<LinkBtn href="/ticket/new" variant="primary" plus>New ticket</LinkBtn>} />
      <div className="flex items-center justify-between">
        <Pills items={(["all", "pending", "revision", "completed", "failed"] as F[]).map((k) => ({ key: k, label: k === "all" ? "All" : ticketStatusLabel[k], count: count(k) }))} value={f} onChange={setF} />
        <div className="flex gap-0.5 rounded-lg bg-slate-100 p-[3px]">
          {([["all", "All tickets"], ["event", "Event tickets"], ["general", "General"]] as [Scope, string][]).map(([k, l]) => (
            <button key={k} onClick={() => setScope(k)} className={cn("rounded-md px-3 py-1.5 text-[13px] font-medium", scope === k ? "bg-white text-slate-900" : "text-slate-500")}>{l}</button>
          ))}
        </div>
      </div>
      <Table cols={COLS} head={["Title", "Type", "Event / Division", "Owner", "Status", "Deadline", "Updated"]}>
        {rows.map((t) => {
          const ev = events.find((e) => e.id === t.eventId);
          return (
            <Row key={t.id} cols={COLS}>
              <Link href={`/ticket/${t.id}`} className="text-sm font-semibold text-slate-900 hover:text-bssc-purple">{t.title}</Link>
              <span>{t.type}</span>
              <span>{ev ? (t.division ? `${ev.title} / ${t.division}` : ev.title) : "General"}</span>
              <span>{t.owner}</span>
              <span><TicketBadge status={t.status} /></span>
              <span>{t.deadline ? fmtDate(t.deadline, false) : "None"}</span>
              <span>{t.updated}</span>
            </Row>
          );
        })}
        {!rows.length && <div className="py-8 text-center text-sm text-slate-500">No tickets.</div>}
      </Table>
    </Page>
  );
}
