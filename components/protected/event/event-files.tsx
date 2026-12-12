"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Eye, FileText, FolderOpen, Link2, Search } from "lucide-react";
import { Badge, Card, inputCls } from "@/components/protected/demo/ui";
import { FilePreview, sizeLabel } from "@/components/protected/ticket/request-ui";
import { embedUrl } from "@/components/protected/event/task-attachments";
import { requestError } from "@/service/request.service";
import { downloadTaskFile, taskFileUrl } from "@/service/eventtask.service";
import type { EventTask, TaskFile } from "@/model/eventtask";
import { cn } from "@/lib/utils";

type Row = { file: TaskFile; task: EventTask; category: string };
const EVENT_CAT = "PM & event paperwork";

// Every file and link attached to any to-do of the event, in one place, grouped by division and linked back to its to-do.
export function EventFiles({ eventId, tasks, committees, onOpenTask }: {
  eventId: string; tasks: EventTask[]; committees: { id: string; name: string }[]; onOpenTask: (t: EventTask) => void;
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [kind, setKind] = useState<"all" | "file" | "link">("all");
  const [phase, setPhase] = useState<"all" | "before" | "after">("all");
  const [preview, setPreview] = useState<Row | null>(null);
  const [embed, setEmbed] = useState<TaskFile | null>(null);
  const [error, setError] = useState("");

  const rows = useMemo<Row[]>(() => {
    const name = (id: string | null) => (id ? committees.find((c) => c.id === id)?.name ?? "Division" : EVENT_CAT);
    return tasks.flatMap((t) => t.files.map((file) => ({ file, task: t, category: name(t.committeeId) })))
      .sort((a, b) => b.file.createdAt.localeCompare(a.file.createdAt));
  }, [tasks, committees]);

  const cats = useMemo(() => {
    const n = new Map<string, number>();
    rows.forEach((r) => n.set(r.category, (n.get(r.category) ?? 0) + 1));
    return [...n.entries()].sort(([a], [b]) => (a === EVENT_CAT ? -1 : b === EVENT_CAT ? 1 : a.localeCompare(b)));
  }, [rows]);

  const needle = q.trim().toLowerCase();
  const shown = rows.filter((r) => (cat === "all" || r.category === cat) && (kind === "all" || r.file.kind === kind)
    && (phase === "all" || r.task.phase === phase)
    && (!needle || `${r.file.name} ${r.task.title} ${r.file.uploader}`.toLowerCase().includes(needle)));
  const grouped = cats.map(([c]) => [c, shown.filter((r) => r.category === c)] as const).filter(([, l]) => l.length);
  const missing = tasks.filter((t) => t.needsFile && !t.optional && t.files.length === 0 && t.status !== "done");

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input className={cn(inputCls, "pl-9")} placeholder="Search file, to-do or uploader" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className={cn(inputCls, "w-auto")} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            <option value="all">Files & links</option><option value="file">Files only</option><option value="link">Links only</option>
          </select>
          <select className={cn(inputCls, "w-auto")} value={phase} onChange={(e) => setPhase(e.target.value as typeof phase)}>
            <option value="all">Before & after</option><option value="before">Before event</option><option value="after">After event</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          {[["all", "All", rows.length] as const, ...cats.map(([c, n]) => [c, c, n] as const)].map(([key, label, n]) => (
            <button key={key} onClick={() => setCat(key)} className={cn("rounded-full px-3 py-1 text-sm", cat === key ? "bg-bssc-purple text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200")}>{label} <span className="opacity-70">{n}</span></button>
          ))}
        </div>
      </Card>
      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      {rows.length === 0 && <Card className="flex items-center gap-2 p-5 text-sm text-slate-400"><FolderOpen className="size-4" />No files yet. Anything attached to a to-do shows up here automatically.</Card>}
      {rows.length > 0 && grouped.length === 0 && <Card className="p-5 text-sm text-slate-400">Nothing matches the filters.</Card>}
      {grouped.map(([c, list]) => (
        <section key={c} className="space-y-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700"><FolderOpen className="size-4 text-slate-400" />{c}<span className="font-normal text-slate-400">{list.length}</span></h3>
          <Card className="divide-y divide-slate-100">
            {list.map((r) => (
              <div key={`${r.task.id}-${r.file.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-sm">
                {r.file.kind === "link" ? <Link2 className="size-4 shrink-0 text-slate-400" /> : <FileText className="size-4 shrink-0 text-slate-400" />}
                <div className="min-w-0 flex-1">
                  {r.file.kind === "link"
                    ? <a href={r.file.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1 truncate font-medium text-bssc-purple hover:underline">{r.file.name}<ExternalLink className="size-3 shrink-0" /></a>
                    : <button type="button" onClick={() => setPreview(r)} className="max-w-full truncate text-left font-medium text-bssc-purple hover:underline">{r.file.name}</button>}
                  <div className="truncate text-xs text-slate-500">
                    From to-do: <button type="button" onClick={() => onOpenTask(r.task)} className="text-slate-700 underline decoration-dotted hover:text-bssc-purple">{r.task.title}</button>
                    {r.file.kind === "file" && ` · ${sizeLabel(r.file.size)}`}{r.file.uploader && ` · ${r.file.uploader}`}{r.file.createdAt && ` · ${new Date(r.file.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`}
                  </div>
                </div>
                <Badge tone={r.task.phase === "before" ? "violet" : "slate"}>{r.task.phase === "before" ? "Before" : "After"}</Badge>
                {r.file.kind === "link" && embedUrl(r.file.url) && <button type="button" onClick={() => setEmbed(r.file)} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-bssc-purple"><Eye className="size-3.5" />Preview</button>}
              </div>
            ))}
          </Card>
        </section>
      ))}

      {missing.length > 0 && (
        <Card className="p-4">
          <div className="mb-2 text-sm font-semibold text-slate-700">Still waiting for a file <span className="font-normal text-slate-400">{missing.length}</span></div>
          <ul className="space-y-1 text-sm">
            {missing.map((t) => (
              <li key={t.id}><button type="button" onClick={() => onOpenTask(t)} className="text-left text-slate-600 hover:text-bssc-purple hover:underline">{t.title}</button>
                <span className="text-xs text-slate-400"> · {t.committeeId ? committees.find((c) => c.id === t.committeeId)?.name ?? "Division" : EVENT_CAT}{t.deadline ? ` · due ${t.deadline}` : ""}</span></li>
            ))}
          </ul>
        </Card>
      )}

      {embed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4" onClick={() => setEmbed(null)} role="dialog" aria-modal="true" aria-label={`Preview ${embed.name}`}>
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5">
              <span className="min-w-0 truncate text-sm font-medium text-slate-900">{embed.name}</span>
              <a href={embed.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-bssc-purple hover:underline">Open in Drive<ExternalLink className="size-3" /></a>
            </div>
            <iframe src={embedUrl(embed.url)} title={embed.name} className="w-full flex-1 border-0" referrerPolicy="no-referrer" />
          </div>
        </div>
      )}
      {preview && (
        <FilePreview ticketId="" src={taskFileUrl(eventId, preview.task.id, preview.file.id)} file={{ ...preview.file, messageId: null }} onClose={() => setPreview(null)}
          onDownload={() => void downloadTaskFile(eventId, preview.task.id, preview.file).catch((e) => setError(requestError(e, "Download failed.")))} />
      )}
    </div>
  );
}
