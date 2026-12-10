"use client";

import { useRef, useState } from "react";
import { Eye, ExternalLink, FileText, Link2, Paperclip, X } from "lucide-react";
import { Btn, inputCls } from "@/components/protected/demo/ui";
import { FilePreview, fileProblem, sizeLabel } from "@/components/protected/ticket/request-ui";
import { requestError } from "@/service/request.service";
import { EventTask, TaskFile } from "@/model/eventtask";
import { addTaskLink, downloadTaskFile, removeTaskFile, taskFileUrl, uploadTaskFile } from "@/service/eventtask.service";

// Embeddable address for Google links: Drive files, folders, Docs/Sheets/Slides and Forms. Other links (bit.ly, ...) cannot be framed.
export function embedUrl(raw?: string): string {
  if (!raw) return "";
  let u: URL;
  try { u = new URL(raw); } catch { return ""; }
  const path = u.pathname;
  if (u.hostname === "drive.google.com") {
    const file = path.match(/\/file\/d\/([\w-]+)/)?.[1] ?? (path === "/open" ? u.searchParams.get("id") : null);
    if (file) return `https://drive.google.com/file/d/${file}/preview`;
    const folder = path.match(/\/folders\/([\w-]+)/)?.[1];
    if (folder) return `https://drive.google.com/embeddedfolderview?id=${folder}#grid`;
  }
  if (u.hostname === "docs.google.com") {
    const m = path.match(/^\/(document|spreadsheets|presentation)\/d\/([\w-]+)/);
    if (m) return `https://docs.google.com/${m[1]}/d/${m[2]}/preview`;
    if (path.startsWith("/forms/")) return `${u.origin}${path.replace(/\/(viewform|edit).*$/, "")}/viewform?embedded=true`;
  }
  return "";
}

// Files and links of one to-do: list (with in-app preview) plus "Attach file" / "Add link".
type AttachProps = {
  eventId: string; task: EventTask; writable: boolean; busy: boolean;
  run: (key: string, fn: () => Promise<unknown>) => void; onError: (msg: string) => void;
};

export function TaskAttachments(props: AttachProps) {
  return props.task.slots?.length ? <SlotLinks {...props} /> : <PlainAttachments {...props} />;
}

// Items such as the registration form ask for several different links. Each one has its own
// labelled field, so it is clear which link goes where (participant link, responses, edit link, bit.ly).
function SlotLinks({ eventId, task, writable, busy, run }: AttachProps) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  return (
    <div className="mt-1 flex flex-col gap-2">
      {[...task.slots].sort((a, b) => Number(b.required) - Number(a.required)).map((s) => { // required first, optional after
        const file = task.files.find((f) => f.kind === "link" && f.name === s.label);
        return (
          <div key={s.label} className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[13px] font-medium text-slate-800">{s.label}</span>
              <span className={s.required ? "text-[11px] font-medium text-red-600" : "text-[11px] text-slate-400"}>{s.required ? "Required" : "Optional"}</span>
            </div>
            <p className="text-xs text-slate-500">{s.hint}</p>
            {file ? (
              <div className="flex items-center gap-2 text-xs">
                <Link2 className="size-3.5 shrink-0 text-slate-400" />
                <a href={file.url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-1 truncate text-bssc-purple hover:underline">{file.url}<ExternalLink className="size-3 shrink-0" /></a>
                {writable && <button type="button" aria-label={`Remove ${s.label}`} disabled={busy} onClick={() => run(file.id, () => removeTaskFile(eventId, task.id, file.id))} className="shrink-0 text-slate-300 hover:text-red-600"><X className="size-3.5" /></button>}
              </div>
            ) : writable ? (
              <div className="flex gap-2">
                <input className={inputCls} placeholder={s.placeholder} value={draft[s.label] ?? ""} onChange={(e) => setDraft({ ...draft, [s.label]: e.target.value })} />
                <Btn variant="primary" disabled={!(draft[s.label] ?? "").trim() || busy}
                  onClick={() => run(task.id, async () => { await addTaskLink(eventId, task.id, { name: s.label, url: (draft[s.label] ?? "").trim() }); setDraft({ ...draft, [s.label]: "" }); })}>Add</Btn>
              </div>
            ) : <span className="text-xs text-slate-400">Not added yet</span>}
          </div>
        );
      })}
    </div>
  );
}

