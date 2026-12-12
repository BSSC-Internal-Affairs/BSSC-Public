"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Cake, CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin, X } from "lucide-react";
import { EventRow, toRow } from "@/lib/event-utils";
import { listAllEvents } from "@/service/event.service";
import { listRequests } from "@/service/request.service";
import { listSchedule } from "@/service/eventtask.service";
import { EventTask } from "@/model/eventtask";
import { RequestTicket } from "@/model/request";
import { useBirthdays, useCanSeeBirthdays } from "@/components/protected/library/use-birthdays";
import { fmtDate, getBirthdaysInMonth } from "@/lib/demo";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const PURPLE = "#7F5EA9";
const YELLOW = "#F4B344";
const BLUE = "#367CB7";
const GREEN = "#6E8F19";
const TEAL = "#0F9F8F";

const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

type Item = {
  id: string;
  date: string;
  title: string;
  meta: string;
  detail?: string;
  time?: string;
  location?: string;
  kind: "event" | "ticket" | "task" | "schedule" | "birthday";
  color: string;
  href?: string;
};

type DeadlineCalendarProps = {
  title?: string;
  showBirthdays?: boolean;
  // all: every event, task and ticket (home dashboard). design: only the design-revision tickets and their events.
  // none: no work items at all, only birthdays (External Affairs page for people outside Team Design Revision).
  work?: "all" | "design" | "none";
};

