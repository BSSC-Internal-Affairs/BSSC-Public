"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarClock, Send, X } from "lucide-react";
import { Badge, Btn, Card, Field, Pills, inputCls } from "@/components/protected/demo/ui";
import { TaskAttachments } from "@/components/protected/event/task-attachments";
import { RequestBadge } from "@/components/protected/ticket/request-ui";
import { requestError } from "@/service/request.service";
import { EventTask, TaskPhase } from "@/model/eventtask";
import { createTask, deleteTask, sendToExcom, updateTask } from "@/service/eventtask.service";
import { TEAM_NAME } from "@/lib/demo";
import { cn } from "@/lib/utils";

const TARGET: Record<string, string> = {
  excom: "EXCOM", "sso-bsq": "SSO BSQ", tfi: "TFI", "design-team": "Design Revision Team", soa: "SOA",
};
const PHASE: Record<TaskPhase, string> = { before: "Before event", after: "After event" };
const DIVISION = Object.fromEntries(Object.values(TEAM_NAME).map((n) => [n.toLowerCase(), n]));
const HELPER: Record<string, string> = { pm: "PM", secretary: "Secretary", treasurer: "Treasurer" };
const helperLabel = (h: string) => HELPER[h] ?? DIVISION[h.replace("division:", "")] ?? h;
const DAY = 86_400_000;

