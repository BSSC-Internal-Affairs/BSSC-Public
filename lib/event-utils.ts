import { Event } from "@/model/event";
import { DemoEvent, EventStatus, TEAM_NAME, fmtDate, fmtRange } from "@/lib/demo";

const STATUS: Record<number, EventStatus> = { 1: "coming-soon", 2: "on-going", 3: "finished", 4: "cancelled" };

export type EventRow = {
  id: string; title: string; start: string; end: string; dates: string[]; status: EventStatus; statusId: number;
  isActive: boolean; committees: string[]; memberCount: number; mine: boolean;
};

export function toRow(e: Event): EventRow {
  const dates = [...(e.dates ?? [])].sort();
  return {
    id: e.event_id, title: e.event_name, dates, start: dates[0] ?? "", end: dates[dates.length - 1] ?? "",
    status: STATUS[e.status_id] ?? "coming-soon", statusId: e.status_id, isActive: e.is_active,
    committees: e.committees ?? [], memberCount: e.member_count ?? 0, mine: !!e.mine,
  };
}

const dayNum = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d) / 86400000; };

// Consecutive days grouped into runs: [10,11,12,20] -> [[10,12],[20,20]].
export function dateRuns(dates: string[]): [string, string][] {
  const runs: [string, string][] = [];
  for (const d of [...dates].sort()) {
    const last = runs[runs.length - 1];
    if (last && dayNum(d) - dayNum(last[1]) === 1) last[1] = d;
    else runs.push([d, d]);
  }
  return runs;
}

// "10 to 12 Dec 2026, 20 Dec 2026": ranges for consecutive days, separate entries otherwise.
export function fmtDates(dates: string[]): string {
  if (!dates.length) return "Dates not set";
  return dateRuns(dates).map(([a, b]) => (a === b ? fmtDate(a) : fmtRange(a, b))).join(", ");
}

// Fields the backend does not store yet (PM, leadership, type, about). Kept in this browser only.
export type EventExtras = Partial<Pick<DemoEvent, "pm" | "pmId" | "kind" | "about" | "leadership">> & { mine?: boolean };
export const EVENT_EXTRAS_KEY = "bssc_event_extras";

export function readEventExtras(): Record<string, EventExtras> {
  try { return JSON.parse(localStorage.getItem(EVENT_EXTRAS_KEY) ?? "{}"); } catch { return {}; }
}

// API event -> the shape the event pages work with.
export function toDemoEvent(e: Event, x: EventExtras = {}): DemoEvent {
  const r = toRow(e);
  const none = "Not assigned";
  const pm = e.pm_name || none; // the PM comes from the backend (picked by Excom)
  return {
    id: r.id, title: r.title, start: r.start, end: r.end, dates: r.dates, status: r.status,
    pm, pmId: e.pm_id || undefined, kind: (e.kind || x.kind || "general") as DemoEvent["kind"],
    leadership: { pm, secretary: e.secretary_name || none, treasurer: e.treasurer_name || none },
    members: r.memberCount, mine: r.mine || !!x.mine, teams: Object.keys(TEAM_NAME), about: x.about ?? "",
  };
}