function PlainAttachments({ eventId, task, writable, busy, run, onError }: {
  eventId: string; task: EventTask; writable: boolean; busy: boolean;
  run: (key: string, fn: () => Promise<unknown>) => void; onError: (msg: string) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<TaskFile | null>(null);
  const [embed, setEmbed] = useState<TaskFile | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [link, setLink] = useState({ name: "", url: "" });

  const onPick = (files: FileList | null) => {
    const f = files?.[0];
    if (picker.current) picker.current.value = "";
    if (!f) return;
    const problem = fileProblem(f);
    if (problem) return onError(problem);
    run(task.id, () => uploadTaskFile(eventId, task.id, f));
  };

  return (
    <>
      <input ref={picker} type="file" className="hidden" onChange={(e) => onPick(e.target.files)} />
      {task.files.map((f) => (
        <div key={f.id} className="flex items-center gap-1.5 text-xs text-slate-600">
          {f.kind === "link" ? <Link2 className="size-3.5 shrink-0" /> : <FileText className="size-3.5 shrink-0" />}
          {f.kind === "link"
            ? <a href={f.url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-1 truncate text-bssc-purple hover:underline">{f.name}<ExternalLink className="size-3 shrink-0" /></a>
            : <button type="button" onClick={() => setPreview(f)} className="min-w-0 truncate text-left text-bssc-purple hover:underline">{f.name}</button>}
          {f.kind === "link" && embedUrl(f.url) && <button type="button" onClick={() => setEmbed(f)} className="inline-flex shrink-0 items-center gap-1 text-slate-500 hover:text-bssc-purple"><Eye className="size-3.5" />Preview</button>}
          {f.kind === "file" && <span className="shrink-0 text-slate-400">{sizeLabel(f.size)}</span>}
          {f.uploader && <span className="shrink-0 text-slate-400">· {f.uploader}</span>}
          {writable && <button type="button" aria-label={`Remove ${f.name}`} onClick={() => run(f.id, () => removeTaskFile(eventId, task.id, f.id))} className="shrink-0 text-slate-300 hover:text-red-600"><X className="size-3.5" /></button>}
        </div>
      ))}
      {task.accept && <span className="text-[11px] text-slate-400">Accepted: {task.accept}</span>}
      {writable && (
        <div className="flex items-center gap-3 text-xs">
          {!task.linkOnly && <button type="button" disabled={busy} onClick={() => picker.current?.click()} className="inline-flex items-center gap-1 text-slate-500 hover:text-bssc-purple"><Paperclip className="size-3.5" />Attach file</button>}
          <button type="button" onClick={() => { setLinkOpen((v) => !v); setLink({ name: "", url: "" }); }} className="inline-flex items-center gap-1 text-slate-500 hover:text-bssc-purple"><Link2 className="size-3.5" />{task.linkOnly ? (/rundown|script mc/i.test(task.title) ? "Add Google Docs link" : "Add link (form, bit.ly, Drive)") : "Add link"}</button>
        </div>
      )}
      {linkOpen && (
        <div className="flex flex-col gap-1.5 rounded-lg border border-dashed border-slate-300 p-2">
          <input className={inputCls} placeholder={task.linkOnly && /rundown|script mc/i.test(task.title) ? "https://docs.google.com/document/..." : "https://drive.google.com/..."} value={link.url} onChange={(e) => setLink({ ...link, url: e.target.value })} />
          <div className="flex gap-2">
            <input className={inputCls} placeholder="Label (optional)" value={link.name} onChange={(e) => setLink({ ...link, name: e.target.value })} />
            <Btn variant="primary" disabled={!link.url.trim() || busy} onClick={() => run(task.id, async () => { await addTaskLink(eventId, task.id, link); setLinkOpen(false); })}>Add</Btn>
          </div>
        </div>
      )}
      {embed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4" onClick={() => setEmbed(null)} role="dialog" aria-modal="true" aria-label={`Preview ${embed.name}`}>
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5">
              <span className="min-w-0 truncate text-sm font-medium text-slate-900">{embed.name}</span>
              <div className="flex shrink-0 items-center gap-3">
                <a href={embed.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-bssc-purple hover:underline">Open in Drive<ExternalLink className="size-3" /></a>
                <button type="button" aria-label="Close preview" onClick={() => setEmbed(null)} className="text-slate-400 hover:text-slate-700"><X className="size-4" /></button>
              </div>
            </div>
            <iframe src={embedUrl(embed.url)} title={embed.name} className="w-full flex-1 border-0" referrerPolicy="no-referrer" />
            <p className="border-t border-slate-100 px-4 py-2 text-[11px] text-slate-400">Blank or &ldquo;request access&rdquo;? Set the Drive sharing to &ldquo;Anyone with the link can view&rdquo;, or open it in Drive.</p>
          </div>
        </div>
      )}
      {preview && (
        <FilePreview ticketId="" src={taskFileUrl(eventId, task.id, preview.id)} file={{ ...preview, messageId: null }} onClose={() => setPreview(null)}
          onDownload={() => void downloadTaskFile(eventId, task.id, preview).catch((e) => onError(requestError(e, "Download failed.")))} />
      )}
    </>
  );
}
