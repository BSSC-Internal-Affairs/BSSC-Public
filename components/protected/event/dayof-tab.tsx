"use client";

import { isAxiosError } from "axios";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ClipboardCopy, MapPin, Plus, Trash2, User, X } from "lucide-react";
import { Badge, Btn, Card, inputCls } from "@/components/protected/demo/ui";
import { requestError } from "@/service/request.service";
import * as svc from "@/service/dayof.service";
import type { AssignStatus, DayOf, DayStation, StationForm } from "@/model/dayof";
import { cn } from "@/lib/utils";

const STATUS: Record<AssignStatus, { label: string; tone: "slate" | "green" | "red" | "yellow" }> = {
  assigned: { label: "Assigned", tone: "yellow" }, confirmed: { label: "Confirmed", tone: "green" },
  declined: { label: "Declined", tone: "red" }, checked_in: { label: "Checked in", tone: "green" },
};
const EMPTY: StationForm = { committeeId: "", name: "", day: "", start: "", end: "", location: "", briefing: "", picUserId: "" };
const timeOf = (s: DayStation) => (s.start ? `${s.start}-${s.end}` : "All day");
const dayLabel = (d: string) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "No date yet");

// Day-of plan: stations, the roles each needs, and who (member or volunteer) fills them.
export function DayOfTab({ eventId, eventName, dates, committees, myId, locked }: {
  eventId: string; eventName: string; dates: string[]; committees: { id: string; name: string }[]; myId: string; locked: boolean;
}) {
  const [data, setData] = useState<DayOf | null>(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState<StationForm | null>(null);
  const [view, setView] = useState<"all" | "mine">("all");
  const [vol, setVol] = useState({ name: "", contact: "", notes: "" });
  const [copied, setCopied] = useState(false);
  const [editId, setEditId] = useState("");

  const load = useCallback(() => svc.getDayOf(eventId).then(setData).catch((e) => setError(requestError(e))), [eventId]);
  useEffect(() => { load(); }, [load]);

  const run = async (fn: () => Promise<void>) => {
    setError("");
    try { await fn(); await load(); } catch (e) { setError(requestError(e)); }
  };
  // Clash warning from the server: ask, then resend with force.
  const assign = async (slotId: string, who: { userId?: string; volunteerId?: string }) => {
    setError("");
    try { await svc.assign(eventId, slotId, who); }
    catch (e) {
      const msg = requestError(e);
      if (isAxiosError(e) && e.response?.status === 409 && msg.startsWith("Bentrok:")) {
        if (!window.confirm(`${msg}\n\nAssign anyway?`)) return;
        try { await svc.assign(eventId, slotId, { ...who, force: true }); } catch (e2) { setError(requestError(e2)); return; }
      } else { setError(msg); return; }
    }
    await load();
  };

  const days = useMemo(() => {
    const m = new Map<string, DayStation[]>();
    for (const s of data?.stations ?? []) {
      if (view === "mine" && !s.slots.some((sl) => sl.assigned.some((a) => a.userId === myId))) continue;
      m.set(s.day, [...(m.get(s.day) ?? []), s]);
    }
    return [...m.entries()].sort(([a], [b]) => (a || "9").localeCompare(b || "9"));
  }, [data, view, myId]);

  const roster = () => {
    const lines = [`*Day-of plan - ${eventName}*`];
    for (const [day, list] of days) {
      lines.push("", `*${dayLabel(day)}*`);
      for (const s of list) {
        lines.push("", `*${s.name}* (${timeOf(s)}${s.location ? `, ${s.location}` : ""})`);
        if (s.picName) lines.push(`PIC: ${s.picName}`);
        for (const sl of s.slots) {
          const names = sl.assigned.filter((a) => a.status !== "declined").map((a) => a.name);
          lines.push(`- ${sl.role} (${names.length}/${sl.needed}): ${names.join(", ") || "-"}`);
        }
      }
    }
    return lines.join("\n");
  };
  const copyRoster = async () => { try { await navigator.clipboard.writeText(roster()); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setError("Could not copy, please try again."); } };

  if (!data) return <Card className="p-5 text-sm text-slate-400">{error || "Loading day-of plan..."}</Card>;
  const admin = data.access.admin;
  const canPlot = admin || Object.values(data.access.committees).some(Boolean);
  const set = (k: keyof StationForm, v: string) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const open = (s?: DayStation) => setForm(s ? { committeeId: s.committeeId ?? "", name: s.name, day: s.day, start: s.start, end: s.end, location: s.location, briefing: s.briefing, picUserId: s.picUserId ?? "" } : { ...EMPTY, committeeId: admin ? "" : committees.find((c) => data.access.committees[c.id])?.id ?? "" });
  const save = async () => {
    if (!form) return;
    await run(() => (editId ? svc.updateStation(eventId, editId, form) : svc.createStation(eventId, form)));
    setForm(null); setEditId("");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => setView("all")} className={cn("rounded-full px-3 py-1.5 text-sm", view === "all" ? "bg-bssc-purple text-white" : "bg-slate-100 text-slate-600")}>All stations</button>
        <button onClick={() => setView("mine")} className={cn("rounded-full px-3 py-1.5 text-sm", view === "mine" ? "bg-bssc-purple text-white" : "bg-slate-100 text-slate-600")}>My shifts</button>
        <div className="ml-auto flex gap-2">
          <Btn onClick={copyRoster}>{copied ? <Check className="size-4" /> : <ClipboardCopy className="size-4" />}{copied ? "Copied" : "Copy as WhatsApp text"}</Btn>
          {canPlot && !locked && <Btn variant="primary" plus onClick={() => { setEditId(""); open(); }}>Add station</Btn>}
        </div>
      </div>
      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      {form && (
        <Card className="space-y-3 p-4">
          <div className="text-sm font-semibold">{editId ? "Edit station" : "New station"}</div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={inputCls} placeholder="Station name (e.g. Games corner)" value={form.name} onChange={(e) => set("name", e.target.value)} />
            <select className={inputCls} value={form.committeeId} onChange={(e) => set("committeeId", e.target.value)}>
              {admin && <option value="">General (no division)</option>}
              {committees.filter((c) => admin || data.access.committees[c.id]).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select className={inputCls} value={form.day} onChange={(e) => set("day", e.target.value)}>
              <option value="">Date (optional)</option>
              {dates.map((d) => <option key={d} value={d}>{dayLabel(d)}</option>)}
            </select>
            <input className={inputCls} placeholder="Location" value={form.location} onChange={(e) => set("location", e.target.value)} />
            <input type="time" className={inputCls} value={form.start} onChange={(e) => set("start", e.target.value)} />
            <input type="time" className={inputCls} value={form.end} onChange={(e) => set("end", e.target.value)} />
            <select className={inputCls} value={form.picUserId} onChange={(e) => set("picUserId", e.target.value)}>
              <option value="">PIC (optional)</option>
              {data.people.map((p) => <option key={p.userId} value={p.userId}>{p.name}{p.committee ? ` - ${p.committee}` : ""}</option>)}
            </select>
          </div>
          <textarea className={inputCls} rows={2} placeholder="Briefing / notes for the crew" value={form.briefing} onChange={(e) => set("briefing", e.target.value)} />
          <div className="flex gap-2"><Btn variant="primary" onClick={save} disabled={!form.name.trim()}>Save</Btn><Btn onClick={() => { setForm(null); setEditId(""); }}>Cancel</Btn></div>
        </Card>
      )}

      {days.length === 0 && <Card className="p-5 text-sm text-slate-400">{view === "mine" ? "You have no shifts yet." : "No stations yet. Add one to plan who does what on the day."}</Card>}
      {days.map(([day, list]) => (
        <section key={day || "none"} className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-700">{dayLabel(day)}</h3>
          {list.map((s) => (
            <Card key={s.id} className="space-y-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900">{s.name} <span className="font-normal text-slate-500">· {timeOf(s)}</span></div>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-slate-500">
                    {s.location && <span className="flex items-center gap-1"><MapPin className="size-3.5" />{s.location}</span>}
                    {s.picName && <span className="flex items-center gap-1"><User className="size-3.5" />PIC {s.picName}</span>}
                    {s.committeeName && <span>{s.committeeName}</span>}
                  </div>
                </div>
                {s.canEdit && !locked && (
                  <div className="flex gap-2">
                    <Btn onClick={() => { setEditId(s.id); open(s); }}>Edit</Btn>
                    <Btn onClick={() => window.confirm(`Delete station "${s.name}" and its assignments?`) && run(() => svc.deleteStation(eventId, s.id))} aria-label="Delete station"><Trash2 className="size-4" /></Btn>
                  </div>
                )}
              </div>
              {s.briefing && <p className="whitespace-pre-line rounded-lg bg-slate-50 p-2.5 text-sm text-slate-600">{s.briefing}</p>}
              {s.slots.map((sl) => {
                const active = sl.assigned.filter((a) => a.status !== "declined");
                const full = active.length >= sl.needed;
                const used = new Set(sl.assigned.flatMap((a) => [a.userId, a.volunteerId]).filter(Boolean));
                return (
                  <div key={sl.id} className="rounded-lg border border-slate-100 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-medium">{sl.role} <span className={cn("ml-1 text-xs", full ? "text-green-600" : "text-red-600")}>{active.length}/{sl.needed}</span>
                        <span className="ml-2 text-xs font-normal text-slate-400">{sl.source === "member" ? "members only" : sl.source === "volunteer" ? "volunteers only" : "members or volunteers"}</span></div>
                      {s.canEdit && !locked && <button className="text-slate-400 hover:text-red-600" aria-label="Delete role" onClick={() => run(() => svc.deleteSlot(eventId, sl.id))}><X className="size-4" /></button>}
                    </div>
                    {sl.description && <div className="text-xs text-slate-500">{sl.description}</div>}
                    <ul className="mt-2 space-y-1.5">
                      {sl.assigned.map((a) => {
                        const own = a.userId === myId;
                        return (
                          <li key={a.id} className="flex flex-wrap items-center gap-2 text-sm">
                            <span>{a.name}{a.volunteerId && <span className="ml-1 text-xs text-slate-400">(volunteer{a.contact ? `, ${a.contact}` : ""})</span>}</span>
                            <Badge tone={STATUS[a.status].tone}>{STATUS[a.status].label}</Badge>
                            {!locked && (s.canStatus || own) && a.status !== "checked_in" && (
                              <span className="flex gap-1.5 text-xs">
                                {a.status !== "confirmed" && <button className="text-green-700 underline" onClick={() => run(() => svc.setStatus(eventId, a.id, "confirmed"))}>Confirm</button>}
                                {a.status !== "declined" && <button className="text-red-600 underline" onClick={() => run(() => svc.setStatus(eventId, a.id, "declined"))}>Decline</button>}
                                {s.canStatus && <button className="text-bssc-purple underline" onClick={() => run(() => svc.setStatus(eventId, a.id, "checked_in"))}>Check in</button>}
                              </span>
                            )}
                            {s.canEdit && !locked && <button className="ml-auto text-slate-400 hover:text-red-600" aria-label="Remove" onClick={() => run(() => svc.unassign(eventId, a.id))}><X className="size-3.5" /></button>}
                          </li>
                        );
                      })}
                    </ul>
                    {s.canEdit && !locked && !full && (
                      <select className={cn(inputCls, "mt-2 max-w-xs")} value="" onChange={(e) => { const [k, id] = e.target.value.split(":"); if (id) assign(sl.id, k === "u" ? { userId: id } : { volunteerId: id }); }}>
                        <option value="">+ Assign someone</option>
                        {sl.source !== "volunteer" && data.people.filter((p) => !used.has(p.userId)).map((p) => <option key={p.userId} value={`u:${p.userId}`}>{p.name}{p.committee ? ` - ${p.committee}` : ""}</option>)}
                        {sl.source !== "member" && data.volunteers.filter((v) => !used.has(v.id)).map((v) => <option key={v.id} value={`v:${v.id}`}>{v.name} (volunteer)</option>)}
                      </select>
                    )}
                  </div>
                );
              })}
              {s.canEdit && !locked && <NewSlot onAdd={(x) => run(() => svc.createSlot(eventId, s.id, x))} />}
            </Card>
          ))}
        </section>
      ))}

      <Card className="space-y-3 p-4">
        <div className="text-sm font-semibold">Volunteers <span className="font-normal text-slate-400">(no account needed)</span></div>
        {data.volunteers.length === 0 && <div className="text-sm text-slate-400">No volunteers added yet.</div>}
        <ul className="space-y-1.5">
          {data.volunteers.map((v) => (
            <li key={v.id} className="flex items-center gap-2 text-sm">
              <span className="font-medium">{v.name}</span><span className="text-slate-500">{v.contact}</span><span className="text-xs text-slate-400">{v.notes}</span>
              {canPlot && <button className="ml-auto text-slate-400 hover:text-red-600" aria-label="Delete volunteer" onClick={() => window.confirm(`Remove ${v.name}? Their assignments are removed too.`) && run(() => svc.deleteVolunteer(eventId, v.id))}><Trash2 className="size-4" /></button>}
            </li>
          ))}
        </ul>
        {canPlot && !locked && (
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <input className={inputCls} placeholder="Name" value={vol.name} onChange={(e) => setVol({ ...vol, name: e.target.value })} />
            <input className={inputCls} placeholder="WhatsApp / contact" value={vol.contact} onChange={(e) => setVol({ ...vol, contact: e.target.value })} />
            <input className={inputCls} placeholder="Notes" value={vol.notes} onChange={(e) => setVol({ ...vol, notes: e.target.value })} />
            <Btn variant="primary" disabled={!vol.name.trim()} onClick={() => run(async () => { await svc.createVolunteer(eventId, vol); setVol({ name: "", contact: "", notes: "" }); })}><Plus className="size-4" />Add</Btn>
          </div>
        )}
      </Card>
    </div>
  );
}

function NewSlot({ onAdd }: { onAdd: (s: { role: string; needed: number; description?: string; source: string }) => void }) {
  const [open, setOpen] = useState(false);
  const [s, setS] = useState({ role: "", needed: 1, description: "", source: "any" });
  if (!open) return <button className="text-sm text-bssc-purple" onClick={() => setOpen(true)}>+ Add role (e.g. Game master, Usher)</button>;
  return (
    <div className="grid gap-2 sm:grid-cols-[1fr_80px_150px_auto]">
      <input className={inputCls} placeholder="Role" value={s.role} onChange={(e) => setS({ ...s, role: e.target.value })} />
      <input type="number" min={1} max={50} className={inputCls} value={s.needed} onChange={(e) => setS({ ...s, needed: Number(e.target.value) || 1 })} />
      <select className={inputCls} value={s.source} onChange={(e) => setS({ ...s, source: e.target.value })}>
        <option value="any">Members or volunteers</option><option value="member">Members only</option><option value="volunteer">Volunteers only</option>
      </select>
      <div className="flex gap-2"><Btn variant="primary" disabled={!s.role.trim()} onClick={() => { onAdd(s); setS({ role: "", needed: 1, description: "", source: "any" }); setOpen(false); }}>Add</Btn><Btn onClick={() => setOpen(false)}>Cancel</Btn></div>
    </div>
  );
}
