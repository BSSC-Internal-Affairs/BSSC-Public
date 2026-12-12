"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, ExternalLink, Mail, TriangleAlert, X } from "lucide-react";
import { Badge, Btn } from "@/components/protected/demo/ui";
import { EventTask } from "@/model/eventtask";

const WEEKDAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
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

// "Sabtu, 5 September 2026 dan Minggu, 6 September 2026".
export function datesWithDayID(dates: string[]): string {
  const list = dates.filter(Boolean).map((iso) => {
    const a = day(iso);
    return `${WEEKDAYS[new Date(Date.UTC(a.y, a.m - 1, a.d)).getUTCDay()]}, ${a.d} ${MONTHS[a.m - 1]} ${a.y}`;
  });
  if (list.length === 0) return "(tanggal belum ditentukan)";
  if (list.length === 1) return list[0];
  return `${list.slice(0, -1).join(", ")}${list.length > 2 ? "," : ""} dan ${list[list.length - 1]}`;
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
export function EmailGuide({ task, to, eventName, start, end, dates, senderName, senderRole, canMark, busy, onMark, onClose }: {
  task: Pick<EventTask, "title" | "files" | "status">; to: string; eventName: string; start: string; end: string; dates?: string[]; senderName: string; senderRole: string;
  canMark: boolean; busy: boolean; onMark: (done: boolean) => void; onClose: () => void;
}) {
  const [subjectEdit, setSubjectEdit] = useState<string | null>(null);
  const [bodyEdit, setBodyEdit] = useState<string | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  const what = task.title.replace(/\s*\(.*?\)\s*$/, "").trim() || task.title; // "Denah / layout (sent to SSO)" -> "Denah / layout"
  const name = senderName || "(nama lengkap)";
  const links = task.files.filter((f) => f.kind === "link" && f.url);
  const files = task.files.filter((f) => f.kind !== "link");
  const defaultSubject = `Permohonan Approval ${what} - ${eventName}`;
  const lampiran = [...files.map((f) => f.name), ...links.map((f) => `${f.name || what}: ${f.url}`)];
  const role = senderRole.split(" of ")[0].trim();
  const when = datesWithDayID(dates && dates.length ? dates : [...new Set([start, end].filter(Boolean))]);
  const defaultBody = [
    `Dear ${to},`,
    "",
    `Saya ${name}${role ? `, ${role} dari ${eventName}` : ""}. Sehubungan akan diadakan event ${eventName} pada ${when}, maka saya ingin mengirim ${what}${links.length ? " beserta dengan lampirannya menggunakan link berikut" : files.length ? " beserta dengan lampirannya yang saya sertakan pada email ini" : ""}.`,
    ...(links.length ? links.flatMap((l) => ["", `Link ${l.name || what}`, l.url as string]) : []),
    ...(files.length ? ["", "Lampiran:", ...files.map((f) => `- ${f.name}`)] : []),
    "",
    "Mohon bimbingannya jika masih ada yang dirasa kurang.",
    "",
    "Terima kasih.",
    "",
    "Best Regards,",
    name,
    "",
    senderRole || "(jabatan)",
  ].join("\n");
  // The suggested subject and message can be edited before copying or opening the Gmail draft.
  const subject = subjectEdit ?? defaultSubject;
  const body = bodyEdit ?? defaultBody;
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
          <input value={subject} onChange={(e) => setSubjectEdit(e.target.value)} aria-label="Subject"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-bssc-purple" />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500 uppercase">Message</span><CopyBtn text={body} label="Copy message" /></div>
          <textarea value={body} onChange={(e) => setBodyEdit(e.target.value)} aria-label="Message" rows={12}
            className="max-h-80 min-h-40 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 font-sans text-sm leading-[19px] text-slate-800 outline-none focus:border-bssc-purple" />
          {(subjectEdit !== null || bodyEdit !== null) && (
            <button type="button" onClick={() => { setSubjectEdit(null); setBodyEdit(null); }} className="self-start text-xs font-medium text-bssc-purple hover:underline">Reset to the suggested text</button>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-slate-500 uppercase">Attachments</span>
          {files.length > 0 && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-[#F4B344] bg-[#FDF1D8] px-3 py-2.5 text-[13px] leading-[18px] text-[#6B4A0B]">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              <span>
                <b className="font-semibold">Do not forget the file{files.length > 1 ? "s" : ""}.</b> Copying the message does not attach anything.
                Download {files.length > 1 ? "the files" : <b className="font-semibold">{files[0].name}</b>} from the task and upload {files.length > 1 ? "them" : "it"} to the email yourself before sending.
              </span>
            </div>
          )}
          {task.files.length === 0 && <p className="text-sm text-slate-500">Nothing attached yet. Add the file or link in the Tasks tab first.</p>}
          <ul className="flex flex-col gap-1.5">
            {files.map((f) => <li key={f.id} className="flex items-center gap-2 text-sm text-slate-700"><Badge tone="slate">File</Badge>{f.name}<span className="text-xs font-medium text-[#9A6410]">upload this file to the email</span></li>)}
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
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500"><Mail className="size-4" />Copy the message, then paste it into your email.</span>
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
