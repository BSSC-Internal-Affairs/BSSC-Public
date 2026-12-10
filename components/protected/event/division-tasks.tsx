"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Send, X } from "lucide-react";
import { Badge, Btn, Field, Pills, inputCls } from "@/components/protected/demo/ui";
import { RequestBadge } from "@/components/protected/ticket/request-ui";
import { TaskAttachments } from "@/components/protected/event/task-attachments";
import { requestError } from "@/service/request.service";
import { EventTask, TaskPhase, TaskStatus } from "@/model/eventtask";
import { createTask, deleteTask, sendToExcom, updateTask } from "@/service/eventtask.service";
import { cn } from "@/lib/utils";

const NEXT: Record<TaskStatus, TaskStatus> = { todo: "progress", progress: "done", done: "todo" };
const LABEL: Record<TaskStatus, string> = { todo: "To do", progress: "In progress", done: "Done" };
const PHASE: Record<TaskPhase, string> = { before: "Before event", after: "After event" };

// To-do list of one division, split in Before event / After event. Document items need an attached file or link before they can be Done.
export function DivisionTasks({ eventId, eventName, committeeId, tasks, canUpdate, canEdit, locked, reload }: {
  eventId: string; eventName: string; committeeId: string; tasks: EventTask[]; canUpdate: boolean; canEdit: boolean; locked: boolean;
  reload: () => Promise<void>;
}) {
  const [phase, setPhase] = useState<TaskPhase>("before");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [title, setTitle] = useState("");
  const [needsFile, setNeedsFile] = useState(false);
  const [sending, setSending] = useState<{ task: EventTask; title: string; message: string } | null>(null);

  const mine = tasks.filter((t) => t.committeeId === committeeId);
  const progress = (p: TaskPhase) => {
    const req = mine.filter((t) => t.phase === p && !t.optional && t.step !== "send"); // the send step follows its ticket, so it is not counted here
    return `${req.filter((t) => t.status === "done").length}/${req.length}`;
  };
  // Required items first, optional ones grouped at the bottom.
  const sends = mine.filter((t) => t.phase === phase && t.step === "send");
  const list = mine.filter((t) => t.phase === phase && t.step !== "send").sort((x, y) => Number(x.optional) - Number(y.optional));
  const required = list.filter((t) => !t.optional);
  const optionalItems = list.filter((t) => t.optional);
  const [showOptional, setShowOptional] = useState<Record<string, boolean>>({});
  // Collapsed by default, but open when something optional already has a file.
  const optionalOpen = showOptional[phase] ?? optionalItems.some((t) => t.files.length > 0);
  const writable = (t: EventTask) => t.canUpdate && !locked; // per item: other divisions may help with some items

  const run = (key: string, fn: () => Promise<unknown>) => {
    setError(""); setBusy(key);
    void (async () => {
      try { await fn(); await reload(); }
      catch (e) { setError(requestError(e, "Could not save the change.")); }
      finally { setBusy(""); }
    })();
  };

  // Design approval: one ticket to External Affairs holding every document of this phase.
  const docsFor = (t: EventTask) => mine.filter((x) => x.phase === t.phase && x.step === "" && x.needsFile);
  const missingFor = (t: EventTask) => docsFor(t).filter((x) => !x.optional && x.files.length === 0).map((x) => x.title);
  const send = () => {
    if (!sending) return;
    const { task, title, message } = sending;
    setError(""); setBusy(task.id);
    void (async () => {
      try { await sendToExcom(eventId, task.id, { title, message }); setSending(null); }
      catch (e) {
        const data = (e as { response?: { data?: { ticketId?: string } } }).response?.data;
        if (data?.ticketId) setSending(null);
        setError(requestError(e, "Could not send to External Affairs."));
      }
      finally { setBusy(""); await reload().catch(() => {}); }
    })();
  };

  const sendCard = (t: EventTask) => {
        const absent = missingFor(t);
        const canSend = writable(t) && (!t.requestStatus || t.requestStatus === "rejected");
        return (
          <div key={t.id} className="mt-3 flex flex-col gap-2 rounded-xl border border-[#E4D9F2] bg-[#F9F6FD] p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <Send className="size-4 text-bssc-purple" />
              <span className="text-sm font-semibold text-slate-900">{t.title}</span>
              {t.requestStatus && <RequestBadge status={t.requestStatus} />}
            </div>
            <p className="text-xs text-slate-500">Every design (poster, banner, social media, and so on) needs External Affairs approval. Attach the designs above (.pdf, or a link for Canva and videos), then the coordinator sends them in one ticket.</p>
            {t.requestId && (
              <Link href={`/dashboard/ticket/${t.requestId}`} className="w-fit text-xs font-medium text-bssc-purple hover:underline">
                {t.requestStatus === "revision" ? "External Affairs asked for a revision: open the ticket" : t.requestStatus === "draft" ? "Open the draft ticket" : "Open ticket"}
              </Link>
            )}
            {!t.requestStatus && !t.canUpdate && <p className="text-xs text-slate-400">Only the division coordinator can send this.</p>}
                {canSend && (
              <div className="flex flex-wrap items-center gap-2">
                <Btn variant="primary" disabled={busy === t.id || absent.length > 0}
                  onClick={() => setSending({ task: t, title: `${PHASE[t.phase]} designs – ${eventName}`, message: "" })}>
                  {t.requestStatus === "rejected" ? "Send again" : "Send to External Affairs"}
                </Btn>
                {absent.length > 0 && <span className="text-[11px] text-slate-400">Missing: {absent.join(", ")}</span>}
              </div>
            )}
          </div>
        );
  };

  const toggle = (t: EventTask) => {
    // An item that needs a file cannot reach Done without one, so from "in progress" a click goes back to "to do".
    const blocked = t.needsFile && t.files.length === 0;
    const next = t.status === "progress" && blocked ? "todo" : NEXT[t.status];
    run(t.id, () => updateTask(eventId, t.id, { status: next }));
  };

  const add = () => {
    const v = title.trim();
    if (!v) return;
    run("new", async () => { await createTask(eventId, { committeeId, phase, title: v, needsFile }); setTitle(""); setNeedsFile(false); });
  };

  const row = (t: EventTask) => {
    const slotMiss = (t.slots ?? []).filter((s) => s.required && !t.files.some((f) => f.name === s.label)).length;
    const missing = t.slots?.length ? slotMiss > 0 : t.needsFile && t.files.length === 0;
    return (
              <div key={t.id} className="flex flex-col">
                <div className="flex items-start gap-2.5 border-b border-slate-100 py-2.5">
                  <button type="button" disabled={!writable(t) || busy === t.id} onClick={() => toggle(t)} aria-label={`Status: ${LABEL[t.status]}`} title={`${LABEL[t.status]}${writable(t) ? (t.status === "progress" && t.needsFile && t.files.length === 0 ? " (click to reset; add a file or link to finish)" : " (click to change)") : ""}`}
                    className={cn("mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full border-2 text-white",
                      t.status === "done" ? "border-[#6E8F19] bg-[#6E8F19]" : t.status === "progress" ? "border-[#F4B344]" : "border-slate-300", !writable(t) && "cursor-default")}>
                    {t.status === "done" && <span className="text-[10px] leading-none">✓</span>}
                    {t.status === "progress" && <span className="size-2 rounded-full bg-[#F4B344]" />}
                  </button>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={cn("text-sm", t.status === "done" ? "text-slate-400 line-through" : "text-slate-900")}>{t.title.replace(/\s*\(optional\)\s*$/i, "")}</span>
                      {t.needsFile && <Badge tone={missing ? "yellow" : "green"}>{t.slots?.length ? (missing ? `${slotMiss} link${slotMiss === 1 ? "" : "s"} missing` : "Links complete") : missing ? (t.linkOnly ? "Link required" : "File required") : (t.linkOnly ? "Link added" : "File attached")}</Badge>}
                    </div>
                    <TaskAttachments eventId={eventId} task={t} writable={writable(t)} busy={busy === t.id} run={run} onError={setError} />
                  </div>
                  {canEdit && !locked && !t.linked && (
                  <button type="button" disabled={busy === t.id} onClick={() => run(t.id, () => updateTask(eventId, t.id, { optional: !t.optional }))}
                    className="mt-0.5 shrink-0 text-xs text-slate-400 hover:text-bssc-purple">{t.optional ? "Make required" : "Make optional"}</button>
                )}
                {canEdit && !locked && t.custom && (
                    <button type="button" aria-label="Delete to-do" onClick={() => run(t.id, () => deleteTask(eventId, t.id))} className="mt-0.5 text-slate-300 hover:text-red-600"><X className="size-4" /></button>
                  )}
                </div>
              </div>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <Pills items={(["before", "after"] as TaskPhase[]).map((p) => ({ key: p, label: `${PHASE[p]} · ${progress(p)}` }))} value={phase} onChange={setPhase} />
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
      <div className="flex flex-col">
        {required.map(row)}
        {optionalItems.length > 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300">
            <button type="button" onClick={() => setShowOptional({ ...showOptional, [phase]: !optionalOpen })} aria-expanded={optionalOpen}
              className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left">
              <span>
                <span className="text-sm font-medium text-slate-700">Optional · {optionalItems.length}</span>
                <span className="block text-xs text-slate-400">Only if this event needs them. Not counted in the progress.</span>
              </span>
              <ChevronDown className={cn("size-4 shrink-0 text-slate-400 transition-transform", optionalOpen && "rotate-180")} />
            </button>
            {optionalOpen && <div className="border-t border-dashed border-slate-200 px-3.5">{optionalItems.map(row)}</div>}
          </div>
        )}
        {!list.length && !sends.length && <span className="py-1 text-sm text-slate-400">No to-dos for this phase.</span>}
        {sends.map(sendCard)}
      </div>
      {sending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6" onClick={() => setSending(null)} role="dialog" aria-modal="true" aria-label="Send to External Affairs">
          <div className="flex w-full max-w-lg flex-col gap-4 rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Send designs to External Affairs</h3>
              <p className="mt-1 text-sm text-slate-500">This creates a ticket for External Affairs with the files below attached. You follow up on it from the ticket.</p>
            </div>
            <Field label="Ticket title"><input className={inputCls} value={sending.title} onChange={(e) => setSending({ ...sending, title: e.target.value })} /></Field>
            <Field label="Message (optional)">
              <textarea className={cn(inputCls, "min-h-20")} value={sending.message} placeholder="Anything External Affairs should know" onChange={(e) => setSending({ ...sending, message: e.target.value })} />
            </Field>
            <div className="flex flex-col gap-1 rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
              <span className="font-semibold text-slate-700">Included</span>
              {docsFor(sending.task).filter((d) => d.files.length).map((d) => <span key={d.id}>{d.title}: {d.files.map((f) => f.name).join(", ")}</span>)}
            </div>
            <div className="flex justify-end gap-2">
              <Btn onClick={() => setSending(null)}>Cancel</Btn>
              <Btn variant="primary" disabled={!sending.title.trim() || busy === sending.task.id} onClick={send}>Send to External Affairs</Btn>
            </div>
          </div>
        </div>
      )}
      {canEdit && !locked && (
        <div className="flex flex-col gap-1.5">
          <input className="w-full rounded-lg border border-dashed border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-bssc-purple"
            placeholder={`Add a ${PHASE[phase].toLowerCase()} to-do and press Enter`} value={title} disabled={busy === "new"}
            onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
          <label className="flex items-center gap-2 text-xs text-slate-500">
            <input type="checkbox" checked={needsFile} onChange={(e) => setNeedsFile(e.target.checked)} />Needs a file or link before it can be Done
          </label>
        </div>
      )}
    </div>
  );
}
