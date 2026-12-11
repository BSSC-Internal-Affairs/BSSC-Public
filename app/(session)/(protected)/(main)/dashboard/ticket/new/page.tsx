"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileText, Paperclip, X } from "lucide-react";
import { RichEditor } from "@/components/protected/ticket/rich-editor";
import { useDemo } from "@/context/demo.context";
import { Btn, Card, Field, LinkBtn, Page, PageHeader, inputCls } from "@/components/protected/demo/ui";
import { fileProblem, sizeLabel } from "@/components/protected/ticket/request-ui";
import { cn } from "@/lib/utils";
import { getEvents } from "@/service/event.service";
import { createRequest, requestError, submitRequest, uploadRequestFile } from "@/service/request.service";
import { Event } from "@/model/event";
import { MAX_FILES, RequestKind, RequestRecipient } from "@/model/request";

const TYPES = {
  event: ["Approval", "Proposal", "ToR", "Partnership proposal", "MoA", "Invitation letter", "LPJ", "LAK", "Question"],
  general: ["Approval", "Sick leave", "Absence", "Question"],
} as const;

function Form() {
  const router = useRouter();
  const q = useSearchParams();
  const { profile, has } = useDemo();
  const [events, setEvents] = useState<Event[]>([]);
  const [kind, setKind] = useState<RequestKind>(q.get("event") ? "event" : "general");
  const [eventId, setEventId] = useState(q.get("event") ?? "");
  const [type, setType] = useState("Approval");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [deadline, setDeadline] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const myDivision = profile?.division ?? "";
  const [recipient, setRecipient] = useState<RequestRecipient>(myDivision ? "manager" : "excom");
  const [err, setErr] = useState("");
  const [draftId, setDraftId] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getEvents(1, 100).then((d) => {
      const open = d.events.filter((e) => e.is_active && e.status_id < 3);
      setEvents(open);
      setEventId((cur) => cur || open[0]?.event_id || "");
    }).catch(() => setEvents([]));
  }, []);

  const types = TYPES[kind];
  const typeValue = (types as readonly string[]).includes(type) ? type : types[0];
  // Team Design Revision is open to every member, on general and event tickets alike.
  const recipientValue: RequestRecipient = recipient === "design-revision" ? recipient : myDivision ? recipient : "excom";

  function addFiles(list: FileList | null) {
    const picked = Array.from(list ?? []);
    const bad = picked.map(fileProblem).find(Boolean);
    if (bad) return setErr(bad);
    if (files.length + picked.length > MAX_FILES) return setErr(`At most ${MAX_FILES} files per ticket.`);
    setErr("");
    setFiles((p) => [...p, ...picked]);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!title.trim()) return setErr("Give the ticket a title.");
    if (kind === "event" && !eventId) return setErr("Pick an event.");
    setBusy(true);
    setErr("");
    let id = draftId;
    try {
      if (!id) {
        const v = await createRequest({
          kind, type: typeValue, title: title.trim(), description: desc.trim(),
          eventId: kind === "event" ? eventId : undefined, recipient: recipientValue, deadline: deadline || undefined,
        });
        id = v.ticket.id;
        setDraftId(id);
      }
      // The ticket exists as a draft now; files go in before it is sent.
      for (const f of files) await uploadRequestFile(id, f);
      await submitRequest(id);
      router.push(`/dashboard/ticket/${id}`);
    } catch (e2) {
      setErr(requestError(e2));
      setBusy(false);
    }
  }

  const seg = (on: boolean) => cn("flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition", on ? "border-[#CDBBE3] bg-[#F3EEF9] text-bssc-purple" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50");

  if (!has("ticket.create")) {
    return <Page><PageHeader title="New ticket" description="You do not have permission to create tickets." crumbs={[{ label: "Ticket", href: "/dashboard/ticket" }, { label: "New ticket" }]} /></Page>;
  }

  return (
    <Page>
      <PageHeader title="New ticket" description="Send a request for approval, inside an event or in general" crumbs={[{ label: "Ticket", href: "/dashboard/ticket" }, { label: "New ticket" }]} />
      <form onSubmit={submit} className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <Card className="flex min-w-0 flex-1 flex-col gap-5 p-6">
          <Field label="Ticket for">
            <div className="flex gap-3">
              <button type="button" disabled={!!draftId} onClick={() => { setKind("event"); setType("Approval"); }} className={seg(kind === "event")}>Event ticket</button>
              <button type="button" disabled={!!draftId} onClick={() => { setKind("general"); setType("Approval"); }} className={seg(kind === "general")}>General</button>
            </div>
          </Field>
          {kind === "event" && (
            <Field label="Event">
              <select className={inputCls} value={eventId} disabled={!!draftId} onChange={(e) => setEventId(e.target.value)}>
                {!events.length && <option value="">No open events</option>}
                {events.map((e) => <option key={e.event_id} value={e.event_id}>{e.event_name}</option>)}
              </select>
            </Field>
          )}
          <Field label="Send to">
            <select className={inputCls} value={recipientValue} disabled={!!draftId} onChange={(e) => setRecipient(e.target.value as RequestRecipient)}>
              {myDivision && <option value="manager">{myDivision} Manager or Vice Manager</option>}
              <option value="excom">Excom</option>
              <option value="design-revision">Team Design Revision (design approval)</option>
            </select>
            {!myDivision && <p className="mt-1 text-xs text-slate-500">You are not placed in a division, so there is no Manager option.</p>}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type">
              <select className={inputCls} value={typeValue} onChange={(e) => setType(e.target.value)}>
                {types.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Deadline (optional)"><input type="date" className={inputCls} value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>
          </div>
          <Field label="Title"><input className={inputCls} maxLength={200} value={title} onChange={(e) => { setTitle(e.target.value); setErr(""); }} placeholder="e.g. Proposal sponsor" /></Field>
          <Field label="Description">
            <RichEditor label="Description" minHeight={140} maxLength={5000} value={desc} onChange={setDesc} placeholder="Explain what you need reviewed or decided" />
          </Field>
          <div>
            <span className="mb-1 block text-xs text-slate-500">Attachments (max {MAX_FILES} files, 50 MB each: PDF, Office, images, zip, txt, csv)</span>
            <div className="flex flex-wrap gap-2">
              {files.map((f, i) => (
                <span key={`${f.name}-${i}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-900">
                  <FileText className="size-4 text-slate-500" />{f.name}<span className="text-xs text-slate-500">{sizeLabel(f.size)}</span>
                  <button type="button" onClick={() => setFiles((p) => p.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`} className="text-slate-400 hover:text-red-600"><X className="size-3.5" /></button>
                </span>
              ))}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50">
                <Paperclip className="size-4" />Add file
                <input type="file" multiple className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
              </label>
            </div>
          </div>
          {err && <p className="text-sm text-red-600" role="alert">{err}</p>}
          {draftId && <p className="text-sm text-slate-600">Your ticket is saved as a draft. Press submit again to retry, or <a className="font-medium text-bssc-purple" href={`/dashboard/ticket/${draftId}`}>open the draft</a>.</p>}
          <div className="flex gap-2">
            <Btn type="submit" variant="primary" disabled={busy}>{busy ? "Sending..." : "Submit ticket"}</Btn>
            <LinkBtn href="/dashboard/ticket">Cancel</LinkBtn>
          </div>
        </Card>

        <Card className="w-full shrink-0 lg:w-[300px] p-5">
          <h2 className="mb-3 text-base font-semibold text-slate-900">What happens next</h2>
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-slate-600">
            <li>The ticket starts as <b className="font-semibold text-slate-900">Pending</b>. {recipientValue === "design-revision" ? "Only you, Team Design Revision, and Excom can see it." : "Only Excom, or the Manager and Vice Manager of your division, can see and review it."}</li>
            <li>They accept it, reject it, or ask for a revision with a comment.</li>
            <li>After a revision, reply in the conversation (attach files if needed) and send it again.</li>
          </ol>
        </Card>
      </form>
    </Page>
  );
}

export default function NewTicketPage() {
  return <Suspense fallback={null}><Form /></Suspense>;
}