const toDay = (d: string) => new Date(`${d}T00:00:00`);
const fmt = (d: string) => toDay(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const today = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
const daysLeft = (d: string) => Math.round((toDay(d).getTime() - today().getTime()) / DAY);
const relative = (n: number) => (n === 0 ? "today" : n > 0 ? `in ${n} day${n === 1 ? "" : "s"}` : `${-n} day${n === -1 ? "" : "s"} late`);
const byDate = (a: EventTask, b: EventTask) => (a.deadline || "9999").localeCompare(b.deadline || "9999");

// Event paperwork: documents to prepare, sent to EXCOM as a ticket, then forwarded by EXCOM to SSO BSQ.
export function EventSubmissions({ eventId, eventName, tasks, start, end, canEdit, isExcom, locked, reload }: {
  eventId: string; eventName: string; tasks: EventTask[]; start: string; end: string; canEdit: boolean; isExcom: boolean; locked: boolean;
  reload: () => Promise<void>;
}) {
  const [phase, setPhase] = useState<TaskPhase>("before");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [form, setForm] = useState({ open: false, title: "", deadline: "", target: "" });
  const [sending, setSending] = useState<{ task: EventTask; title: string; message: string } | null>(null);
  const [draftTicket, setDraftTicket] = useState("");

  const all = tasks.filter((t) => t.committeeId === null);
  const groupName = (t: EventTask) => t.group || "Other";
  const hDay = (t: EventTask) => {
    const base = t.phase === "after" ? end : start;
    if (!t.deadline || !base) return "";
    const n = Math.round((toDay(t.deadline).getTime() - toDay(base).getTime()) / DAY);
    return n === 0 ? "H" : n < 0 ? `H${n}` : `H+${n}`;
  };
  const docsOf = (g: string) => all.filter((t) => t.step === "doc" && groupName(t) === g);
  const missingDocs = (g: string) => docsOf(g).filter((t) => !t.optional && t.files.length === 0).map((t) => t.title);
  const sendOf = (g: string) => all.find((t) => t.step === "send" && groupName(t) === g);
  const visibleOpen = (t: EventTask) => t.status !== "done" && !t.optional && !!t.deadline && (t.step !== "forward" || isExcom);
  const next = all.filter(visibleOpen).sort(byDate)[0];

  const run = (key: string, fn: () => Promise<unknown>) => {
    setError(""); setBusy(key);
    void (async () => {
      try { await fn(); await reload(); }
      catch (e) { setError(requestError(e, "Could not save the change.")); }
      finally { setBusy(""); }
    })();
  };
  const setStatus = (t: EventTask, status: EventTask["status"]) => run(t.id, () => updateTask(eventId, t.id, { status }));

  const send = () => {
    if (!sending) return;
    const { task, title, message } = sending;
    setError(""); setDraftTicket(""); setBusy(task.id);
    void (async () => {
      try { await sendToExcom(eventId, task.id, { title, message }); setSending(null); }
      catch (e) {
        const data = (e as { response?: { data?: { ticketId?: string } } }).response?.data;
        if (data?.ticketId) { setDraftTicket(data.ticketId); setSending(null); }
        setError(requestError(e, "Could not send to EXCOM."));
      }
      finally { setBusy(""); await reload().catch(() => {}); }
    })();
  };

  const counted = (p: TaskPhase) => all.filter((t) => t.phase === p && !t.optional && t.step !== "forward");
  const count = (p: TaskPhase) => `${counted(p).filter((t) => t.status === "done").length}/${counted(p).length}`;
  const list = all.filter((t) => t.phase === phase);
  const groups = Array.from(new Set(list.map(groupName)))
    .map((g) => ({ name: g, items: list.filter((t) => groupName(t) === g) }))
    .map((g) => ({ ...g, optional: g.items.every((t) => t.optional || t.step === "forward") }))
    .sort((a, b) => Number(a.optional) - Number(b.optional) || byDate([...a.items].sort(byDate)[0], [...b.items].sort(byDate)[0]));

  const due = (t: EventTask, verb: string) => (
    <span className="text-xs text-slate-500">
      {t.deadline
        ? <>{verb} <b className="font-medium text-slate-700">{fmt(t.deadline)}</b>{hDay(t) && ` (${hDay(t)})`}{t.status !== "done" && ` · ${relative(daysLeft(t.deadline))}`}</>
        : "No fixed deadline"}
      {t.approveBy && t.status !== "done" && <> · approval expected by {fmt(t.approveBy)}</>}
    </span>
  );
  const late = (t: EventTask) => t.status === "todo" && !!t.deadline && daysLeft(t.deadline) < 0;

  return (
    <div className="flex flex-col gap-4">
      {next && (
        <Card className="flex items-center gap-3 border-[#F4B344]/40 bg-[#FFFAF0] px-5 py-3.5">
          <CalendarClock className="size-5 shrink-0 text-[#9A6410]" />
          <div className="min-w-0 text-sm">
            <span className="font-semibold text-slate-900">Next: {next.title}</span>
            <span className="text-slate-600"> · {groupName(next)} · due {fmt(next.deadline)} ({relative(daysLeft(next.deadline))})</span>
          </div>
        </Card>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Pills items={(["before", "after"] as TaskPhase[]).map((p) => ({ key: p, label: `${PHASE[p]} · ${count(p)}` }))} value={phase} onChange={setPhase} />
        {canEdit && !locked && <Btn plus onClick={() => setForm({ open: !form.open, title: "", deadline: "", target: "" })}>Add task</Btn>}
      </div>
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}{draftTicket && <> <Link href={`/dashboard/ticket/${draftTicket}`} className="font-medium underline">Open the draft ticket</Link></>}
        </p>
      )}
      {form.open && (
        <Card className="flex flex-col gap-2 p-4">
          <input className={inputCls} placeholder={`Task (${PHASE[phase].toLowerCase()})`} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div className="flex flex-wrap gap-2">
            <input className={cn(inputCls, "w-auto")} placeholder="Sent to (optional)" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
            <input type="date" className={cn(inputCls, "w-auto")} value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            <Btn variant="primary" disabled={!form.title.trim() || busy === "new"} onClick={() => run("new", async () => {
              await createTask(eventId, { committeeId: "", phase, title: form.title.trim(), needsFile: true, deadline: form.deadline, target: form.target.trim() });
              setForm({ open: false, title: "", deadline: "", target: "" });
            })}>Add</Btn>
          </div>
        </Card>
      )}

      {groups.map((g) => {
        const docs = g.items.filter((t) => t.step === "doc").sort((a, b) => Number(a.optional) - Number(b.optional));
        const steps = g.items.filter((t) => t.step !== "doc").sort((a, b) => byDate(a, b) || (a.step === "send" ? -1 : 1));
        const docsDone = docs.filter((t) => !t.optional && t.files.length > 0).length;
        const docsNeeded = docs.filter((t) => !t.optional).length;
        return (
          <Card key={g.name} className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900">{g.name}</span>
                {g.optional && <Badge tone="slate">If needed</Badge>}
              </div>
              {!!docsNeeded && <span className="text-xs text-slate-500">{docsDone}/{docsNeeded} documents ready</span>}
            </div>

            {!!docs.length && (
              <div className="flex flex-col px-5 py-2">
                <div className="pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">Documents</div>
                {docs.map((t) => {
                  const ready = t.files.length > 0;
                  return (
                    <div key={t.id} className="flex items-start gap-3 border-b border-slate-100 py-2.5 last:border-0">
                      <span className={cn("mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full border-2 text-[10px] text-white", ready ? "border-[#6E8F19] bg-[#6E8F19]" : "border-slate-300")}>{ready && "✓"}</span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm text-slate-900">{t.title}</span>
                          {t.optional && <Badge tone="slate">Optional</Badge>}
                          {!ready && !t.optional && late(t) && <Badge tone="red">Overdue</Badge>}
                        </div>
                        <span className="text-xs text-slate-500">
                          By {t.helpers.map(helperLabel).join(" · ")}{t.deadline && <> · needed by {fmt(t.deadline)}{hDay(t) && ` (${hDay(t)})`}</>}
                        </span>
                        <TaskAttachments eventId={eventId} task={t} writable={t.canUpdate} busy={busy === t.id} run={run} onError={setError} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!!steps.length && (
              <div className="flex flex-col border-t border-slate-100 bg-slate-50/60 px-5 py-2">
                <div className="pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">Submission</div>
                {steps.map((t) => {
                  const target = TARGET[t.target] ?? t.target;
                  const sendStep = sendOf(g.name);
                  // EXCOM steps follow each other: the ticket must be approved, and an earlier TFI step comes before SSO BSQ.
                  const ready = t.step !== "forward" ? true
                    : (sendStep ? sendStep.status === "done" : true) && !g.items.some((x) => x.step === "forward" && x.id !== t.id && byDate(x, t) < 0 && x.status !== "done");
                  return (
                    <div key={t.id} className="flex flex-wrap items-start gap-3 border-b border-slate-100 py-3 last:border-0">
                      <span className={cn("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full",
                        t.status === "done" ? "bg-[#6E8F19] text-white" : t.status === "progress" ? "bg-[#FDF1D8] text-[#9A6410]" : "bg-white text-slate-400 ring-1 ring-slate-200")}>
                        {t.status === "done" ? <span className="text-xs">✓</span> : <Send className="size-3.5" />}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-medium text-slate-900">{t.title}</span>
                          {t.step === "forward" && <Badge tone="violet">EXCOM task</Badge>}
                          {target && t.step === "forward" && <Badge tone="purple">{target}</Badge>}
                          {target && t.step === "manual" && <Badge tone="purple">{target}</Badge>}
                          {t.step === "send" && t.requestStatus && <RequestBadge status={t.requestStatus === "draft" ? "draft" : t.requestStatus} />}
                          {t.step !== "send" && t.status === "progress" && <Badge tone="yellow">Sent, waiting approval</Badge>}
                          {t.step !== "send" && t.status === "done" && <Badge tone="green">Approved</Badge>}
                          {late(t) && (t.step !== "forward" || ready) && <Badge tone="red">Overdue</Badge>}
                        </div>
                        {due(t, t.step === "forward" ? "EXCOM sends by" : "Send by")}
                        {t.step === "send" && t.requestId && (
                          <Link href={`/dashboard/ticket/${t.requestId}`} className="w-fit text-xs font-medium text-bssc-purple hover:underline">
                            {t.requestStatus === "revision" ? "EXCOM asked for a revision: open the ticket" : t.requestStatus === "draft" ? "Open the draft ticket" : "Open ticket"}
                          </Link>
                        )}
                        {t.step === "forward" && !ready && <span className="text-xs text-slate-400">Starts after EXCOM approves the {g.name.toLowerCase()}{target === "SSO BSQ" && g.items.some((x) => x.target === "tfi") ? " and TFI has approved it" : ""}.</span>}
                        {t.step === "manual" && <TaskAttachments eventId={eventId} task={t} writable={t.canUpdate} busy={busy === t.id} run={run} onError={setError} />}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        {t.step === "send" && t.canUpdate && (!t.requestStatus || t.requestStatus === "rejected") && (
                          <>
                            <Btn variant="primary" disabled={busy === t.id || missingDocs(g.name).length > 0}
                              onClick={() => setSending({ task: t, title: `${g.name} – ${eventName}`, message: "" })}>
                              {t.requestStatus === "rejected" ? "Send again" : "Send to EXCOM"}
                            </Btn>
                            {missingDocs(g.name).length > 0 && <span className="max-w-56 text-right text-[11px] text-slate-400">Missing: {missingDocs(g.name).join(", ")}</span>}
                          </>
                        )}
                        {t.step === "forward" && isExcom && !locked && ready && (
                          t.status === "todo" ? <Btn disabled={busy === t.id} onClick={() => setStatus(t, "progress")}>Mark sent to {target}</Btn>
                            : t.status === "progress" ? <Btn variant="primary" disabled={busy === t.id} onClick={() => setStatus(t, "done")}>Mark approved by {target}</Btn> : null
                        )}
                        {t.step === "manual" && t.canUpdate && (
                          t.status === "todo" ? <Btn disabled={busy === t.id || !t.files.length} onClick={() => setStatus(t, "progress")}>{t.files.length ? "Mark as sent" : "Attach the document first"}</Btn>
                            : t.status === "progress" ? <Btn variant="primary" disabled={busy === t.id} onClick={() => setStatus(t, "done")}>Mark approved</Btn> : null
                        )}
                        {((t.step === "forward" && isExcom) || (t.step === "manual" && t.canUpdate)) && t.status !== "todo" && !locked && (
                          <button type="button" disabled={busy === t.id} onClick={() => setStatus(t, t.status === "done" ? "progress" : "todo")} className="text-xs text-slate-400 hover:text-slate-700">Undo</button>
                        )}
                        {canEdit && !locked && t.custom && (
                          <button type="button" aria-label="Delete task" onClick={() => run(t.id, () => deleteTask(eventId, t.id))} className="text-slate-300 hover:text-red-600"><X className="size-4" /></button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        );
      })}
      {!groups.length && <Card className="p-5 text-sm text-slate-400">Nothing for this phase.</Card>}

      {sending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6" onClick={() => setSending(null)} role="dialog" aria-modal="true" aria-label="Send to EXCOM">
          <div className="flex w-full max-w-lg flex-col gap-4 rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Send {groupName(sending.task)} to EXCOM</h3>
              <p className="mt-1 text-sm text-slate-500">This creates an event ticket for EXCOM with the documents below attached. You follow up on it from the ticket.</p>
            </div>
            <Field label="Ticket title"><input className={inputCls} value={sending.title} onChange={(e) => setSending({ ...sending, title: e.target.value })} /></Field>
            <Field label="Message to EXCOM (optional)">
              <textarea className={cn(inputCls, "min-h-20")} value={sending.message} placeholder="Anything EXCOM should know" onChange={(e) => setSending({ ...sending, message: e.target.value })} />
            </Field>
            <div className="flex flex-col gap-1 rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
              <span className="font-semibold text-slate-700">Included</span>
              {docsOf(groupName(sending.task)).filter((d) => d.files.length).map((d) => (
                <span key={d.id}>{d.title}: {d.files.map((f) => f.name).join(", ")}</span>
              ))}
            </div>
            {sending.task.approveBy && <p className="text-xs text-slate-500">The ticket deadline is set to {fmt(sending.task.approveBy)}, when EXCOM should approve it.</p>}
            <div className="flex justify-end gap-2">
              <Btn onClick={() => setSending(null)}>Cancel</Btn>
              <Btn variant="primary" disabled={!sending.title.trim() || busy === sending.task.id} onClick={send}>Send to EXCOM</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
