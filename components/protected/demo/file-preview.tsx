"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Download, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";

// Demo previews: every attachment opens a sample file from /public/demo (no real upload yet).
const ext = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";
const SHEET = [
  ["Item", "Qty", "Unit price", "Total"],
  ["Venue", "1", "6.000.000", "6.000.000"],
  ["Speakers", "3", "1.500.000", "4.500.000"],
  ["Publication", "1", "2.000.000", "2.000.000"],
  ["Consumption", "150", "50.000", "7.500.000"],
  ["Contingency", "1", "1.000.000", "1.000.000"],
  ["Total", "", "", "21.000.000"],
];

function Body({ name }: { name: string }) {
  const e = ext(name);
  if (e === "pdf") return <iframe title={name} src="/demo/sample.pdf#view=FitH" className="h-full w-full rounded-lg border border-slate-200 bg-white" />;
  if (["png", "jpg", "jpeg", "gif", "webp"].includes(e))
    // eslint-disable-next-line @next/next/no-img-element
    return <div className="flex h-full items-center justify-center overflow-auto rounded-lg bg-slate-100 p-4"><img src="/demo/sample.png" alt={name} className="max-h-full max-w-full rounded-md shadow" /></div>;
  if (["xlsx", "xls", "csv"].includes(e))
    return (
      <div className="h-full overflow-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full border-collapse text-sm">
          <tbody>
            {SHEET.map((r, i) => (
              <tr key={i} className={cn(i === 0 && "bg-slate-50 font-semibold", i === SHEET.length - 1 && "font-semibold")}>
                {r.map((c, j) => <td key={j} className={cn("border border-slate-200 px-3 py-2", j > 0 && "text-right")}>{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  return (
    <div className="h-full overflow-auto rounded-lg border border-slate-200 bg-white p-10 text-sm leading-relaxed text-slate-700">
      <h3 className="mb-4 text-xl font-bold text-slate-900">{name.replace(/\.[^.]+$/, "")}</h3>
      <p className="mb-3">Sample content for the demo. A real file preview will be shown here once files are uploaded to the backend.</p>
      <p className="mb-3">Working agreements, schedules and templates written by Excom and the event teams appear in this view so members can read them without leaving the dashboard.</p>
      <p>Use Download to save the original file.</p>
    </div>
  );
}

export function FilePreview({ name, size, onClose }: { name: string; size?: string; onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  const e = ext(name);
  const dl = e === "pdf" ? "/demo/sample.pdf" : ["png", "jpg", "jpeg"].includes(e) ? "/demo/sample.png" : null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Preview ${name}`}>
      <div className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(ev) => ev.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-slate-100"><FileText className="size-[18px] text-slate-500" /></span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-slate-900">{name}</div>
            {size && <div className="text-xs text-slate-500">{size}</div>}
          </div>
          {dl && <a href={dl} download={name} className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50"><Download className="size-3.5" />Download</a>}
          <button onClick={onClose} aria-label="Close preview" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="size-5" /></button>
        </div>
        <div className="min-h-0 flex-1 bg-slate-50 p-4"><Body name={name} /></div>
      </div>
    </div>,
    document.body,
  );
}

// A clickable file chip/row label that opens the preview.
export function FileOpen({ name, size, className, children }: { name: string; size?: string; className?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>{children}</button>
      {open && <FilePreview name={name} size={size} onClose={() => setOpen(false)} />}
    </>
  );
}
