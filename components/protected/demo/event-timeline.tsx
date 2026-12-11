"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { fmtRange } from "@/lib/demo";
import { cn } from "@/lib/utils";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BAR: Record<string, string> = {
  "coming-soon": "bg-bssc-purple", "on-going": "bg-[#6E8F19]", finished: "bg-slate-400", cancelled: "bg-red-400",
};
const dayOf = (y: number, m: number, d: number) => Date.UTC(y, m, d) / 86400000;
const parse = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return dayOf(y, m - 1, d); };

// One-year timeline of every event: just the event name, its dates and the months.
export function EventTimeline({ statusFilter = "all" }: { statusFilter?: string }) {
  const { events, can } = useDemo();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const from = dayOf(year, 0, 1);
  const to = dayOf(year + 1, 0, 1);
  const pct = (d: number) => ((d - from) / (to - from)) * 100;
  const todayD = dayOf(now.getFullYear(), now.getMonth(), now.getDate());
  const months = MONTHS.map((label, i) => ({ label, left: pct(dayOf(year, i, 1)) }));
  const rows = events
    .filter((e) => (statusFilter === "all" || e.status === statusFilter) && parse(e.end) >= from && parse(e.start) < to)
    .sort((a, b) => a.start.localeCompare(b.start));
  const nav = "flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50";
  const todayLine = todayD >= from && todayD < to
    ? <span className="pointer-events-none absolute inset-y-0 z-10 w-px bg-bssc-purple" style={{ left: `${pct(todayD + 0.5)}%` }} /> : null;
  const grid = months.map((m) => <span key={m.label} className="absolute inset-y-0 border-l border-slate-100" style={{ left: `${m.left}%` }} />);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between px-5 py-3.5">
        <h2 className="text-base font-semibold text-slate-900">Event timeline {year}</h2>
        <div className="flex items-center gap-2">
          {year !== now.getFullYear() && <button onClick={() => setYear(now.getFullYear())} className="mr-1 text-[13px] font-medium text-bssc-purple">Today</button>}
          <button onClick={() => setYear((y) => y - 1)} aria-label="Previous year" className={nav}><ChevronLeft className="size-4" /></button>
          <button onClick={() => setYear((y) => y + 1)} aria-label="Next year" className={nav}><ChevronRight className="size-4" /></button>
        </div>
      </div>

      {/* Narrow screens scroll the chart sideways instead of squashing the months. */}
      <div className="overflow-x-auto"><div className="min-w-[720px]">
      <div className="flex border-t border-slate-200 bg-slate-50">
        <div className="flex h-9 w-[160px] shrink-0 items-center sm:w-[230px] border-r border-slate-200 px-5 text-[11px] font-semibold text-slate-500 uppercase">Event</div>
        <div className="relative h-9 flex-1">
          {months.map((m) => <span key={m.label} className="absolute inset-y-0 flex items-center border-l border-slate-200 pl-2 text-xs font-semibold text-slate-600" style={{ left: `${m.left}%` }}>{m.label}</span>)}
          {todayLine}
        </div>
      </div>

      {rows.map((e) => {
        const s = Math.max(parse(e.start), from), t = Math.min(parse(e.end) + 1, to);
        const left = pct(s), right = pct(t);
        const labelLeft = left > 70;
        // Only members of the event and people who can manage events may open it.
        const open = e.mine || can("event.update");
        const Wrap: React.ElementType = open ? Link : "div";
        const linkProps = open ? { href: `/dashboard/event/${e.id}` } : {};
        return (
          <div key={e.id} className="flex border-t border-slate-200">
            <Wrap {...linkProps} className={cn("flex h-14 w-[160px] shrink-0 flex-col sm:w-[230px] justify-center border-r border-slate-200 px-5", open && "hover:bg-slate-50")}>
              <span className="truncate text-sm font-semibold text-slate-900">{e.title}</span>
              <span className="truncate text-xs text-slate-500">{fmtRange(e.start, e.end)}</span>
            </Wrap>
            <div className="relative h-14 flex-1">
              {grid}
              {todayLine}
              <Wrap {...linkProps} title={`${e.title}: ${fmtRange(e.start, e.end)}`}
                className={cn("absolute top-1/2 h-3 -translate-y-1/2 rounded-full", BAR[e.status])}
                style={{ left: `${left}%`, width: `max(${right - left}%, 10px)` }} />
              <Wrap {...linkProps} className={cn("absolute top-1/2 -translate-y-1/2 text-xs font-medium whitespace-nowrap text-slate-700", open && "hover:text-bssc-purple")}
                style={labelLeft ? { right: `calc(${100 - left}% + 8px)` } : { left: `calc(${right}% + 8px)` }}>{e.title}</Wrap>
            </div>
          </div>
        );
      })}
      </div></div>
      {!rows.length && <div className="border-t border-slate-200 px-5 py-6 text-sm text-slate-400">No events in {year}.</div>}
    </div>
  );
}
