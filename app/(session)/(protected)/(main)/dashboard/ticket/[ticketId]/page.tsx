"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, FileText, Mail, Paperclip, Send, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { fmtDate } from "@/lib/demo";
import { useDemo } from "@/context/demo.context";
import { EmailGuide } from "@/components/protected/event/email-guide";
import { fetchEvent } from "@/service/event.service";
import { toRow } from "@/lib/event-utils";
import { EventTask } from "@/model/eventtask";
import { Badge, Btn, Card, Page } from "@/components/protected/demo/ui";
import { RichEditor } from "@/components/protected/ticket/rich-editor";
import { RichDescription } from "@/components/protected/ticket/rich-description";
import { FilePreview, RequestBadge, fileProblem, shortDateTime, sizeLabel } from "@/components/protected/ticket/request-ui";
import { cn } from "@/lib/utils";
import {
  commentRequest, deleteRequest, downloadRequestFile, getRequest, removeRequestFile, requestError, reviewRequest,
  submitRequest, updateRequest, uploadRequestFile,
} from "@/service/request.service";
import { MAX_FILES, RequestDecision, RequestFile, RequestMessage, RequestView } from "@/model/request";

const taCls = "min-h-[88px] w-full resize-none rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-bssc-purple";

const DECISION: Partial<Record<RequestMessage["kind"], { label: string; tone: "green" | "red" | "purple" }>> = {
  approve: { label: "Accepted", tone: "green" }, reject: { label: "Failed", tone: "red" }, revision: { label: "Revision", tone: "purple" },
};
const initials = (n: string) => n.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";

function Chip({ file, onOpen, onRemove }: { file: RequestFile; onOpen: () => void; onRemove?: () => void }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 transition hover:border-bssc-purple hover:bg-[#F3EEF9]">
      <button type="button" onClick={onOpen} className="inline-flex items-center gap-2">
        <FileText className="size-4 text-slate-500" />
        <span className="text-[13px] leading-4 font-medium text-slate-900">{file.name}</span>
        <span className="text-xs text-slate-500">{sizeLabel(file.size)}</span>
      </button>
      {onRemove && <button type="button" onClick={onRemove} aria-label={`Remove ${file.name}`} className="text-slate-400 hover:text-red-600"><X className="size-3.5" /></button>}
    </span>
  );
}

// Ticket titles are often already "Permohonan Approval <what> - <event>"; the email guide adds those parts itself.
function guideTitle(title: string, eventName: string): string {
  let s = title.trim().replace(/^Permohonan Approval\s+/i, "");
  if (eventName && s.toLowerCase().endsWith(` - ${eventName}`.toLowerCase())) s = s.slice(0, s.length - eventName.length - 3).trim();
  return s || title;
}