export function DeadlineCalendar({
  title = "Deadline calendar",
  showBirthdays = false,
  work = "all",
}: DeadlineCalendarProps) {
  const canSeeBirthdays = useCanSeeBirthdays();
  const birthdayList = useBirthdays(showBirthdays && canSeeBirthdays);
  // Real data: events from the event API and ticket deadlines from the ticket API.
  const [events, setEvents] = useState<EventRow[]>([]);
  const [tickets, setTickets] = useState<RequestTicket[]>([]);
  const [tasks, setTasks] = useState<{ event: EventRow; task: EventTask }[]>([]);
  useEffect(() => {
    if (work === "none") { setEvents([]); setTickets([]); setTasks([]); return; }
    let cancelled = false;
    listAllEvents()
      .then(async (l) => {
        const rows = l.map(toRow);
        if (cancelled) return;
        setEvents(rows);
        if (work !== "all") return;
        // Deadlines of every to-do and paperwork step of every event, in one request.
        const byId = new Map(rows.filter((e) => e.status !== "cancelled").map((e) => [e.id, e]));
        const schedule = await listSchedule().catch(() => []);
        if (cancelled) return;
        setTasks(schedule.flatMap((s) => { const event = byId.get(s.eventId); return event ? s.tasks.map((task) => ({ event, task })) : []; }));
      })
      .catch(() => { if (!cancelled) setEvents([]); });
    listRequests({ limit: 100 }).then((p) => { if (!cancelled) setTickets(p.items); }).catch(() => setTickets([]));
    return () => { cancelled = true; };
  }, [work]);
  const now = new Date();
  const todayIso = iso(now.getFullYear(), now.getMonth(), now.getDate());
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const items = useMemo<Item[]>(() => {
    const shownTickets = work === "design" ? tickets.filter((t) => t.recipient === "design-revision") : tickets;
    const designEvents = new Set(shownTickets.map((t) => t.eventId).filter(Boolean));
    const list: Item[] = [
      ...events
        .filter((e) => e.status !== "cancelled" && (work !== "design" || designEvents.has(e.id)))
        .flatMap((e) =>
          e.dates.map((date, i): Item => ({
            id: `ev-${e.id}-${date}`, date, title: e.title, kind: "event", color: PURPLE, href: `/dashboard/event/${e.id}`,
            meta: e.dates.length > 1 ? `Event day ${i + 1} of ${e.dates.length}` : "Event day",
          })),
        ),
      ...shownTickets
        .filter((t) => t.deadline && (t.status === "draft" || t.status === "submitted" || t.status === "revision"))
        .map((t) => ({
          id: `tk-${t.id}`,
          date: t.deadline,
          title: t.title,
          meta: `Ticket, ${t.kind === "event" ? t.eventName : t.divisionName || "General"}`,
          kind: "ticket" as const,
          color: YELLOW,
          href: `/dashboard/ticket/${t.id}`,
        })),
      ...tasks
        // Skip finished to-dos, EXCOM forward steps and the linked copies (same document as the event paperwork).
        .filter(({ task: t }) => t.deadline && t.status !== "done" && t.step !== "forward" && !t.linked)
        .map(({ event: e, task: t }): Item => ({
          id: `tsk-${e.id}-${t.id}`,
          date: t.deadline,
          title: t.title,
          meta: `Task, ${e.title}${t.group ? ` · ${t.group}` : ""}${t.optional ? " (optional)" : ""}`,
          kind: "task",
          color: TEAL,
          href: `/dashboard/event/${e.id}`,
        })),
    ];

    if (showBirthdays) {
      // Include birthdays for the viewed month (plus adjacent months for leading/trailing cells)
      const prev = new Date(view.y, view.m - 1, 1);
      const next = new Date(view.y, view.m + 1, 1);
      const monthPairs: [number, number][] = [
        [prev.getFullYear(), prev.getMonth()],
        [view.y, view.m],
        [next.getFullYear(), next.getMonth()],
      ];
      for (const [yy, mm] of monthPairs) {
        for (const { date, birthday } of getBirthdaysInMonth(birthdayList, yy, mm)) {
          const divLabel = birthday.subdivision
            ? `${birthday.division} · ${birthday.subdivision}`
            : birthday.division;
          list.push({
            id: `bd-${birthday.id}-${date}`,
            date,
            title: `Ulang Tahun ${birthday.name}`,
            meta: `Birthday · ${divLabel}`,
            detail: `${birthday.role} — jangan lupa kirim ucapan ulang tahun!`,
            kind: "birthday",
            color: GREEN,
          });
        }
      }
    }

    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [events, tickets, tasks, work, showBirthdays, birthdayList, view.y, view.m]);

  const move = (by: number) =>
    setView(({ y, m }) => {
      const d = new Date(y, m + by, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const lead = (new Date(view.y, view.m, 1).getDay() + 6) % 7;
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const total = Math.ceil((lead + days) / 7) * 7;
  const cells = Array.from({ length: total }, (_, i) => {
    const d = new Date(view.y, view.m, 1 - lead + i);
    return {
      day: d.getDate(),
      inMonth: d.getMonth() === view.m,
      date: iso(d.getFullYear(), d.getMonth(), d.getDate()),
    };
  });

  const isCurrent = view.y === now.getFullYear() && view.m === now.getMonth();
  const prefix = `${view.y}-${String(view.m + 1).padStart(2, "0")}`;
  const listed = selectedDate
    ? items.filter((i) => i.date === selectedDate)
    : items.filter((i) => i.date.startsWith(prefix) && (!isCurrent || i.date >= todayIso));

  const nav = "flex size-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50";

  const handleSelectDate = (date: string, inMonth: boolean) => {
    if (!inMonth) {
      const [y, m] = date.split("-").map(Number);
      setView({ y, m: m - 1 });
    }
    setSelectedDate((prev) => (prev === date ? null : date));
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-5 py-[18px]">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold whitespace-nowrap text-slate-900">{title}</h2>
          <div className="flex items-center gap-1.5">
            {(!isCurrent || selectedDate) && (
              <button
                type="button"
                onClick={() => {
                  setView({ y: now.getFullYear(), m: now.getMonth() });
                  setSelectedDate(todayIso);
                }}
                className="mr-0.5 text-xs font-medium text-bssc-purple hover:underline"
              >
                Today
              </button>
            )}
            <button type="button" onClick={() => move(-1)} aria-label="Previous month" className={nav}>
              <ChevronLeft className="size-4" />
            </button>
            <span className="w-[78px] text-center text-[13px] font-medium whitespace-nowrap text-slate-600">
              {MONTHS[view.m].slice(0, 3)} {view.y}
            </span>
            <button type="button" onClick={() => move(1)} aria-label="Next month" className={nav}>
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>

        <div>
          <div className="grid h-6 grid-cols-7 items-center text-center text-xs font-medium text-slate-400">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-7 gap-y-2">
            {cells.map((c, i) => {
              const dayItems = items.filter((it) => it.date === c.date);
              const colors = c.inMonth ? Array.from(new Set(dayItems.map((it) => it.color))) : [];
              const today = c.date === todayIso;
              const selected = c.date === selectedDate;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSelectDate(c.date, c.inMonth)}
                  title={
                    dayItems.length > 0
                      ? `${fmtDate(c.date)}: ${dayItems.map((x) => x.title).join(", ")}`
                      : fmtDate(c.date)
                  }
                  className={cn(
                    "relative flex h-11 items-center justify-center rounded-lg transition",
                    selected
                      ? "bg-[#F3EEF9] ring-1 ring-bssc-purple"
                      : "hover:bg-slate-50",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-full text-[13px] transition",
                      today
                        ? "bg-bssc-purple font-medium text-white"
                        : selected
                          ? "font-semibold text-bssc-purple"
                          : c.inMonth
                            ? "text-slate-900"
                            : "text-slate-300",
                    )}
                  >
                    {c.day}
                  </span>
                  <span className="absolute bottom-[3px] left-1/2 flex h-[5px] -translate-x-1/2 gap-[3px]">
                    {colors.map((col) => (
                      <span key={col} className="size-[5px] rounded-full" style={{ background: col }} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-bssc-purple" />
            Event
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#F4B344]" />
            Ticket
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#0F9F8F]" />
            Task
          </span>
          {showBirthdays && (
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#6E8F19]" />
              Birthday
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-400">Klik tanggal untuk melihat agenda di hari tersebut.</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between px-5 pt-[18px] pb-3">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 text-bssc-purple" />
            <h2 className="text-base font-semibold text-slate-900">
              {selectedDate
                ? `Agenda · ${fmtDate(selectedDate)}`
                : isCurrent
                  ? "Upcoming agendas"
                  : `Agendas in ${MONTHS[view.m]} ${view.y}`}
            </h2>
          </div>
          {selectedDate && (
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              className="inline-flex items-center gap-1 text-xs font-medium text-bssc-purple hover:underline"
            >
              <X className="size-3.5" />
              Semua
            </button>
          )}
        </div>

        {listed.map((u) => {
          const content = (
            <div className="flex items-start gap-3 border-t border-slate-200 px-5 py-3.5 hover:bg-slate-50">
              <div
                className={cn(
                  "flex size-11 shrink-0 flex-col items-center justify-center rounded-lg",
                  u.kind === "birthday" ? "bg-[#EEF5D3] text-[#587012]" : "bg-slate-100",
                )}
              >
                {u.kind === "birthday" ? (
                  <Cake className="size-5" />
                ) : (
                  <>
                    <span className="text-[10px] leading-3 font-semibold text-slate-500">
                      {MONTHS[Number(u.date.slice(5, 7)) - 1].slice(0, 3).toUpperCase()}
                    </span>
                    <span className="text-base leading-5 font-bold text-slate-900">{u.date.slice(8)}</span>
                  </>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-slate-900">{u.title}</div>
                <div className="text-xs text-slate-500">{u.meta}</div>
                {(u.time || u.location) && (
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                    {u.time && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" />
                        {u.time}
                      </span>
                    )}
                    {u.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3" />
                        {u.location}
                      </span>
                    )}
                  </div>
                )}
                {selectedDate && u.detail && (
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{u.detail}</p>
                )}
              </div>
              <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: u.color }} />
            </div>
          );

          return u.href ? (
            <Link key={u.id} href={u.href} className="block">
              {content}
            </Link>
          ) : (
            <div key={u.id}>{content}</div>
          );
        })}

        {!listed.length && (
          <div className="border-t border-slate-200 px-5 py-5 text-center text-sm text-slate-400">
            {selectedDate ? `Tidak ada agenda pada ${fmtDate(selectedDate)}.` : "No upcoming agendas."}
          </div>
        )}
      </div>
    </div>
  );
}
