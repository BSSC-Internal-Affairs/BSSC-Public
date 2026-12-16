"use client";

import { useState } from "react";
import { Check, Lock, Inbox, Send } from "lucide-react";
import { Badge, Btn, Card, LinkBtn } from "@/components/protected/demo/ui";
import { updateTask } from "@/service/eventtask.service";
import { EventTask } from "@/model/eventtask";
import { hMark } from "@/components/protected/event/live-timeline";
import { cn } from "@/lib/utils";

const TARGET: Record<string, string> = { excom: "EXCOM", "sso-bsq": "SSO BSQ", tfi: "TFI", "design-team": "Design Revision Team", "design-revision": "Team Design Revision", soa: "SOA" };
const DAY = 86_400_000;
const toDay = (d: string) => new Date(`${d}T00:00:00`);
const today = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
const daysLeft = (d: string) => Math.round((toDay(d).getTime() - today().getTime()) / DAY);
const fmt = (d: string) => toDay(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const relative = (n: number) => (n === 0 ? "today" : n > 0 ? `in ${n}d` : `${-n}d late`);
const byDate = (a: EventTask, b: EventTask) => (a.deadline || "9999").localeCompare(b.deadline || "9999");

type Item = { task: EventTask; kind: "review" | "forward"; ready: boolean };

// EXCOM BSSC only: the tickets of one event that wait for its decision, as a checklist.
export function ExcomTodo({ eventId, tasks, start, end, locked, reload }: { eventId: string; tasks: EventTask[]; start: string; end: string; locked: boolean; reload: () => Promise<void> }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const all = tasks.filter((t) => t.committeeId === null);
  const groupName = (t: EventTask) => t.group || "Other";

  const items: Item[] = [];
  for (const t of all) {
    if (t.optional) continue;
    if (t.step === "send" && t.requestStatus === "submitted") items.push({ task: t, kind: "review", ready: true });
    // Sending to SSO BSQ / TFI is done by the event Secretary (PM and Treasurer too) in the Tasks tab, not by EXCOM.
    if (false as boolean && t.step === "forward") {
      const send = all.find((x) => x.step === "send" && groupName(x) === groupName(t));
      const ready = (send ? send.status === "done" : true) && !all.some((x) => x.step === "forward" && groupName(x) === groupName(t) && x.id !== t.id && byDate(x, t) < 0 && x.status !== "done");
      items.push({ task: t, kind: "forward", ready });
    }
  }
  const open = items.filter((i) => i.task.status !== "done" || i.kind === "review").sort((a, b) => Number(b.ready) - Number(a.ready) || byDate(a.task, b.task));
  const done = items.filter((i) => i.kind === "forward" && i.task.status === "done").sort((a, b) => byDate(a.task, b.task));
  const actionable = open.filter((i) => i.ready && i.task.status !== "progress").length;

  const setStatus = (t: EventTask, status: EventTask["status"]) => {
    setError(""); setBusy(t.id);
    void (async () => {
      try { await updateTask(eventId, t.id, { status }); await reload(); }
      catch (e) { setError(e instanceof Error ? e.message : "Could not update this to-do."); }
      finally { setBusy(""); }
    })();
  };

  // The documents the PM sent for this group stay listed (and checked) so EXCOM knows what to attach to the email.
  // Short names for the checklist: "Rundown" and "Denah / Layout" without the helper text in brackets.
  const shortTitle = (x: string) => (/^rundown/i.test(x) ? "Rundown" : /^denah/i.test(x) ? "Denah / Layout" : x);
  const docsOf = (t: EventTask) => {
    const g = all.filter((x) => x.step === "doc" && groupName(x) === groupName(t) && (!x.optional || x.files.length > 0) && !x.directTo);
    // A group can have several forward steps (LPJ, then After Movie / Event Recap): each lists only its own documents.
    const AFTER = /after movie|event recap/i;
    if (AFTER.test(t.title)) { const a = g.filter((x) => AFTER.test(x.title)); return a.length ? a : g; }
    return g.filter((x) => !AFTER.test(x.title));
  };
  const sentIn = (t: EventTask) => ["submitted", "approved"].includes(all.find((x) => x.step === "send" && groupName(x) === groupName(t))?.requestStatus ?? "");

  const row = ({ task: t, kind, ready }: Item) => {
    const target = TARGET[t.target] ?? t.target;
    const n = t.deadline ? daysLeft(t.deadline) : null;
    const isDone = kind === "forward" && t.status === "done"; // approved by SSO / TFI
    const isSent = kind === "forward" && t.status === "progress"; // emailed, waiting for approval
    const late = n !== null && n < 0 && !isDone && !isSent && ready;
    const docs = docsOf(t);
    const canCheck = kind === "forward" && !locked && (ready || isDone || isSent);
    return (
      <li key={t.id} className="flex flex-wrap items-start gap-3 border-t border-slate-100 px-5 py-3.5 first:border-0">
        {kind === "forward" ? (
          <button type="button" role="checkbox" aria-checked={isSent || isDone} aria-label={isSent || isDone ? "Mark as not sent" : "Mark as sent"} disabled={!canCheck || busy === t.id}
            title={isSent || isDone ? "Sent by email. Click to undo." : "Check when the email has been sent"}
            onClick={() => setStatus(t, isSent || isDone ? "todo" : "progress")}
            className={cn("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border transition",
              isDone ? "border-[#6E8F19] bg-[#6E8F19] text-white" : isSent ? "border-[#F4B344] bg-[#F4B344] text-white" : "border-slate-300 bg-white text-transparent hover:border-bssc-purple", !canCheck && "cursor-not-allowed opacity-50")}>
            <Check className="size-3.5" />
          </button>
        ) : (
          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border border-[#F4B344] bg-[#FDF1D8] text-[#9A6410]"><Send className="size-3" /></span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={cn("text-sm font-medium", isDone ? "text-slate-400 line-through" : "text-slate-900")}>
              {kind === "review" ? `Review ${groupName(t)} ticket` : t.title}
            </span>
            {kind === "review" ? <Badge tone="yellow">Waiting for your review</Badge> : target && <Badge tone="purple">{target}</Badge>}
            {isSent && <Badge tone="yellow">Sent, waiting for {target} approval</Badge>}
            {isDone && <Badge tone="green">Approved by {target}</Badge>}
            {late && <Badge tone="red">Overdue</Badge>}
          </div>
          <span className="text-xs text-slate-500">
            {t.deadline ? <>{kind === "review" ? "Send by" : "Email on"} <b className="font-medium text-slate-700">{fmt(t.deadline)}</b>{hMark(t.deadline, t.phase, start, end) && ` (${hMark(t.deadline, t.phase, start, end)})`}{!isDone && n !== null && ` · ${relative(n)}`}</> : "No fixed deadline"}
            {t.approveBy && !isDone && <> · approval expected by {fmt(t.approveBy)}</>}
          </span>
          {kind === "forward" && !isDone && !isSent && (
            <span className="text-xs text-slate-400">{ready ? `Email it directly to ${target}, then check the box. Approval comes after ${target} replies.` : "Waiting for the earlier approval first."}</span>
          )}
          {docs.length > 0 && (
            <ul className="mt-1 flex flex-col gap-1 rounded-lg bg-slate-50 px-3 py-2">
              {docs.map((d) => {
                const have = d.files.length > 0 || d.status === "done" || (sentIn(d) && !d.optional);
                return (
                  <li key={d.id} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
                    <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-full text-white", have ? "bg-[#6E8F19]" : "border border-slate-300")}>{have && <Check className="size-2.5" />}</span>
                    <span className="font-medium text-slate-700">{shortTitle(d.title)}</span>
                    {d.files.map((f) => f.kind === "link" && f.url
                      ? <a key={f.id} href={f.url} target="_blank" rel="noopener noreferrer" className="truncate text-bssc-purple hover:underline">{f.name}</a>
                      : <span key={f.id} className="truncate text-slate-500">{f.name}</span>)}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {isSent && !locked && (
          <Btn variant="primary" className="shrink-0" disabled={busy === t.id} onClick={() => setStatus(t, "done")}>Mark approved by {target}</Btn>
        )}
        {isDone && !locked && (
          <button type="button" disabled={busy === t.id} onClick={() => setStatus(t, "progress")} className="shrink-0 text-xs text-slate-400 hover:text-slate-700">Undo approval</button>
        )}
        {kind === "review" && t.requestId && <LinkBtn href={`/dashboard/ticket/${t.requestId}`} variant="primary" className="shrink-0">Open ticket</LinkBtn>}
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex items-center gap-3 px-5 py-3.5">
        <Lock className="size-5 shrink-0 text-bssc-purple" />
        <div className="text-sm text-slate-700">
          <b className="font-semibold text-slate-900">EXCOM to-do</b> · {actionable > 0 ? `${actionable} item${actionable === 1 ? "" : "s"} to act on now` : "nothing to act on right now"}
          <span className="text-slate-500"> · locked: only EXCOM can see this tab</span>
        </div>
      </Card>
      {error && <div role="alert" className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">To do ({open.length})</div>
        <ul>{open.map(row)}</ul>
        {open.length === 0 && <p className="flex items-center gap-2 px-5 py-4 text-sm text-slate-500"><Inbox className="size-4" />Nothing left for EXCOM on this event.</p>}
      </Card>
      {done.length > 0 && (
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">Done ({done.length})</div>
          <ul>{done.map(row)}</ul>
        </Card>
      )}
    </div>
  );
}
