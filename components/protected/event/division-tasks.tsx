"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Mail, Send, X } from "lucide-react";
import { Badge, Btn, Pills } from "@/components/protected/demo/ui";
import { RequestBadge } from "@/components/protected/ticket/request-ui";
import { EmailGuide } from "@/components/protected/event/email-guide";
import { TaskAttachments } from "@/components/protected/event/task-attachments";
import { requestError } from "@/service/request.service";
import { EventTask, TaskPhase, TaskStatus } from "@/model/eventtask";
import { createTask, deleteTask, sendToExcom, updateTask } from "@/service/eventtask.service";
import { cn } from "@/lib/utils";

const NEXT: Record<TaskStatus, TaskStatus> = { todo: "progress", progress: "done", done: "todo" };
const LABEL: Record<TaskStatus, string> = { todo: "To do", progress: "In progress", done: "Done" };
const PHASE: Record<TaskPhase, string> = { before: "Before event", after: "After event" };

// To-do list of one division, split in Before event / After event. Document items need an attached file or link before they can be Done.
export function DivisionTasks({ eventId, eventName, committeeId, tasks, canUpdate, canEdit, locked, reload, start = "", end = "", dates, senderName = "", senderRole = "" }: {
  eventId: string; eventName: string; committeeId: string; tasks: EventTask[]; canUpdate: boolean; canEdit: boolean; locked: boolean;
  reload: () => Promise<void>; start?: string; end?: string; dates?: string[]; senderName?: string; senderRole?: string;
}) {
  const [phase, setPhase] = useState<TaskPhase>("before");
  const [guideId, setGuideId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [title, setTitle] = useState("");
  const [needsFile, setNeedsFile] = useState(false);
  const router = useRouter();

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

  // Design approval: one ticket to Team Design Revision holding every document of this phase.
  const docsFor = (t: EventTask) => mine.filter((x) => x.phase === t.phase && x.step === "" && x.needsFile);
  const missingFor = (t: EventTask) => docsFor(t).filter((x) => !x.optional && x.files.length === 0).map((x) => x.title);
  // No dialog: the draft ticket is created with a ready-made request letter and opened right away.
  const send = (task: EventTask) => {
    setError(""); setBusy(task.id);
    void (async () => {
      try {
        const r = await sendToExcom(eventId, task.id, { title: "", message: "" });
        router.push(`/dashboard/ticket/${r.ticketId}`);
        return;
      } catch (e) {
        setError(requestError(e, "Could not create the request to Team Design Revision."));
      }
      setBusy("");
      await reload().catch(() => {});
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
            <p className="text-xs text-slate-500">Every design (poster, banner, social media, and so on) needs Team Design Revision approval. Attach the designs above (.pdf, or a link for Canva and videos), then anyone in Pubdoc & AnD sends them in one ticket.</p>
            {t.requestId && (
              <Link href={`/dashboard/ticket/${t.requestId}`} className="w-fit text-xs font-medium text-bssc-purple hover:underline">
                {t.requestStatus === "revision" ? "Team Design Revision asked for a revision: open the ticket" : t.requestStatus === "draft" ? "Open the draft ticket" : "Open ticket"}
              </Link>
            )}
            {!t.requestStatus && !t.canUpdate && <p className="text-xs text-slate-400">Only Pubdoc & AnD members and the event leads can send this.</p>}
                {canSend && (
              <div className="flex flex-wrap items-center gap-2">
                <Btn variant="primary" disabled={busy === t.id || absent.length > 0}
                  onClick={() => send(t)}>
                  {t.requestStatus === "rejected" ? "Send again" : "Send to Team Design Revision"}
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
                    {t.directTo && (
                      <button type="button" onClick={() => setGuideId(t.id)} className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#CDBBE3] bg-[#F3EEF9] px-3 py-1.5 text-xs font-medium text-bssc-purple hover:bg-[#EDE7F6]">
                        <Mail className="size-3.5" />Email guide for {t.directTo}
                      </button>
                    )}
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
      {(() => {
        const g = mine.find((t) => t.id === guideId);
        return g && g.directTo ? (
          <EmailGuide task={g} to={g.directTo} eventName={eventName} start={start} end={end} dates={dates} senderName={senderName} senderRole={senderRole}
            canMark={writable(g)} busy={busy === g.id} onMark={(done) => run(g.id, () => updateTask(eventId, g.id, { status: done ? "done" : "todo" }))} onClose={() => setGuideId("")} />
        ) : null;
      })()}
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
