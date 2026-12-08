"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { ChevronLeft, FileText, Paperclip, Send } from "lucide-react";
import { useState } from "react";
import { useDemo } from "@/context/demo.context";
import { ThreadMessage, TicketStatus, fmtDate, org } from "@/lib/demo";
import { Badge, Btn, Card, Page, TicketBadge } from "@/components/protected/demo/ui";
import { FileOpen } from "@/components/protected/demo/file-preview";
import { cn } from "@/lib/utils";

const taCls = "min-h-[88px] w-full resize-none rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-bssc-purple";

function Chip({ name, size }: { name: string; size?: string }) {
  return (
    <FileOpen name={name} size={size} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 transition hover:border-bssc-purple hover:bg-[#F3EEF9]">
      <FileText className="size-4 text-slate-500" />
      <span className="text-[13px] leading-4 font-medium text-slate-900">{name}</span>
      {size && <span className="text-xs text-slate-500">{size}</span>}
    </FileOpen>
  );
}

export default function TicketDetailPage() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const { tickets, setTickets, events, can, user, role } = useDemo();
  const [reply, setReply] = useState("");
  const [review, setReview] = useState("");
  const t = tickets.find((x) => x.id === ticketId);
  if (!t) notFound();
  const ev = events.find((e) => e.id === t.eventId);
  const team = t.division ? `Team ${t.division}` : "Team";

  function push(msg: Omit<ThreadMessage, "ago">, status?: TicketStatus) {
    setTickets((p) => p.map((x) => (x.id === t!.id ? { ...x, status: status ?? x.status, updated: "just now", thread: [...x.thread, { ...msg, ago: "just now" }] } : x)));
  }
  const sendDiv = org.divisions.find((d) => d.slug === t.sendTo)?.name;
  const isExcomReview = !sendDiv;
  const canReview = can("ticket.review") || (!!user && !!t.sendTo && t.sendTo === user.division && (user.role === "manager" || user.role === "vice-manager"));
  const reviewerLabel = sendDiv ?? "Excom";
  const me = { from: user?.name ?? "Reviewer", label: role?.name ?? "Excom", avatar: (user?.name ?? "EX").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() };
  const open = t.status !== "completed" && t.status !== "failed";
  const decisionTone = (d: string) => (d === "Accepted" ? "green" : d === "Failed" ? "red" : "purple");

  return (
    <Page>
      <div className="flex items-center gap-1.5 text-[13px]">
        <ChevronLeft className="size-4 text-slate-500" />
        <Link href="/ticket" className="font-medium text-slate-500">Ticket</Link>
        <span className="text-slate-400">/</span>
        <span className="font-medium text-slate-900">{t.title}</span>
      </div>
      <div className="flex items-center gap-3">
        <h1 className="text-[28px] leading-[34px] font-bold text-slate-900">{t.title}</h1>
        <TicketBadge status={t.status} />
      </div>

      <div className="flex items-start gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="text-base font-semibold text-slate-900">Description</h2>
            <p className="text-sm leading-[17px] text-slate-700">{t.description || "No description."}</p>
            {t.files.length > 0 && <div className="flex flex-wrap gap-2">{t.files.map((f) => <Chip key={f.name} name={f.name} size={f.size} />)}</div>}
          </Card>

          <Card className="overflow-hidden">
            <div className="px-5 pt-[18px] pb-3.5"><h2 className="text-base font-semibold text-slate-900">Conversation</h2></div>
            {t.thread.map((m, i) => (
              <div key={i} className="flex gap-3 border-t border-slate-200 px-5 py-4">
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-[#593883]", m.decision ? "bg-[#EDE7F6]" : "bg-[#E4DAF1]")}>{m.avatar}</span>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{m.from}</span>
                    <span className={cn("rounded-full px-2 py-0.5 text-[11px] leading-[13px] font-medium", m.decision || m.label === "Excom" ? "bg-[#EDE7F6] text-[#593883]" : "bg-slate-100 text-slate-600")}>{m.label}</span>
                    <span className="text-xs text-slate-500">{m.ago}</span>
                  </div>
                  {m.decision && (
                    <div className="flex items-center gap-1.5 text-[13px] text-slate-500">Decision: <Badge tone={decisionTone(m.decision)}>{m.decision}</Badge></div>
                  )}
                  <p className="text-sm leading-[17px] text-slate-700">{m.text}</p>
                  {m.attach && <div><Chip name={m.attach} /></div>}
                </div>
              </div>
            ))}
            {open && (
              <div className="flex flex-col gap-3 border-t border-slate-200 px-5 pt-4 pb-5">
                <div className="text-[13px] font-semibold text-slate-900">Reply as {team}</div>
                <textarea className={taCls} placeholder="Write your revision notes..." value={reply} onChange={(e) => setReply(e.target.value)} />
                <div className="flex items-center justify-between">
                  <Btn><Paperclip className="size-4" />Attach file</Btn>
                  <Btn variant="primary" disabled={!reply.trim()} onClick={() => { push({ from: "Nama Anggota 1", label: team, avatar: "AM", text: reply.trim() }, "pending"); setReply(""); }}><Send className="size-4" />Send reply and resubmit</Btn>
                </div>
                <p className="text-xs text-slate-500">Anyone in {team} can reply. Resubmitting sets the ticket back to Pending.</p>
              </div>
            )}
          </Card>
        </div>

        <div className="flex w-[360px] shrink-0 flex-col gap-6">
          <Card className="flex flex-col gap-3.5 p-5">
            <h2 className="text-base font-semibold text-slate-900">Details</h2>
            {[["Type", t.type], ["Event", ev?.title ?? "General"], ["Division", t.division || "None"], ["Owner", t.owner], ["Send to", sendDiv ?? "Excom"], ["Deadline", t.deadline ? fmtDate(t.deadline) : "None"], ["Created", fmtDate(t.created)]].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between text-[13px]"><span className="text-slate-500">{k}</span><span className="font-medium text-slate-900">{v}</span></div>
            ))}
          </Card>
          {canReview && open && (
            <div className="flex flex-col gap-3 rounded-xl border border-[#CDBBE3] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">{reviewerLabel} review</h2>
                <span className="rounded-full bg-[#F3EEF9] px-2 py-0.5 text-[11px] leading-[13px] font-medium text-bssc-purple">{isExcomReview ? "Excom only" : `Manager or Vice Manager`}</span>
              </div>
              <textarea className={cn(taCls, "min-h-24")} placeholder="Comment for the team..." value={review} onChange={(e) => setReview(e.target.value)} />
              <div className="flex gap-2">
                <Btn disabled={!review.trim()} onClick={() => { push({ ...me, text: review.trim(), decision: "Revision" }, "revision"); setReview(""); }}>Request revision</Btn>
                <button onClick={() => { push({ ...me, text: review.trim() || "Accepted.", decision: "Accepted" }, "completed"); setReview(""); }}
                  className="inline-flex items-center justify-center rounded-lg bg-[#6E8F19] px-4 py-2.5 text-sm leading-[17px] font-medium text-white hover:brightness-110">Accept</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