export default function TicketDetailPage() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const [view, setView] = useState<RequestView | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  const [error, setError] = useState("");
  const [reply, setReply] = useState("");
  const [review, setReview] = useState("");
  const [busy, setBusy] = useState(false);
  const [replyFiles, setReplyFiles] = useState<File[]>([]);
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [preview, setPreview] = useState<RequestFile | null>(null);
  const { profile, user } = useDemo();
  // After Team Design Revision approves a design, the event team emails it on to SSO: a guide opens a Gmail draft.
  const [guide, setGuide] = useState<{ start: string; end: string; dates: string[] } | null>(null);
  // Emailing the approved design on to SSO is the event Secretary's job; the PM and Treasurer have the same access.
  const [lead, setLead] = useState<{ is: boolean; role: string }>({ is: false, role: "" });
  const tk = view?.ticket;
  useEffect(() => {
    if (!tk || tk.kind !== "event" || !tk.eventId || tk.recipient !== "design-revision" || tk.status !== "approved") return;
    const me = user?.id ?? "";
    fetchEvent(tk.eventId).then((ev) => {
      const role = me && ev.secretary_id === me ? "Secretary" : me && ev.pm_id === me ? "Project Manager" : me && ev.treasurer_id === me ? "Treasurer" : "";
      setLead({ is: !!role, role: role ? `${role} of ${ev.event_name}` : "" });
    }).catch(() => setLead({ is: false, role: "" }));
  }, [tk?.id, tk?.kind, tk?.eventId, tk?.recipient, tk?.status, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  async function openGuide(eventId: string) {
    const ev = await fetchEvent(eventId).then(toRow).catch(() => null);
    setGuide({ start: ev?.start ?? "", end: ev?.end ?? "", dates: ev?.dates ?? [] });
  }

  const load = useCallback(async () => {
    try {
      setView(await getRequest(ticketId));
      setState("ready");
    } catch (e) {
      setError(requestError(e, "Failed to load the ticket."));
      setState("missing");
    }
  }, [ticketId]);
  useEffect(() => { void load(); }, [load]);

  async function run(fn: () => Promise<RequestView | void>, after?: () => void) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const v = await fn();
      if (v) setView(v); else await load();
      after?.();
    } catch (e) {
      setError(requestError(e));
    } finally {
      setBusy(false);
    }
  }

  if (state === "loading") return <Page><p className="text-sm text-slate-500">Loading...</p></Page>;
  if (state === "missing" || !view) {
    return <Page><Link href="/dashboard/ticket" className="text-sm font-medium text-bssc-purple">Back to tickets</Link><p className="text-sm text-red-600" role="alert">{error || "Ticket not found."}</p></Page>;
  }

  const { ticket: t, messages, files, actions, access } = view;
  const can = (a: string) => actions.includes(a);
  const draft = t.status === "draft";
  const canEditFiles = access.owner && can("edit");
  const lastApprove = [...messages].reverse().find((m) => m.kind === "approve")?.id;
  const canMailSso = t.recipient === "design-revision" && t.status === "approved" && t.kind === "event" && !!t.eventId && (access.owner || lead.is);
  const sentTo = t.recipient === "excom" ? "Excom" : t.recipient === "design-revision" ? "Team Design Revision" : `${t.divisionName || "Division"} Manager or Vice Manager`;

  // Draft actions: the description is the first message, so a draft is submitted straight from the description card.
  const deleteControl = can("delete") && (confirmDelete ? (
    <span className="flex flex-wrap items-center gap-2 rounded-lg bg-red-50 px-3 py-1.5 text-[13px] text-red-700">
      {draft ? "Delete this draft and its attachments?" : "Delete this ticket? It disappears for everyone; the data stays in the database."}
      <button type="button" disabled={busy} className="font-semibold underline" onClick={() => void run(async () => { await deleteRequest(t.id); router.push(t.eventId ? `/dashboard/event/${t.eventId}` : "/dashboard/ticket"); })}>Yes, delete</button>
      <button type="button" className="text-slate-600 underline" onClick={() => setConfirmDelete(false)}>Keep</button>
    </span>
  ) : <Btn disabled={busy} onClick={() => setConfirmDelete(true)}>{draft ? "Delete draft" : "Delete ticket"}</Btn>);

  function pickReplyFiles(list: FileList | null) {
    const picked = Array.from(list ?? []);
    const bad = picked.map(fileProblem).find(Boolean);
    if (bad) return setError(bad);
    if (files.length + replyFiles.length + picked.length > MAX_FILES) return setError(`At most ${MAX_FILES} files per ticket.`);
    setError("");
    setReplyFiles((p) => [...p, ...picked]);
  }

  async function addFile(list: FileList | null) {
    const picked = Array.from(list ?? []);
    const bad = picked.map(fileProblem).find(Boolean);
    if (bad) return setError(bad);
    if (files.length + picked.length > MAX_FILES) return setError(`At most ${MAX_FILES} files per ticket.`);
    await run(async () => { for (const f of picked) await uploadRequestFile(t.id, f); });
  }

  return (
    <Page>
      <div className="flex min-w-0 items-center gap-1.5 text-[13px]">
        <ChevronLeft className="size-4 text-slate-500" />
        <Link href="/dashboard/ticket" className="font-medium text-slate-500">Ticket</Link>
        <span className="text-slate-400">/</span>
        <span className="truncate font-medium text-slate-900">{t.title}</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="text-[22px] leading-7 font-bold break-words text-slate-900 sm:text-[28px] sm:leading-[34px]">{t.title}</h1>
        <RequestBadge status={t.status} />
      </div>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Card className="flex flex-col gap-3 p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-900">Description</h2>
              {canEditFiles && editing === null && <Btn onClick={() => setEditing(t.description)}>Edit description</Btn>}
            </div>
            {editing === null ? (
              t.description ? <RichDescription text={t.description} /> : <p className="text-sm text-slate-500">No description.</p>
            ) : (
              <div className="flex flex-col gap-2">
                <RichEditor label="Description" minHeight={320} maxLength={5000} value={editing} onChange={setEditing} />
                <div className="flex gap-2">
                  <Btn variant="primary" disabled={busy} onClick={() => void run(() => updateRequest(t.id, { description: editing }), () => setEditing(null))}>Save description</Btn>
                  <Btn onClick={() => setEditing(null)}>Cancel</Btn>
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {files.filter((f) => f.messageId === null).map((f) => (
                <Chip key={f.id} file={f} onOpen={() => setPreview(f)}
                  onRemove={canEditFiles ? () => void run(() => removeRequestFile(t.id, f.id)) : undefined} />
              ))}
              {canEditFiles && (
                <label className={cn("inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50", busy && "pointer-events-none opacity-60")}>
                  <Paperclip className="size-4" />Attach file
                  <input type="file" multiple className="hidden" onChange={(e) => { void addFile(e.target.files); e.target.value = ""; }} />
                </label>
              )}
            </div>
            {draft && can("submit") && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3.5">
                <p className="text-xs text-slate-500">This description is your first message. No extra comment needed. Check it, then submit.</p>
                <div className="flex flex-wrap items-center gap-2">
                  {deleteControl}
                  <Btn variant="primary" disabled={busy || editing !== null} onClick={() => void run(() => submitRequest(t.id, ""))}><Send className="size-4" />Submit ticket</Btn>
                </div>
              </div>
            )}
          </Card>

          <Card className="overflow-hidden">
            <div className="px-5 pt-[18px] pb-3.5"><h2 className="text-base font-semibold text-slate-900">Conversation</h2></div>
            {messages.length === 0 && <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">{draft ? "Nothing sent yet. The description above is your first message: submit the ticket and EXCOM sees it as it is." : "No messages yet."}</div>}
            {messages.map((m) => {
              const d = DECISION[m.kind];
              return (
                <div key={m.id} className="flex gap-3 border-t border-slate-200 px-5 py-4">
                  <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-[#593883]", d ? "bg-[#EDE7F6]" : "bg-[#E4DAF1]")}>{initials(m.authorName)}</span>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{m.authorName || "Unknown"}</span>
                      {m.authorLabel && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] leading-[13px] font-medium text-slate-600">{m.authorLabel}</span>}
                      <span className="text-xs text-slate-500">{shortDateTime(m.createdAt)}</span>
                    </div>
                    {d && <div className="flex items-center gap-1.5 text-[13px] text-slate-500">Decision: <Badge tone={d.tone}>{d.label}</Badge></div>}
                    {m.kind === "submit" && !m.body && <p className="text-sm text-slate-500">Sent the ticket for review.</p>}
                    {m.body && <p className="text-sm leading-[19px] whitespace-pre-wrap text-slate-700">{m.body}</p>}
                    {canMailSso && m.id === lastApprove && (
                      <div className="flex flex-col gap-2 rounded-lg border border-dashed border-bssc-purple/40 bg-[#F8F5FC] px-3.5 py-3">
                        <p className="text-[13px] text-slate-700">Approved by Team Design Revision. Next step: email this design to SSO.</p>
                        <div><Btn variant="primary" onClick={() => void openGuide(t.eventId)}><Mail className="size-4" />Email guide for SSO</Btn></div>
                      </div>
                    )}
                    {files.some((f) => f.messageId === m.id) && (
                      <div className="flex flex-wrap gap-2">
                        {files.filter((f) => f.messageId === m.id).map((f) => <Chip key={f.id} file={f} onOpen={() => setPreview(f)} />)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {!draft && (can("submit") || can("comment")) && (
              <div className="flex flex-col gap-3 border-t border-slate-200 px-5 pt-4 pb-5">
                <div className="text-[13px] font-semibold text-slate-900">{can("submit") ? (draft ? "Submit this ticket" : "Reply and resubmit") : "Add a comment"}</div>
                <textarea className={taCls} maxLength={2000} placeholder={can("submit") && !draft ? "Describe what you changed..." : "Write a message..."} value={reply} onChange={(e) => setReply(e.target.value)} />
                {replyFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {replyFiles.map((f, i) => (
                      <span key={`${f.name}-${i}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] text-slate-900">
                        <FileText className="size-4 text-slate-500" />{f.name}<span className="text-xs text-slate-500">{sizeLabel(f.size)}</span>
                        <button type="button" onClick={() => setReplyFiles((p) => p.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`} className="text-slate-400 hover:text-red-600"><X className="size-3.5" /></button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  {(
                    <label className={cn("inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50", busy && "pointer-events-none opacity-60")}>
                      <Paperclip className="size-4" />Attach file
                      <input type="file" multiple className="hidden" onChange={(e) => { pickReplyFiles(e.target.files); e.target.value = ""; }} />
                    </label>
                  )}
                  <div className="flex items-center gap-2">
                  {can("comment") && (
                    <Btn disabled={busy || !reply.trim()} onClick={() => void run(async () => { for (const f of replyFiles) await uploadRequestFile(t.id, f); setReplyFiles([]); return commentRequest(t.id, reply.trim()); }, () => setReply(""))}>Comment only</Btn>
                  )}
                  {can("submit") && (
                    <Btn variant="primary" disabled={busy || (!draft && reply.trim().length < 10)} onClick={() => void run(async () => { for (const f of replyFiles) await uploadRequestFile(t.id, f); setReplyFiles([]); return submitRequest(t.id, reply.trim()); }, () => setReply(""))}><Send className="size-4" />{draft ? "Submit ticket" : "Send reply and resubmit"}</Btn>
                  )}
                  </div>
                </div>
                {can("submit") && !draft && <p className="text-xs text-slate-500">To resend after a revision, update the description or attach a new file, and explain the change (at least 10 characters). Files you attach here are uploaded when you resend. Resubmitting sets the ticket back to Pending.</p>}
              </div>
            )}
          </Card>
        </div>

        <div className="flex w-full shrink-0 xl:w-[360px] flex-col gap-6">
          <Card className="flex flex-col gap-3.5 p-5">
            <h2 className="text-base font-semibold text-slate-900">Details</h2>
            {[
              ["Type", t.type], ["Event", t.kind === "event" ? t.eventName || "-" : "General"], ["Division", t.divisionName || "None"],
              ["Owner", t.creatorName || "-"], ["Send to", sentTo], ["Deadline", t.deadline ? fmtDate(t.deadline) : "None"],
              ["Created", shortDateTime(t.createdAt)], ...(t.reviewerName ? [["Reviewed by", t.reviewerName]] : []),
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3 text-[13px]"><span className="text-slate-500">{k}</span><span className="text-right font-medium text-slate-900">{v}</span></div>
            ))}
          </Card>
          {!draft && can("delete") && <div className="flex justify-end">{deleteControl}</div>}
          {can("review") && (
            <div className="flex flex-col gap-3 rounded-xl border border-[#CDBBE3] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Review</h2>
                <span className="rounded-full bg-[#F3EEF9] px-2 py-0.5 text-[11px] leading-[13px] font-medium text-bssc-purple">{t.recipient === "excom" ? "Excom only" : "Excom, Manager or Vice Manager"}</span>
              </div>
              <textarea className={cn(taCls, "min-h-24")} maxLength={2000} placeholder="Comment for the sender (required for revision or reject)..." value={review} onChange={(e) => setReview(e.target.value)} />
              <div className="flex flex-wrap gap-2">
                {(["revision", "reject"] as RequestDecision[]).map((d) => (
                  <Btn key={d} disabled={busy || !review.trim()} onClick={() => void run(() => reviewRequest(t.id, d, review.trim()), () => setReview(""))}>{d === "revision" ? "Request revision" : "Reject"}</Btn>
                ))}
                <button disabled={busy} onClick={() => void run(() => reviewRequest(t.id, "approve", review.trim()), () => setReview(""))}
                  className="inline-flex items-center justify-center rounded-lg bg-[#6E8F19] px-4 py-2.5 text-sm leading-[17px] font-medium text-white hover:brightness-110 disabled:opacity-50">Accept</button>
              </div>
            </div>
          )}
        </div>
      </div>
      {guide && (
        <EmailGuide
          task={{ title: guideTitle(t.title, t.eventName), status: "todo", files: files.map((f) => ({ id: f.id, kind: "file" as const, name: f.name, contentType: f.contentType, size: f.size, uploader: "", createdAt: f.createdAt })) }}
          to="SSO" eventName={t.eventName} start={guide.start} end={guide.end} dates={guide.dates}
          senderName={profile?.fullname ?? ""} senderRole={lead.role || profile?.title || profile?.role || ""}
          canMark={false} busy={false} onMark={() => undefined} onClose={() => setGuide(null)} />
      )}
      {preview && <FilePreview ticketId={t.id} file={preview} onClose={() => setPreview(null)} onDownload={() => void downloadRequestFile(t.id, preview).catch((e) => setError(requestError(e, "Download failed.")))} />}
    </Page>
  );
}
