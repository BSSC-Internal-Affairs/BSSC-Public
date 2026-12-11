"use client";

import { useState } from "react";
import { Download, FileText, Upload } from "lucide-react";
import { fileProblem, shortDateTime, sizeLabel } from "@/components/protected/ticket/request-ui";
import { FILE_EXTENSIONS } from "@/model/request";
import { addTemplate, deleteTemplate, downloadTemplate, LibraryScope, replaceTemplate, TemplateFile } from "@/service/library.service";
import { requestError } from "@/service/request.service";
import { cn } from "@/lib/utils";
import { RichText } from "@/components/protected/ticket/rich-text";

const note = "border-t border-slate-200 px-5 py-4 text-sm text-slate-500";
const link = "text-[13px] font-medium text-bssc-purple disabled:text-slate-300";

export const guidelineLines = (scope?: LibraryScope) => scope?.guideline?.body.split("\n").filter((l) => l.trim()) ?? [];

export function GuidelineText({ scope, loading }: { scope?: LibraryScope; loading: boolean }) {
  const body = scope?.guideline?.body ?? "";
  if (!body.trim()) return <p className={note}>{loading ? "Loading..." : "No guideline yet."}</p>;
  return <div className="border-t border-slate-200 px-5 py-4"><RichText text={body} /></div>;
}

// A label around a hidden file input; the picked file is checked before it is sent.
function PickFile({ children, className, disabled, onPick }: { children: React.ReactNode; className: string; disabled: boolean; onPick: (f: File) => void }) {
  return (
    <label className={cn("cursor-pointer focus-within:underline", disabled && "pointer-events-none opacity-50", className)}>
      {children}
      <input type="file" className="sr-only" disabled={disabled} accept={FILE_EXTENSIONS.map((e) => `.${e}`).join(",")}
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onPick(f); }} />
    </label>
  );
}

function useAction(reload?: () => Promise<void>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (action: () => Promise<void>, refresh = true) => {
    setBusy(true);
    setError("");
    try {
      await action();
      if (refresh) await reload?.();
    } catch (e) {
      setError(requestError(e, "That did not work, please try again."));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
}

// Download only, or with `manage` also upload, replace and delete.
export function TemplateList({ scopeId, scope, loading, manage, reload }: { scopeId: string; scope?: LibraryScope; loading: boolean; manage?: boolean; reload?: () => Promise<void> }) {
  const { busy, error, setError, run } = useAction(reload);
  const canManage = !!manage && !!scope?.canManage;
  const send = (file: File, upload: () => Promise<void>) => {
    const problem = fileProblem(file);
    if (problem) setError(problem);
    else void run(upload);
  };
  return (
    <>
      {canManage && (
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-3">
          <span className="text-xs text-slate-500">Max 50 MB per file</span>
          <PickFile disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-bssc-purple px-4 py-2.5 text-sm font-medium text-white" onPick={(f) => send(f, () => addTemplate(scopeId, f))}>
            <Upload className="size-4" />{busy ? "Working..." : "Upload"}
          </PickFile>
        </div>
      )}
      {error && <p className="border-t border-slate-200 px-5 py-3 text-sm text-red-600" role="alert">{error}</p>}
      {scope?.templates.map((t) => (
        <div key={t.id} className="flex flex-wrap items-center gap-3 border-t border-slate-200 px-5 py-3.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100"><FileText className="size-[18px] text-slate-500" /></span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-sm font-semibold text-slate-900" title={t.name}>{t.name}</span>
            <span className="text-xs text-slate-500">{sizeLabel(t.size)} · Updated {shortDateTime(t.updatedAt)}</span>
          </span>
          <button type="button" className={`flex items-center gap-1.5 ${link}`} disabled={busy} onClick={() => run(() => downloadTemplate(t), false)}>
            <Download className="size-3.5" />Download
          </button>
          {canManage && (
            <>
              <PickFile disabled={busy} className={link} onPick={(f) => send(f, () => replaceTemplate(t.id, f))}>Replace</PickFile>
              <button type="button" className="text-[13px] font-medium text-red-600 disabled:text-slate-300" disabled={busy}
                onClick={() => { if (window.confirm(`Delete ${t.name}? This cannot be undone.`)) void run(() => deleteTemplate(t.id)); }}>Delete</button>
            </>
          )}
        </div>
      ))}
      {!scope?.templates.length && <p className={note}>{loading ? "Loading..." : "No templates yet."}</p>}
    </>
  );
}

// Compact rows for narrow cards (event page).
export function TemplateLinks({ files }: { files: TemplateFile[] }) {
  const { busy, error, run } = useAction();
  return (
    <>
      {files.map((t) => (
        <button key={t.id} type="button" disabled={busy} onClick={() => run(() => downloadTemplate(t), false)}
          className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-slate-50">
          <FileText className="size-4 shrink-0 text-slate-500" />
          <span className="flex-1 truncate text-sm text-slate-900">{t.name}</span>
          <Download className="size-3.5 shrink-0 text-bssc-purple" />
        </button>
      ))}
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
    </>
  );
}
