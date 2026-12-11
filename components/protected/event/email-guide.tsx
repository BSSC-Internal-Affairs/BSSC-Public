"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, ExternalLink, Mail, X } from "lucide-react";
import { Badge, Btn } from "@/components/protected/demo/ui";
import { EventTask } from "@/model/eventtask";

const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const day = (d: string) => { const [y, m, dd] = d.split("-").map(Number); return { y, m, d: dd }; };

// "25 Februari 2027" or "24 - 26 Februari 2027".
export function dateRangeID(start: string, end: string): string {
  if (!start) return "(tanggal belum ditentukan)";
  const a = day(start), b = day(end || start);
  if (a.y === b.y && a.m === b.m && a.d === b.d) return `${a.d} ${MONTHS[a.m - 1]} ${a.y}`;
  if (a.y === b.y && a.m === b.m) return `${a.d} - ${b.d} ${MONTHS[a.m - 1]} ${a.y}`;
  return `${a.d} ${MONTHS[a.m - 1]} ${a.y} - ${b.d} ${MONTHS[b.m - 1]} ${b.y}`;
}

function CopyBtn({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={() => { void navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); }); }}
      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:border-bssc-purple hover:text-bssc-purple">
      {done ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}{done ? "Copied" : label}
    </button>
  );
}

// A guide, not a form: the event team emails the document itself. Shows the subject, the message and the attachments to use.
export function EmailGuide({ task, to, eventName, start, end, senderName, senderRole, canMark, busy, onMark, onClose }: {
  task: EventTask; to: string; eventName: string; start: string; end: string; senderName: string; senderRole: string;
  canMark: boolean; busy: boolean; onMark: (done: boolean) => void; onClose: () => void;
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  const what = task.title.replace(/\s*\(.*?\)\s*$/, "").trim() || task.title; // "Denah / layout (sent to SSO)" -> "Denah / layout"
  const name = senderName || "(nama lengkap)";
  const links = task.files.filter((f) => f.kind === "link" && f.url);
  const files = task.files.filter((f) => f.kind !== "link");
  const subject = `Permohonan Approval ${what} - ${eventName}`;
  const lampiran = [...files.map((f) => f.name), ...links.map((f) => `${f.name || what}: ${f.url}`)];
  const body = [
    `Dear Kak ${to},`,
    "",
    `Saya ${name} ${senderRole ? `selaku ${senderRole.split(" of ")[0]}` : ""}. Sehubungan akan diadakan event ${eventName} pada ${dateRangeID(start, end)}, berikut saya lampirkan ${what} untuk di-approve atau direvisi. Mohon bimbingannya jika masih ada yang dirasa kurang.`,
    ...(lampiran.length ? ["", "Lampiran:", ...lampiran.map((l) => `- ${l}`)] : []),
    "",
    "Terima kasih.",
    "",
    "Best Regards,",
    name,
    senderRole || "(jabatan)",
  ].join("\n");
  const done = task.status === "done";

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-3 sm:p-6" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Email guide for ${what}`}>
      <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col gap-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Email {what} to {to}</h3>
            <p className="mt-1 text-sm text-slate-500">This does not go through EXCOM. Send it yourself by email, replying to the same thread for later steps.</p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="text-slate-400 hover:text-slate-700"><X className="size-5" /></button>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500 uppercase">To</span></div>
          <div className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-800">{to}</div>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500 uppercase">Subject</span><CopyBtn text={subject} label="Copy subject" /></div>
          <div className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-800">{subject}</div>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500 uppercase">Message</span><CopyBtn text={body} label="Copy message" /></div>
          <pre className="max-h-64 overflow-auto rounded-lg bg-slate-50 px-3 py-2 font-sans text-sm leading-[19px] whitespace-pre-wrap text-slate-800">{body}</pre>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-slate-500 uppercase">Attachments</span>
          {task.files.length === 0 && <p className="text-sm text-slate-500">Nothing attached yet. Add the file or link in the Tasks tab first.</p>}
          <ul className="flex flex-col gap-1.5">
            {files.map((f) => <li key={f.id} className="flex items-center gap-2 text-sm text-slate-700"><Badge tone="slate">File</Badge>{f.name}<span className="text-xs text-slate-400">attach this file to the email</span></li>)}
            {links.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
                <Badge tone="slate">Link</Badge>{f.name || what}
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-bssc-purple hover:underline">Open<ExternalLink className="size-3" /></a>
                <CopyBtn text={f.url ?? ""} label="Copy link" />
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <a href={`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-bssc-purple hover:underline"><Mail className="size-4" />Open in my mail app</a>
          <div className="flex items-center gap-2">
            <Btn onClick={onClose}>Close</Btn>
            {canMark && (
              <Btn variant="primary" disabled={busy || task.files.length === 0} onClick={() => onMark(!done)}>{done ? "Undo: not sent yet" : `I have emailed ${to}`}</Btn>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
