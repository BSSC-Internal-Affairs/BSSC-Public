"use client";

import Link from "next/link";
import { useState } from "react";
import { Calendar, Lock, User, Users } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { EVENT_KIND, EventKind, EventStatus, eventStatusLabel, fmtRange, TEAM_NAME } from "@/lib/demo";
import { EventTimeline } from "@/components/protected/demo/event-timeline";
import { cn } from "@/lib/utils";
import { Btn, EventBadge, Field, Page, PageHeader, Pills, inputCls } from "@/components/protected/demo/ui";

type Tab = "all" | EventStatus;

export default function EventPage() {
  const { events, createEvent, users, can } = useDemo();
  const [tab, setTab] = useState<Tab>("all");
  const [creating, setCreating] = useState(false);
  const [view, setView] = useState<"cards" | "timeline">("cards");
  const [form, setForm] = useState({ title: "", start: "", end: "", kind: "general" as EventKind, pm: "", secretary: "", treasurer: "" });

  const count = (s: Tab) => (s === "all" ? events.length : events.filter((e) => e.status === s).length);
  const items = (["all", "coming-soon", "on-going", "finished", "cancelled"] as Tab[]).map((k) => ({
    key: k, label: k === "all" ? "All" : eventStatusLabel[k], count: count(k),
  }));
  const shown = events.filter((e) => tab === "all" || e.status === tab);

  function create() {
    if (!form.title || !form.start) return;
    const id = `e${Date.now()}`;
    const pmUser = users.find((u) => u.id === form.pm);
    const name = (id: string) => users.find((u) => u.id === id)?.name ?? "Not assigned";
    createEvent({
      id, title: form.title, start: form.start, end: form.end || form.start, status: "coming-soon", kind: form.kind,
      pm: pmUser?.name ?? "Not assigned", pmId: pmUser?.id, members: 0, mine: true, teams: Object.keys(TEAM_NAME), about: "",
      leadership: { pm: pmUser?.name ?? "Not assigned", secretary: name(form.secretary), treasurer: name(form.treasurer) },
    });
    setForm({ title: "", start: "", end: "", kind: "general", pm: "", secretary: "", treasurer: "" });
    setCreating(false);
  }

  return (
    <Page>
      <PageHeader title="Event" description="Everyone sees a summary; open the events you are part of for the details"
        action={can("event.create") ? <Btn variant="primary" plus onClick={() => setCreating((v) => !v)}>Create event</Btn> : undefined} />
      {creating && (
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-[1fr_160px_160px]">
            <Field label="Title"><input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="Start"><input type="date" className={inputCls} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
            <Field label="End"><input type="date" className={inputCls} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Event type">
              <select className={inputCls} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as EventKind })}>
                {(Object.keys(EVENT_KIND) as EventKind[]).map((k) => <option key={k} value={k}>{EVENT_KIND[k]}</option>)}
              </select>
            </Field>
            {([["pm", "Project Manager"], ["secretary", "Secretary"], ["treasurer", "Treasurer"]] as const).map(([k, label]) => (
              <Field key={k} label={label}>
                <select className={inputCls} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}>
                  <option value="">Not assigned</option>
                  {users.filter((u) => u.role !== "excom").map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </Field>
            ))}
          </div>
          <div><Btn variant="primary" onClick={create}>Save</Btn></div>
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
      <div className="grid grid-cols-3 gap-4">
        {shown.map((e) => (
          <div key={e.id} className="flex flex-col gap-3.5 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <EventBadge status={e.status} />
              {e.mine ? (
                <span className="rounded-full bg-[#F3EEF9] px-2.5 py-[3px] text-xs leading-[15px] font-medium text-bssc-purple">My event</span>
              ) : (
                <span className="flex items-center gap-1 text-xs text-slate-400"><Lock className="size-[13px]" />Summary only</span>
              )}
            </div>
            <h3 className="text-lg leading-[22px] font-bold text-slate-900">{e.title}</h3>
            <div className="flex items-center gap-2 text-[13px] text-slate-500"><Calendar className="size-4" />{fmtRange(e.start, e.end)}</div>
            <div className="flex items-center gap-2 text-[13px] text-slate-500"><User className="size-4" />PM: {e.pm}</div>
            <div className="flex gap-1.5">
              {e.teams.map((t) => <span key={t} className="rounded-full bg-slate-100 px-2.5 py-[3px] text-xs leading-[15px] font-medium text-slate-700">{TEAM_NAME[t]}</span>)}
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-[13px]">
              <span className="flex items-center gap-1.5 text-slate-500"><Users className="size-4" />{e.mine ? `${e.members} members` : "Members hidden"}</span>
              <Link href={`/event/${e.id}`} className="font-medium text-bssc-purple">{e.mine ? "Open event" : "View summary"}</Link>
            </div>
          </div>
        ))}
      </div>
      )}
    </Page>
  );
}
