"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listDirectory, setLeadership } from "@/service/event.service";
import { fmtDates } from "@/lib/event-utils";
import type { DirectoryPerson } from "@/model/event";
import { Calendar, Lock, User, Users } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { EVENT_KIND, EventKind, EventStatus, eventStatusLabel, fmtRange } from "@/lib/demo";
import { EventTimeline } from "@/components/protected/demo/event-timeline";
import { cn } from "@/lib/utils";
import { PersonSelect } from "@/components/protected/demo/person-select";
import { DateListPicker } from "@/components/protected/demo/date-list-picker";
import { createEventFull } from "@/service/event.service";
import { toDemoEvent } from "@/lib/event-utils";
import { Btn, EventBadge, Field, Page, PageHeader, Pills, inputCls } from "@/components/protected/demo/ui";

type Tab = "all" | EventStatus;

export default function EventPage() {
  const { events, createEvent, can, has, reloadEvents } = useDemo();
  useEffect(() => { void reloadEvents(); }, [reloadEvents]);
  const [err, setErr] = useState("");
  const [directory, setDirectory] = useState<DirectoryPerson[]>([]);
  useEffect(() => { listDirectory().then(setDirectory).catch(() => {}); }, []);
  const [tab, setTab] = useState<Tab>("all");
  const [creating, setCreating] = useState(false);
  const [view, setView] = useState<"cards" | "timeline">("cards");
  const [form, setForm] = useState({ title: "", dates: [] as string[], kind: "general" as EventKind, pm: "", secretary: "", treasurer: "" });

  const count = (s: Tab) => (s === "all" ? events.length : events.filter((e) => e.status === s).length);
  const items = (["all", "coming-soon", "on-going", "finished", "cancelled"] as Tab[]).map((k) => ({
    key: k, label: k === "all" ? "All" : eventStatusLabel[k], count: count(k),
  }));
  // On-going first, then upcoming by date, then finished and cancelled (latest first).
  const ORDER: Record<EventStatus, number> = { "on-going": 0, "coming-soon": 1, finished: 2, cancelled: 3 };
  const shown = events.filter((e) => tab === "all" || e.status === tab).sort((a, b) =>
    ORDER[a.status] - ORDER[b.status] || (ORDER[a.status] < 2 ? a.start.localeCompare(b.start) : b.start.localeCompare(a.start)));

  async function create() {
    if (!form.title || form.dates.length === 0) return;
    setErr("");
    const pmUser = directory.find((u) => u.userId === form.pm);
    const name = (id: string) => directory.find((u) => u.userId === id)?.fullname ?? "Not assigned";
    try {
      const saved0 = await createEventFull({ eventName: form.title, dates: form.dates, kind: form.kind, ...(form.pm ? { pmId: form.pm } : {}) });
      // Secretary and Treasurer are stored by their own endpoint.
      const saved = form.secretary || form.treasurer ? await setLeadership(saved0.event_id, { secretaryId: form.secretary, treasurerId: form.treasurer }) : saved0;
      createEvent(toDemoEvent(saved, {
        kind: form.kind, mine: true,
        leadership: { pm: pmUser?.fullname ?? "Not assigned", secretary: name(form.secretary), treasurer: name(form.treasurer) },
      }));
    } catch (e) {
      const m = (e as { response?: { data?: { error?: string } } }).response?.data?.error;
      setErr(m ?? "Could not create the event");
      return;
    }
    setForm({ title: "", dates: [], kind: "general", pm: "", secretary: "", treasurer: "" });
    setCreating(false);
  }

  return (
    <Page>
      <PageHeader title="Event" description="Everyone sees a summary; open the events you are part of for the details"
        action={(has("event.manage") || can("event.create")) ? <Btn variant="primary" plus onClick={() => setCreating((v) => !v)}>Create event</Btn> : undefined} />
      {creating && (
        <div className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">New event</h2>
            <p className="text-[13px] text-slate-500">The event type decides the submission schedule (proposal to EXCOM and SSO, LPJ or LAK).</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_240px]">
            <Field label="Title"><input className={inputCls} value={form.title} placeholder="e.g. BSSC Charity Day 2027" onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="Event type">
              <select className={inputCls} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as EventKind })}>
                {(Object.keys(EVENT_KIND) as EventKind[]).map((k) => <option key={k} value={k}>{EVENT_KIND[k]}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Event dates"><DateListPicker value={form.dates} onChange={(dates) => setForm({ ...form, dates })} /></Field>
          <div className="grid gap-4 sm:grid-cols-3">
            {([["pm", "Project Manager"], ["secretary", "Secretary"], ["treasurer", "Treasurer"]] as const).map(([k, label]) => (
              <Field key={k} label={label}>
                <PersonSelect value={form[k]} emptyLabel="Not assigned" onChange={(id) => setForm({ ...form, [k]: id })}
                  options={directory.map((u) => ({ id: u.userId, name: u.fullname, label: u.label }))} />
              </Field>
            ))}
          </div>
          {err && <p className="text-[13px] text-red-600">{err}</p>}
          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <Btn onClick={() => setCreating(false)}>Cancel</Btn>
            <Btn variant="primary" disabled={!form.title.trim() || !form.dates.length} onClick={create}>Create event</Btn>
          </div>
        </div>
      )}
      <div className="flex items-center justify-between gap-4">
        <Pills items={items} value={tab} onChange={setTab} />
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[13px] font-medium">
          {(["cards", "timeline"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} className={cn("rounded-md px-3 py-1.5 capitalize", view === v ? "bg-white text-slate-900 shadow-sm" : "text-slate-500")}>{v}</button>
          ))}
        </div>
      </div>
      {view === "timeline" ? <EventTimeline statusFilter={tab} /> : (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((e) => {
          // Only members of the event and people who can manage events may open it; everyone else sees the card only.
          const open = e.mine || can("event.update");
          const Wrap: React.ElementType = open ? Link : "div";
          return (
          <Wrap key={e.id} {...(open ? { href: `/dashboard/event/${e.id}` } : {})} className={cn("group flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5", open && "transition hover:border-bssc-purple/40 hover:shadow-sm")}>
            <div className="flex items-center justify-between gap-2">
              <EventBadge status={e.status} />
              {e.mine
                ? <span className="rounded-full bg-[#F3EEF9] px-2.5 py-[3px] text-xs leading-[15px] font-medium text-bssc-purple">My event</span>
                : <span className="flex items-center gap-1 text-xs text-slate-400"><Lock className="size-[13px]" />Summary only</span>}
            </div>
            <div className="flex flex-col gap-1">
              <h3 className={cn("text-lg leading-[22px] font-bold text-slate-900", open && "group-hover:text-bssc-purple")}>{e.title}</h3>
              <span className="text-xs text-slate-500">{EVENT_KIND[e.kind]}</span>
            </div>
            <div className="flex flex-col gap-1.5 text-[13px] text-slate-600">
              <span className="flex items-center gap-2"><Calendar className="size-4 shrink-0 text-slate-400" />{e.dates && e.dates.length > 1 ? fmtDates(e.dates) : fmtRange(e.start, e.end)}</span>
              <span className="flex items-center gap-2"><User className="size-4 shrink-0 text-slate-400" />{e.pm === "Not assigned" ? <span className="text-slate-400">No PM yet</span> : `PM: ${e.pm}`}</span>
            </div>
            <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-[13px]">
              <span className="flex items-center gap-1.5 text-slate-500"><Users className="size-4" />{e.mine ? `${e.members} members` : "Members hidden"}</span>
              {open ? <span className="font-medium text-bssc-purple">{e.mine ? "Open event →" : "View event →"}</span> : <span className="text-slate-400">Members only</span>}
            </div>
          </Wrap>
          );
        })}
        {!shown.length && (
          <div className="col-span-full rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center text-sm text-slate-500">
            No events here yet.
          </div>
        )}
      </div>
      )}
    </Page>
  );
}
