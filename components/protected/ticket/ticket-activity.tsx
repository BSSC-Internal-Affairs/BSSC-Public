"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/protected/demo/ui";
import { shortDateTime } from "@/components/protected/ticket/request-ui";
import { RequestActivity, listActivity, requestError } from "@/service/request.service";

const VERB: Record<RequestActivity["kind"], { text: string; dot: string }> = {
  submit: { text: "sent a ticket", dot: "bg-amber-400" },
  comment: { text: "commented on", dot: "bg-slate-400" },
  revision: { text: "requested a revision on", dot: "bg-bssc-purple" },
  approve: { text: "accepted", dot: "bg-[#6E8F19]" },
  reject: { text: "rejected", dot: "bg-red-500" },
};

// Ticket log: latest sends, comments and decisions on the tickets the user can see
// (Excom sees everything, members see their own and what they review).
export function TicketActivity() {
  const [items, setItems] = useState<RequestActivity[] | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => { listActivity(15).then(setItems).catch((e) => setErr(requestError(e, "Failed to load the ticket log."))); }, []);

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between px-5 pt-[18px] pb-3.5">
        <h2 className="text-base font-semibold text-slate-900">Ticket log</h2>
        <Link href="/dashboard/ticket" className="text-[13px] font-medium text-bssc-purple">View all</Link>
      </div>
      {err && <p className="border-t border-slate-200 px-5 py-4 text-sm text-red-600" role="alert">{err}</p>}
      {!items && !err && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">Loading...</p>}
      {items?.length === 0 && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">No ticket activity yet.</p>}
      {items?.map((a) => (
        <Link key={a.id} href={`/dashboard/ticket/${a.ticketId}`} className="flex items-start gap-3 border-t border-slate-200 px-5 py-3.5 hover:bg-slate-50">
          <span className={`mt-1.5 size-2 shrink-0 rounded-full ${VERB[a.kind].dot}`} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-sm text-slate-900">
              <b className="font-semibold">{a.authorName || "Someone"}</b> {VERB[a.kind].text} <b className="font-semibold">{a.ticketTitle}</b>
            </span>
            {a.body && <span className="truncate text-[13px] text-slate-500">{a.body}</span>}
            <span className="text-xs text-slate-500">{a.ticketKind === "event" ? "Event ticket" : "General ticket"}{a.authorLabel ? ` · ${a.authorLabel}` : ""}</span>
          </div>
          <span className="shrink-0 text-xs text-slate-500">{shortDateTime(a.createdAt)}</span>
        </Link>
      ))}
    </Card>
  );
}
