"use client";

import { Badge } from "@/components/protected/demo/ui";
import { FILE_EXTENSIONS, MAX_FILE_BYTES, REQUEST_STATUS_LABEL, RequestStatus } from "@/model/request";

const TONE: Record<RequestStatus, "slate" | "yellow" | "purple" | "green" | "red"> = {
  draft: "slate", submitted: "yellow", revision: "purple", approved: "green", rejected: "red",
};

export const RequestBadge = ({ status }: { status: RequestStatus }) => <Badge tone={TONE[status]}>{REQUEST_STATUS_LABEL[status]}</Badge>;

export function sizeLabel(n: number) {
  return n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

// Client-side pre-check; the server enforces the same rules.
export function fileProblem(f: File): string | null {
  const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
  if (!FILE_EXTENSIONS.includes(ext)) return `${f.name}: file type is not allowed`;
  if (f.size === 0) return `${f.name}: file is empty`;
  if (f.size > MAX_FILE_BYTES) return `${f.name}: larger than 50 MB`;
  return null;
}

export function shortDateTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

// In-app preview: images, PDF and plain text open in a dialog; other types offer download.
import { useEffect, useState } from "react";
import { Download, X as XIcon } from "lucide-react";
import { api } from "@/lib/utils";
import { RequestFile } from "@/model/request";

// src overrides the default ticket file URL, so other modules (event to-do attachments) can reuse the dialog.
export function FilePreview({ ticketId, file, src, onClose, onDownload }: { ticketId: string; file: RequestFile; src?: string; onClose: () => void; onDownload: () => void }) {
  const type = file.contentType;
  const previewable = type.startsWith("image/") || type === "application/pdf" || type.startsWith("text/");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!previewable) return;
    let live = true;
    let made = "";
    api.get(src ?? `/api/requests/${ticketId}/files/${file.id}`, { responseType: "blob" })
      .then(async (res) => {
        if (!live) return;
        const blob = new Blob([res.data as Blob], { type });
        if (type.startsWith("text/")) setText((await blob.text()).slice(0, 200_000));
        else { made = URL.createObjectURL(blob); setUrl(made); }
      })
      .catch(() => live && setErr("Failed to load the preview."));
    return () => { live = false; if (made) URL.revokeObjectURL(made); };
  }, [ticketId, file.id, type, previewable, src]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6" onClick={onClose} role="dialog" aria-label={`Preview ${file.name}`}>
      <div className="flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
          <span className="truncate text-sm font-semibold text-slate-900">{file.name} <span className="font-normal text-slate-500">{sizeLabel(file.size)}</span></span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onDownload} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"><Download className="size-4" />Download</button>
            <button type="button" onClick={onClose} aria-label="Close preview" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><XIcon className="size-5" /></button>
          </div>
        </div>
        <div className="flex min-h-[320px] flex-1 items-center justify-center overflow-auto bg-slate-50 p-4">
          {!previewable && <p className="text-sm text-slate-500">This file type cannot be previewed. Use Download to open it.</p>}
          {err && <p className="text-sm text-red-600">{err}</p>}
          {previewable && !url && !text && !err && <p className="text-sm text-slate-500">Loading...</p>}
          {url && type.startsWith("image/") && /* eslint-disable-next-line @next/next/no-img-element */ <img src={url} alt={file.name} className="max-h-[75vh] max-w-full object-contain" />}
          {url && type === "application/pdf" && <iframe src={url} title={file.name} className="h-[75vh] w-full rounded bg-white" />}
          {text && <pre className="max-h-[75vh] w-full overflow-auto text-xs whitespace-pre-wrap text-slate-800">{text}</pre>}
        </div>
      </div>
    </div>
  );
}
