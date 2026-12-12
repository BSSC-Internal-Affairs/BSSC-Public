"use client";

import Link from "next/link";
import { useState } from "react";
import { shiftWorkdays } from "@/lib/demo";
import { Badge, Card } from "@/components/protected/demo/ui";
import { EventTask } from "@/model/eventtask";
import { cn } from "@/lib/utils";

const DAY = 86_400_000;
const toDay = (d: string) => new Date(`${d}T00:00:00`);
const today = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
const fmt = (d: string) => toDay(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

// "H-50" / "H" / "H+7": calendar days from the event day (start for before-event tasks, end for after-event tasks).
export function hMark(deadline: string, phase: EventTask["phase"], start: string, end: string): string {
  const base = phase === "after" ? end : start;
  if (!deadline || !base) return "";
  const n = Math.round((toDay(deadline).getTime() - toDay(base).getTime()) / DAY);
  return n === 0 ? "H" : n < 0 ? `H${n}` : `H+${n}`;
}

const TARGET: Record<string, string> = { excom: "EXCOM", "sso-bsq": "SSO BSQ", tfi: "TFI", "design-team": "Design Revision Team", "design-revision": "Team Design Revision", soa: "SOA" };
const KIND: Record<string, { label: string; tone: "slate" | "purple" | "violet" | "yellow" }> = {
  doc: { label: "Document", tone: "slate" },
  send: { label: "Send to EXCOM", tone: "yellow" },
  forward: { label: "EXCOM sends", tone: "violet" },
  manual: { label: "Approval", tone: "purple" },
};

// Every dated to-do of the event on one schedule, so the H- / H+ of each deadline can be read in one place.
export function LiveTimeline({ tasks, start, end, isExcom, onOpenTasks }: {
  tasks: EventTask[]; start: string; end: string; isExcom: boolean; onOpenTasks?: () => void;
}) {
  const now = today().getTime();
  const base = tasks
    .filter((t) => !t.optional && !!t.deadline && !(t.linked && t.committeeId) && (t.step !== "forward" || isExcom));

  type Row = { key: string; task: EventTask; date: string; title: string; approval: boolean; h: string };
  // "All days" counts calendar days; "Workdays" skips Sundays and national holidays (like the proposal table below).
  // Deadlines that go to SSO never fall on a Sunday in either view; EXCOM deadlines may.
  const [mode, setMode] = useState<"all" | "work">("all");
  const place = (t: EventTask, date: string, offset: number | null | undefined): { date: string; h: string } => {
    const anchor = t.phase === "after" || t.anchor === "end" ? end : start;
    if (mode === "work" && offset != null && anchor) {
      return { date: shiftWorkdays(anchor, offset), h: offset === 0 ? "H" : offset < 0 ? `H${offset}` : `H+${offset}` };
    }
    return { date, h: hMark(date, t.phase, start, end) };
  };
  const rows: Row[] = [];
  for (const t of base) {
    const label = t.step === "forward" ? t.title : t.step === "send" ? `${t.group ? `${t.group}: ` : ""}Sent to EXCOM` : t.title;
    const due = place(t, t.deadline, t.offset);
    rows.push({ key: t.id, task: t, date: due.date, h: due.h, title: label, approval: false });
    // Send / forward / approval steps also have the day the approval is expected ("Approved by EXCOM", "Approved by SSO BSQ", ...).
    if (t.approveBy && (t.step === "send" || t.step === "forward" || t.step === "manual")) {
      const by = t.step === "send" ? "EXCOM" : TARGET[t.target] ?? t.target;
      const ok = place(t, t.approveBy, t.approveOffset);
      rows.push({ key: `${t.id}:approved`, task: t, date: ok.date, h: ok.h, title: `${t.group ? `${t.group}: ` : ""}Approved by ${by}`, approval: true });
    }
  }
  rows.sort((a, b) => a.date.localeCompare(b.date) || Number(a.approval) - Number(b.approval) || a.title.localeCompare(b.title));

  const state = ({ task: t, date, approval }: Row): { text: string; tone: "green" | "yellow" | "red" | "slate" } => {
    if (approval) {
      const ok = t.step === "send" ? t.requestStatus === "approved" : t.status === "done";
      if (ok) return { text: "Approved", tone: "green" };
      if (t.step === "send" && t.requestStatus === "revision") return { text: "Needs revision", tone: "red" };
      return toDay(date).getTime() < now ? { text: "Overdue", tone: "red" } : { text: "Waiting", tone: "slate" };
    }
    if (t.step === "send") {
      if (t.requestStatus === "approved" || t.requestStatus === "submitted") return { text: "Sent", tone: "green" };
      if (t.requestStatus === "revision") return { text: "Needs revision", tone: "red" };
    }
    if (t.step === "forward" || t.step === "manual") {
      if (t.status === "done" || t.status === "progress") return { text: "Sent", tone: "green" };
    }
    if (t.status === "done" || (t.step === "doc" && t.files.length > 0)) return { text: t.step === "doc" ? "Ready" : "Done", tone: "green" };
    if (toDay(date).getTime() < now) return { text: "Overdue", tone: "red" };
    return { text: "To do", tone: "slate" };
  };

  // First upcoming row gets the "today" divider in front of it.
  const firstUpcoming = rows.findIndex((r) => toDay(r.date).getTime() >= now);

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-3">
        <div>
          <div className="text-sm font-semibold text-slate-900">Live schedule</div>
          <p className="mt-0.5 text-[13px] text-slate-500">Every dated to-do of this event, counted from the event day (H = {fmt(start)}). {mode === "work" ? "Workdays skip Sundays and national holidays." : "All days counts every calendar day; deadlines to SSO are moved off Sundays, EXCOM deadlines can be any day."} This list updates as tasks change.</p>
        </div>
        <div className="flex items-center gap-2">
          <div role="tablist" aria-label="Count days" className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {([["all", "All days"], ["work", "Workdays"]] as const).map(([k, label]) => (
              <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => setMode(k)}
                className={cn("rounded-md px-3 py-1 text-[13px] font-medium", mode === k ? "bg-white text-bssc-purple shadow-sm" : "text-slate-500 hover:text-slate-800")}>{label}</button>
            ))}
          </div>
        </div>
        {onOpenTasks && <button type="button" onClick={onOpenTasks} className="text-[13px] font-medium text-bssc-purple hover:underline">Open tasks</button>}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-slate-50"><tr>
            {["When", "Date", "To-do", "Status"].map((h) => <th key={h} className="px-5 py-2.5 text-left text-[11px] font-semibold uppercase text-slate-500">{h}</th>)}
          </tr></thead>
          <tbody>
            {rows.map((r, i) => {
              const t = r.task;
              const st = state(r);
              const k = r.approval ? { label: "Approval", tone: "purple" as const } : KIND[t.step] ?? { label: t.committeeId ? "Division" : "Task", tone: "slate" as const };
              return (
                <tr key={r.key} className={cn("border-t border-slate-200", i === firstUpcoming && "border-t-2 border-t-bssc-purple")}>
                  <td className="px-5 py-2.5 font-semibold whitespace-nowrap text-slate-900">{r.h}</td>
                  <td className="px-5 py-2.5 whitespace-nowrap text-slate-600">{fmt(r.date)}</td>
                  <td className="px-5 py-2.5 text-slate-900">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>{r.title}</span>
                      <Badge tone={k.tone}>{k.label}</Badge>
                      {t.step === "send" && t.requestId && <Link href={`/dashboard/ticket/${t.requestId}`} className="text-xs font-medium text-bssc-purple hover:underline">Ticket</Link>}
                    </div>
                  </td>
                  <td className="px-5 py-2.5"><Badge tone={st.tone}>{st.text}</Badge></td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={4} className="px-5 py-4 text-sm text-slate-500">No dated to-dos yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
