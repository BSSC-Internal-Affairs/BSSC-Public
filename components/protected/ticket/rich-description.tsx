"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Eye, FileText, FolderOpen, Link2, X } from "lucide-react";
import { RichText } from "@/components/protected/ticket/rich-text";
import { embedUrl } from "@/components/protected/event/task-attachments";

// Ticket descriptions made by "Send to ..." list documents as `- Title` lines followed by `  label: https://...`.
// Show every link as a file-style button: it opens in a new tab, or (for Google Docs, Drive, Forms) in a preview.
const LABELLED = /^\s*(.+?):\s+(https?:\/\/\S+)\s*$/;
const BARE = /^\s*(https?:\/\/\S+)\s*$/;

type LinkInfo = { url: string; label: string; host: string; kind: "doc" | "folder" | "link" };

function describe(url: string, rawLabel: string): LinkInfo {
  let host = "";
  let path = "";
  try { const u = new URL(url); host = u.hostname.replace(/^www\./, ""); path = u.pathname; } catch { /* keep the raw url */ }
  let service = "";
  let kind: LinkInfo["kind"] = "link";
  if (host === "docs.google.com") {
    service = path.startsWith("/spreadsheets") ? "Google Sheets" : path.startsWith("/presentation") ? "Google Slides" : path.startsWith("/forms") ? "Google Forms" : "Google Docs";
    kind = "doc";
  } else if (host === "drive.google.com") {
    kind = path.includes("/folders") ? "folder" : "doc";
    service = kind === "folder" ? "Google Drive folder" : "Google Drive";
  }
  // The label saved with the link is just its host unless the sender wrote one.
  const custom = rawLabel && rawLabel.replace(/^www\./, "") !== host ? rawLabel : "";
  return { url, label: custom || service || host || url, host, kind };
}

function LinkButton({ info, onPreview }: { info: LinkInfo; onPreview: (i: LinkInfo) => void }) {
  const Icon = info.kind === "folder" ? FolderOpen : info.kind === "doc" ? FileText : Link2;
  const canPreview = !!embedUrl(info.url);
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 py-1 pr-1 pl-3 transition hover:border-bssc-purple hover:bg-[#F3EEF9]">
      <Icon className="size-4 shrink-0 text-slate-500" />
      <span className="flex min-w-0 flex-col px-1.5 leading-tight">
        <span className="truncate text-[13px] font-medium text-slate-900">{info.label}</span>
        {info.host && <span className="truncate text-[11px] text-slate-500">{info.host}</span>}
      </span>
      {canPreview && (
        <button type="button" onClick={() => onPreview(info)} className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-bssc-purple hover:bg-white">
          <Eye className="size-3.5" />Preview
        </button>
      )}
      <a href={info.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${info.label} in a new tab`}
        className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-white hover:text-bssc-purple">
        <ExternalLink className="size-3.5" />{canPreview ? "" : "Open"}
      </a>
    </span>
  );
}

function PreviewModal({ info, onClose }: { info: LinkInfo; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 p-3 sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Preview ${info.label}`}>
      <div className="flex h-[85dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5">
          <span className="min-w-0 truncate text-sm font-medium text-slate-900">{info.label}</span>
          <div className="flex shrink-0 items-center gap-3">
            <a href={info.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-bssc-purple hover:underline">Open in new tab<ExternalLink className="size-3" /></a>
            <button type="button" aria-label="Close preview" onClick={onClose} className="text-slate-400 hover:text-slate-700"><X className="size-4" /></button>
          </div>
        </div>
        <iframe src={embedUrl(info.url)} title={info.label} className="w-full flex-1 border-0" referrerPolicy="no-referrer" />
        <p className="border-t border-slate-100 px-4 py-2 text-[11px] text-slate-400">Blank or &ldquo;request access&rdquo;? Set the sharing to &ldquo;Anyone with the link can view&rdquo;, or open it in a new tab.</p>
      </div>
    </div>,
    document.body,
  );
}

export function RichDescription({ text }: { text: string }) {
  const [preview, setPreview] = useState<LinkInfo | null>(null);
  return (
    <>
      <RichText text={text} special={(line, i) => {
        const m = line.match(LABELLED);
        const b = m ? null : line.match(BARE);
        if (!m && !b) return null;
        const info = describe(m ? m[2] : b![1], m ? m[1] : "");
        return <div key={i} className="min-w-0 pl-3"><LinkButton info={info} onPreview={setPreview} /></div>;
      }} />
      {preview && <PreviewModal info={preview} onClose={() => setPreview(null)} />}
    </>
  );
}
