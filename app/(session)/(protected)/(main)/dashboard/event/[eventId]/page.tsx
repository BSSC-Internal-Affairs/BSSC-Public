"use client";

import Link from "next/link";
import { notFound, useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PersonSelect } from "@/components/protected/demo/person-select";
import { DateListPicker } from "@/components/protected/demo/date-list-picker";
import { deleteCommitteeMember, deleteEvent, listCommittees, listDirectory, putCommitteeMember, setLeadership, updateEvent } from "@/service/event.service";
import { DivisionTasks } from "@/components/protected/event/division-tasks";
import { EventSubmissions } from "@/components/protected/event/event-submissions";
import { listTasks } from "@/service/eventtask.service";
import type { TaskList } from "@/model/eventtask";
import type { Committee as CommitteeData, DirectoryPerson } from "@/model/event";
import { listRequests } from "@/service/request.service";
import { RequestBadge } from "@/components/protected/ticket/request-ui";
import type { RequestTicket } from "@/model/request";
import { Calendar, ChevronLeft, Lock, User, Users, X } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { Committee, Paperworks, Timeline } from "@/components/protected/demo/event-flow";
import { EVENT_KIND, EventKind, PIC_LABEL, TEAM_PIC, TEAM_ROLES, fmtRange, TEAM_NAME } from "@/lib/demo";
import { fmtDates } from "@/lib/event-utils";
import { cn } from "@/lib/utils";
import { RichText } from "@/components/protected/ticket/rich-text";
import { guidelineLines, TemplateLinks } from "@/components/protected/library/library-ui";
import { useLibrary } from "@/components/protected/library/use-library";
import { EventFiles } from "@/components/protected/event/event-files";
import { DayOfTab } from "@/components/protected/event/dayof-tab";
import { Badge, Btn, Card, Field, EventBadge, Page, Pills, inputCls } from "@/components/protected/demo/ui";

const TABS = ["Divisions", "Tasks", "Tickets", "Paperworks", "Timeline", "Day-of", "About", "Files"] as const;
type Tab = (typeof TABS)[number];
const Label = ({ children }: { children: React.ReactNode }) => <div className="text-[11px] leading-[13px] font-semibold text-slate-400 uppercase">{children}</div>;

function EventDetail() {
  const { eventId } = useParams<{ eventId: string }>();
  const { events, setEvents, can, has, user, profile, users, teamMembers, setTeamMembers } = useDemo();
  const library = useLibrary();
  const [editing, setEditing] = useState(false);
  const router = useRouter();
  const [cancelling, setCancelling] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteErr, setDeleteErr] = useState("");
  const [f, setF] = useState({ title: "", dates: [] as string[], kind: "general" as EventKind, pm: "", secretary: "", treasurer: "", about: "" });
  const [formErr, setFormErr] = useState("");
  const [showAll, setShowAll] = useState<Record<string, boolean>>({});
  const [managing, setManaging] = useState<string | null>(null);
  const [pick, setPick] = useState("");
  const [committees, setCommittees] = useState<CommitteeData[]>([]);
  const [directory, setDirectory] = useState<DirectoryPerson[]>([]);
  const [memberErr, setMemberErr] = useState("");
  const [pickRole, setPickRole] = useState(TEAM_ROLES[1]);
  // ?tab=Tasks (e.g. from the dashboard) opens that tab straight away.
  const wanted = useSearchParams().get("tab");
  const [tab, setTab] = useState<Tab>(() => (TABS as readonly string[]).includes(wanted ?? "") ? (wanted as Tab) : "Divisions");
  const [team, setTeam] = useState("");
  const ev = events.find((e) => e.id === eventId);
  if (!ev) notFound();
  const real = !!ev?.id.includes("-");
  const reloadCommittees = () => {
    if (!ev || !real) return Promise.resolve();
    return listCommittees(ev.id).then((cs) => {
      setCommittees(cs);
      setTeamMembers((p) => {
        const next = { ...p };
        for (const t of ev.teams) {
          const c = cs.find((x) => x.name === TEAM_NAME[t]);
          next[`${ev.id}:${t}`] = (c?.members ?? []).map((m) => ({ name: m.fullname, userId: m.userId, role: m.role === "coordinator" ? "Coordinator" : "Staff" }));
        }
        return next;
      });
    }).catch(() => {});
  };
  useEffect(() => { void reloadCommittees(); }, [ev?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (real) listDirectory().then(setDirectory).catch(() => {}); }, [real]);
  const [taskData, setTaskData] = useState<TaskList | null>(null);
  const reloadTasks = () => (ev && real ? listTasks(ev.id).then(setTaskData) : Promise.resolve());
  useEffect(() => {
    if (!ev || !real || (!ev.mine && !can("event.update") && !has("event.manage") && ev.pmId !== user?.id)) return;
    void reloadTasks().catch(() => {});
  }, [ev?.id, committees.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const [evTickets, setEvTickets] = useState<RequestTicket[]>([]);
  useEffect(() => {
    if (!ev || !ev.id.includes("-")) return;
    listRequests({ eventId: ev.id, limit: 100 }).then((r) => setEvTickets(r.items)).catch(() => {});
  }, [ev?.id]);
  const summaryOnly = !ev.mine && !can("event.update");
  // Who is sending, for the email guide (e.g. the layout to SSO).
  const myName = profile?.fullname ?? user?.name ?? "";
  const senderRole = ev.pmId === user?.id || (!!myName && ev.leadership.pm === myName) ? `Project Manager of ${ev.title}`
    : myName && ev.leadership.secretary === myName ? `Secretary of ${ev.title}`
    : myName && ev.leadership.treasurer === myName ? `Treasurer of ${ev.title}`
    : "Staff of Event & SPK";
  // Paperworks and the event-level Tasks are only for the PM, Secretary, Treasurer and EXCOM.
  const paperAccess = real ? !!taskData?.access.event.update : can("event.manage");
  const paperTab = (t: Tab) => t === "Tasks" || t === "Paperworks";
  // EXCOM sees every division and the paperwork; it reviews the tickets directly from the ticket page.
  const excomAccess = real && has("ticket.review_all") && !!taskData?.access.manage;
  const canManage = can("event.update") || has("event.manage") || (!!user && ev.pmId === user.id);
  const idByName = (n: string) => directory.find((u) => u.fullname === n)?.userId ?? users.find((u) => u.name === n)?.id ?? "";
  const openEdit = () => {
    setMemberErr("");
    setF({ title: ev.title, dates: ev.dates ?? [ev.start], kind: ev.kind, pm: ev.pmId ?? idByName(ev.pm), secretary: idByName(ev.leadership.secretary), treasurer: idByName(ev.leadership.treasurer), about: ev.about });
    setFormErr(""); setEditing(true);
  };
  const saveEdit = async () => {
    if (!f.title.trim()) return setFormErr("Give the event a title.");
    if (!f.dates.length) return setFormErr("Pick at least one date.");
    let lead = { secretary: ev.leadership.secretary, treasurer: ev.leadership.treasurer };
    let saved: { start: string; end: string; dates: string[] } = { start: f.dates[0], end: f.dates[f.dates.length - 1], dates: f.dates };
    try {
      // Only Excom edits the event itself (title, dates, PM); a PM only assigns Secretary and Treasurer.
      const r = has("event.manage") ? await updateEvent(ev.id, { eventName: f.title.trim(), dates: f.dates, pmId: f.pm, kind: f.kind }) : { dates: ev.dates ?? f.dates };
      if (canManage) {
        const l = await setLeadership(ev.id, { secretaryId: f.secretary, treasurerId: f.treasurer });
        lead = { secretary: l.secretary_name || "Not assigned", treasurer: l.treasurer_name || "Not assigned" };
      }
      const d = (r.dates ?? f.dates).slice().sort();
      saved = { start: d[0], end: d[d.length - 1], dates: d };
    } catch (e) {
      return setFormErr((e as { response?: { data?: { error?: string } } }).response?.data?.error ?? "Could not save the event");
    }
    const nm = (id: string) => directory.find((u) => u.userId === id)?.fullname ?? users.find((u) => u.id === id)?.name ?? "Not assigned";
    setEvents((p) => p.map((e) => (e.id === ev.id ? {
      ...e, title: has("event.manage") ? f.title.trim() : e.title, ...saved, kind: f.kind, about: f.about.trim(),
      pm: nm(f.pm), pmId: f.pm || undefined, leadership: { pm: nm(f.pm), ...lead },
    } : e)));
    setEditing(false);
    void reloadTasks().catch(() => {});
  };
  const keyOf = (team: string) => `${ev.id}:${team}`;
  const membersOf = (team: string) => teamMembers[keyOf(team)] ?? [];
  // PM, Secretary and Treasurer count as members too; someone in several divisions counts once.
  const total = new Set([...ev.teams.flatMap((t) => membersOf(t).map((m) => m.name)), ev.leadership.pm, ev.leadership.secretary, ev.leadership.treasurer].filter(Boolean)).size;
  const isCoord = (team: string) => !!user && membersOf(team).some((m) => m.role === "Coordinator" && (m.userId === user.id || m.name === user.name));
  const paperEdit = canManage || ev.teams.some((t) => isCoord(t));
  const committeeOf = (team: string) => committees.find((c) => c.name === TEAM_NAME[team]);
  const memberCall = async (fn: () => Promise<void>) => {
    setMemberErr("");
    try { await fn(); await reloadCommittees(); await reloadTasks().catch(() => {}); }
    catch (e) { setMemberErr((e as { response?: { data?: { error?: string } } }).response?.data?.error ?? "Could not update the members"); }
  };
  const roleKey = (r: string) => (r === "Coordinator" ? "coordinator" : "staff") as "coordinator" | "staff";
  const setRole = (team: string, i: number, role: string) => {
    const c = committeeOf(team), m = membersOf(team)[i];
    if (c && m?.userId) void memberCall(() => putCommitteeMember(ev.id, c.committeeId, m.userId!, roleKey(role)));
  };
  const removeMember = (team: string, i: number) => {
    const c = committeeOf(team), m = membersOf(team)[i];
    if (c && m?.userId) void memberCall(() => deleteCommitteeMember(ev.id, c.committeeId, m.userId!));
  };
  const addMember = (team: string) => {
    const c = committeeOf(team);
    if (!c || !pick) return;
    void memberCall(() => putCommitteeMember(ev.id, c.committeeId, pick, roleKey(pickRole)));
    setPick(""); setPickRole(TEAM_ROLES[1]);
  };

  const ini = (n: string) => n.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
  // Coordinators may look at every division (read-only); staff only see their own.
  const anyCoordinator = !!taskData && Object.values(taskData.access.committees).some((a) => a.edit);
  // Divisions of other teams are locked for a member. A few to-dos of another division that this member may help with
  // are listed under their own division instead ("Shared with your division").
  const lockedDiv = (t: string) => {
    const c = committeeOf(t);
    return real && !summaryOnly && !!taskData && !!c && !paperAccess && !excomAccess && !anyCoordinator && !taskData.access.committees[c.committeeId]?.update;
  };
  const division = ev.teams.includes(team) ? team : (ev.teams.find((t) => !lockedDiv(t)) ?? ev.teams[0]);
  // Required (non-optional) to-dos done / total, per division and phase.
  const tasksOf = (t: string, phase?: "before" | "after") => {
    const c = committeeOf(t);
    return (taskData?.tasks ?? []).filter((x) => x.committeeId === c?.committeeId && !x.optional && (!phase || x.phase === phase));
  };
  const doneOf = (list: { status: string }[]) => list.filter((x) => x.status === "done").length;
  const allTasks = ev.teams.flatMap((t) => tasksOf(t));
  const pct = allTasks.length ? Math.round((doneOf(allTasks) / allTasks.length) * 100) : 0;
  const leaders = [
    { label: "Project Manager", name: ev.leadership.pm },
    { label: "Secretary", name: ev.leadership.secretary },
    { label: "Treasurer", name: ev.leadership.treasurer },
  ];
  const fileCount = (taskData?.tasks ?? []).reduce((n, x) => n + x.files.length, 0);
  const tabLabel = (t: Tab) => (t === "Tickets" && evTickets.length ? `Tickets (${evTickets.length})` : t === "Files" && fileCount ? `Files (${fileCount})` : t);

  return (
    <Page className="gap-7 sm:gap-8">
      <Link href="/dashboard/event" className="flex w-fit items-center gap-1 text-[13px] font-medium text-slate-500 hover:text-slate-900">
        <ChevronLeft className="size-4" />All events
      </Link>

      {/* Header: what the event is, when, and who leads it */}
      <Card className="flex flex-col gap-6 p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[22px] leading-7 font-bold break-words text-slate-900 sm:text-[26px] sm:leading-8">{ev.title}</h1>
              <EventBadge status={ev.status} />
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-500">
              <span className="flex items-center gap-1.5"><Calendar className="size-4" />{ev.dates && ev.dates.length > 1 ? fmtDates(ev.dates) : fmtRange(ev.start, ev.end)}</span>
              <span className="flex items-center gap-1.5"><Users className="size-4" />{summaryOnly ? "Members hidden" : `${total || ev.members} members`}</span>
            </div>
          </div>
          {canManage && (
            <div className="flex flex-wrap items-center gap-2">
              {ev.status !== "cancelled" && <Btn variant="primary" onClick={openEdit}>Edit event</Btn>}
              {ev.status !== "cancelled" && <Btn onClick={() => setCancelling(true)}>Cancel event</Btn>}
              {has("event.delete") && (
                <button onClick={() => { setDeleteErr(""); setDeleting(true); }} className="rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50">Delete</button>
              )}
            </div>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {leaders.map((l) => {
            const empty = !l.name || l.name === "Not assigned";
            return (
              <div key={l.label} className="flex items-center gap-3.5 rounded-xl border border-slate-200 px-5 py-4">
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold", empty ? "border border-dashed border-slate-300 text-slate-400" : "bg-[#EDE7F6] text-[#593883]")}>
                  {empty ? <User className="size-4" /> : ini(l.name)}
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">{l.label}</div>
                  <div className={cn("truncate text-sm font-medium", empty ? "text-slate-400" : "text-slate-900")}>{empty ? "Not assigned" : l.name}</div>
                </div>
              </div>
            );
          })}
          <div className="flex flex-col justify-center gap-2.5 rounded-xl border border-slate-200 px-5 py-4">
            <div className="flex items-center justify-between text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
              <span>Preparation</span><span className="text-slate-600">{summaryOnly || !taskData ? "–" : `${pct}%`}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#6E8F19] transition-all" style={{ width: `${summaryOnly ? 0 : pct}%` }} /></div>
            <div className="text-xs text-slate-500">{summaryOnly || !taskData ? "Only members see progress" : `${doneOf(allTasks)} of ${allTasks.length} required to-dos done`}</div>
          </div>
        </div>
      </Card>

      {(() => {
        // Nine tabs were too many: related ones are grouped.
        const show = (t: Tab) => (paperAccess || !paperTab(t)) && (t !== "Day-of" || (real && !summaryOnly)) && (t !== "Files" || (real && !summaryOnly && !!taskData));
        const GROUPS: { key: string; kids: Tab[]; label: string }[] = [
          { key: "Divisions", kids: ["Divisions"], label: "Divisions" },
          { key: "Paperwork", kids: ["Tasks", "Timeline", "Paperworks"], label: "Paperwork" },
          { key: "Day-of", kids: ["Day-of"], label: "Day-of plan" },
          { key: "Files", kids: ["Files"], label: "Files" },
          { key: "Tickets", kids: ["Tickets"], label: "Tickets" },
          { key: "About", kids: ["About"], label: "About" },
        ];
        const SUB: Record<string, string> = { Tasks: "To-do", Timeline: "Schedule", Paperworks: "Guide" };
        const groups = GROUPS.map((g) => ({ ...g, kids: g.kids.filter(show) })).filter((g) => g.kids.length);
        const current = groups.find((g) => g.kids.includes(tab)) ?? groups[0];
        return (
          <div className="flex flex-col gap-3">
            <Pills items={groups.map((g) => ({ key: g.key, label: g.key === "Paperwork" && g.kids.length === 1 ? "Schedule" : tabLabel(g.key as Tab) === g.key ? g.label : tabLabel(g.key as Tab) }))} value={current?.key ?? ""} onChange={(k) => { const g = groups.find((x) => x.key === k); if (g) setTab(g.kids[0]); }} />
            {current && current.kids.length > 1 && (
              <Pills items={current.kids.map((k) => ({ key: k, label: SUB[k] ?? k }))} value={tab} onChange={setTab} />
            )}
          </div>
        );
      })()}

      {tab === "Divisions" && (
        <div className="flex flex-col gap-6">
          {/* Step 1: pick a division */}
          <div className="grid gap-4 md:grid-cols-3">
            {ev.teams.map((t) => {
              const active = t === division;
              const before = tasksOf(t, "before"), after = tasksOf(t, "after");
              const lock = lockedDiv(t);
              return (
                <button key={t} type="button" onClick={() => { setTeam(t); setManaging(null); setPick(""); }}
                  className={cn("flex flex-col gap-3 rounded-xl border bg-white px-5 py-5 text-left transition", active ? "border-bssc-purple ring-2 ring-bssc-purple/15" : "border-slate-200 hover:border-slate-300")}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn("font-semibold", active ? "text-bssc-purple" : "text-slate-900")}>{TEAM_NAME[t]}</span>
                    {lock ? <Lock className="size-4 text-slate-400" aria-label="Locked" /> : <span className="text-xs text-slate-500">{summaryOnly ? "" : `${membersOf(t).length} members`}</span>}
                  </div>
                  {lock && <div className="text-xs text-slate-400">Locked · only this division&apos;s members</div>}
                  {!summaryOnly && taskData && !lock && (
                    <div className="flex gap-3 text-xs text-slate-500">
                      <span>Before <b className="font-semibold text-slate-700">{doneOf(before)}/{before.length}</b></span>
                      <span>After <b className="font-semibold text-slate-700">{doneOf(after)}/{after.length}</b></span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Step 2: work on it. To-do on the left, people and references on the right */}
          {(() => {
            const content = library.find(`event-${division}`);
            const guideline = guidelineLines(content);
            const members = membersOf(division);
            const isManaging = managing === division && canManage;
            const tk = evTickets.filter((t) => t.divisionName === TEAM_NAME[division]);
            const shown = showAll[division] || isManaging ? members : members.slice(0, 6);
            const c = committeeOf(division);
            const acc = c && taskData?.access.committees[c.committeeId];
            return (
              <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
                <Card className="flex flex-col gap-4 p-6 sm:p-7">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{TEAM_NAME[division]} to-do</h2>
                    <span className="text-xs text-slate-400">Documents need a file or link before they can be marked Done</span>
                  </div>
                  {summaryOnly ? <span className="text-sm text-slate-400">Only members of this event can see the to-do list.</span>
                    : lockedDiv(division) ? <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-slate-400"><Lock className="size-6" />The to-do list of {TEAM_NAME[division]} is only for its own members, coordinators, the PM, Secretary, Treasurer and EXCOM.</div>
                    : !c || !taskData || !acc ? <span className="text-sm text-slate-400">{real ? "Loading to-dos..." : "To-dos are available for saved events."}</span>
                    : <DivisionTasks key={division} eventId={ev.id} eventName={ev.title} committeeId={c.committeeId} tasks={taskData.tasks} canUpdate={acc.update} canEdit={acc.edit} locked={ev.status === "cancelled"} reload={reloadTasks}
                        start={ev.dates?.[0] ?? ev.start} end={ev.dates?.[ev.dates.length - 1] ?? ev.end} dates={ev.dates} senderName={myName} senderRole={senderRole} />}
                  {!summaryOnly && taskData && !paperAccess && !excomAccess && !lockedDiv(division) && ev.teams.filter((t) => t !== division && lockedDiv(t)).map((t) => {
                    const oc = committeeOf(t);
                    if (!oc || !taskData.tasks.some((x) => x.committeeId === oc.committeeId)) return null;
                    return (
                      <div key={t} className="flex flex-col gap-2 border-t border-slate-100 pt-3">
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"><Lock className="size-3.5 text-slate-400" />Shared with your division <span className="font-normal text-slate-400">· from {TEAM_NAME[t]}</span></div>
                        <DivisionTasks key={`shared-${t}`} eventId={ev.id} eventName={ev.title} committeeId={oc.committeeId} tasks={taskData.tasks} canUpdate={false} canEdit={false} locked={ev.status === "cancelled"} reload={reloadTasks}
                          start={ev.dates?.[0] ?? ev.start} end={ev.dates?.[ev.dates.length - 1] ?? ev.end} dates={ev.dates} senderName={myName} senderRole={senderRole} />
                      </div>
                    );
                  })}
                </Card>

                <div className="flex flex-col gap-6">
                  <Card className="flex flex-col gap-4 p-6">
                    <div className="flex items-center justify-between">
                      <Label>Members</Label>
                      {!summaryOnly && canManage && ev.status !== "cancelled" && (
                        <button onClick={() => { setManaging(isManaging ? null : division); setPick(""); }} className="text-[13px] font-medium text-bssc-purple">{isManaging ? "Done" : "Manage"}</button>
                      )}
                    </div>
                    {summaryOnly ? <span className="text-sm text-slate-400">Members hidden</span> : (
                      <>
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-7 items-center justify-center rounded-full bg-bssc-purple text-[10px] font-semibold text-white">PIC</span>
                          <span className="flex-1 truncate text-sm text-slate-900">{ev.leadership[TEAM_PIC[division]]}</span>
                          <Badge tone="purple">{PIC_LABEL[TEAM_PIC[division]]}</Badge>
                        </div>
                        {shown.map((m) => {
                          const i = members.indexOf(m);
                          return (
                            <div key={`${m.userId ?? m.name}-${i}`} className="flex items-center gap-2.5">
                              <span className="flex size-7 items-center justify-center rounded-full bg-[#E4DAF1] text-[10px] font-semibold text-[#593883]">{ini(m.name)}</span>
                              <span className="flex-1 truncate text-sm text-slate-900">{m.name}</span>
                              {isManaging ? (
                                <>
                                  <select value={m.role} onChange={(e) => setRole(division, i, e.target.value)} className="rounded-md border border-slate-200 bg-white px-1.5 py-1 text-xs text-slate-700">
                                    {TEAM_ROLES.map((r) => <option key={r}>{r}</option>)}
                                  </select>
                                  <button onClick={() => removeMember(division, i)} aria-label={`Remove ${m.name}`} className="text-slate-400 hover:text-red-600"><X className="size-4" /></button>
                                </>
                              ) : <Badge tone={m.role === "Coordinator" ? "violet" : "slate"}>{m.role}</Badge>}
                            </div>
                          );
                        })}
                        {!members.length && !isManaging && <span className="text-sm text-slate-400">No members yet.</span>}
                        {!isManaging && members.length > 6 && (
                          <button onClick={() => setShowAll((p) => ({ ...p, [division]: !p[division] }))} className="w-fit text-xs font-medium text-bssc-purple">
                            {showAll[division] ? "Show less" : `Show all ${members.length}`}
                          </button>
                        )}
                        {isManaging && (
                          <div className="flex flex-col gap-2 rounded-lg border border-dashed border-slate-300 p-3">
                            <PersonSelect value={pick} onChange={setPick} placeholder="Select a person"
                              options={directory.filter((u) => !members.some((m) => m.userId === u.userId)).map((u) => ({ id: u.userId, name: u.fullname, label: u.label }))} />
                            <div className="flex gap-2">
                              <select value={pickRole} onChange={(e) => setPickRole(e.target.value)} className={inputCls}>
                                {TEAM_ROLES.map((r) => <option key={r}>{r}</option>)}
                              </select>
                              <Btn variant="primary" disabled={!pick} onClick={() => addMember(division)}>Add</Btn>
                            </div>
                            {memberErr && <p className="text-xs text-red-600">{memberErr}</p>}
                          </div>
                        )}
                      </>
                    )}
                  </Card>

                  <Card className="flex flex-col gap-2.5 p-5">
                    <div className="flex items-center justify-between">
                      <Label>Tickets</Label>
                      {!summaryOnly && <Link href={`/dashboard/ticket/new?event=${ev.id}&team=${division}`} className="text-[13px] font-medium text-bssc-purple">+ New ticket</Link>}
                    </div>
                    {tk.map((t) => (
                      <Link key={t.id} href={`/dashboard/ticket/${t.id}`} className="-mx-2 flex items-center justify-between gap-2.5 rounded-lg px-2 py-1 hover:bg-slate-50">
                        <span className="truncate text-sm text-slate-900">{t.title}</span><RequestBadge status={t.status} />
                      </Link>
                    ))}
                    {!tk.length && <span className="text-sm text-slate-400">No tickets yet.</span>}
                  </Card>

                  {!!(guideline.length || content?.templates.length) && (
                    <Card className="flex flex-col gap-1.5 p-5">
                      <Label>Guidelines and templates</Label>
                      {!!guideline.length && <div className="mb-1"><RichText text={content?.guideline?.body ?? ""} /></div>}
                      <TemplateLinks files={content?.templates ?? []} />
                    </Card>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {tab === "Tasks" && paperAccess && (summaryOnly ? <Card className="p-5 text-sm text-slate-400">Only members of this event can see its submissions.</Card>
        : !taskData ? <Card className="p-5 text-sm text-slate-400">{real ? "Loading submissions..." : "Submissions are available for saved events."}</Card>
        : <EventSubmissions eventId={ev.id} eventName={ev.title} tasks={taskData.tasks} start={ev.dates?.[0] ?? ev.start} end={ev.dates?.[ev.dates.length - 1] ?? ev.end}
            canEdit={taskData.access.event.edit} dates={ev.dates} senderName={myName} senderRole={senderRole}
            locked={ev.status === "cancelled"} reload={reloadTasks} />)}
      {tab === "Tickets" && (
        <Card><ul className="divide-y divide-slate-100 p-2">
          {evTickets.map((t) => <li key={t.id}><Link href={`/dashboard/ticket/${t.id}`} className="flex items-center justify-between px-3 py-3 text-sm hover:bg-slate-50"><span>{t.title} <span className="text-xs text-slate-400">· {t.type}</span></span><RequestBadge status={t.status} /></Link></li>)}
          {!evTickets.length && <li className="px-3 py-3 text-sm text-slate-500">No tickets yet.</li>}
        </ul></Card>
      )}
      {tab === "Paperworks" && paperAccess && <Paperworks ev={ev} onOpenTasks={() => setTab("Tasks")} />}
      {tab === "Timeline" && <Timeline ev={ev} canEdit={paperEdit} canReview={can("ticket.review")} tasks={paperAccess && !summaryOnly ? taskData?.tasks : undefined} isExcom={excomAccess} onOpenTasks={() => setTab("Tasks")} />}
      {tab === "Day-of" && real && !summaryOnly && <DayOfTab eventId={ev.id} eventName={ev.title} dates={ev.dates ?? []} committees={committees.map((c) => ({ id: c.committeeId, name: c.name }))} myId={user?.id ?? ""} locked={ev.status === "cancelled"} />}
      {tab === "Files" && real && !summaryOnly && taskData && (
        <EventFiles eventId={ev.id} tasks={paperAccess || excomAccess || anyCoordinator ? taskData.tasks : taskData.tasks.filter((x) => x.files.length > 0 || (!!x.committeeId && !!taskData.access.committees[x.committeeId]?.update))} committees={committees.map((c) => ({ id: c.committeeId, name: c.name }))}
          onOpenTask={(t) => { if (t.committeeId) { setTeam(Object.keys(TEAM_NAME).find((k) => TEAM_NAME[k] === committees.find((c) => c.committeeId === t.committeeId)?.name) ?? ""); setTab("Divisions"); } else setTab(paperAccess ? "Tasks" : "Timeline"); }} />
      )}
      {tab === "About" && (
        <div className="flex flex-col gap-4">
          <Card className="p-5 text-sm leading-relaxed text-slate-700">
            <div className="mb-2"><Badge tone="violet">{EVENT_KIND[ev.kind]}</Badge></div>
            {ev.about || "No description."}
          </Card>
          <Committee ev={ev} />
        </div>
      )}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6" onClick={() => setEditing(false)} role="dialog" aria-modal="true" aria-label="Edit event">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-900">Edit event</h3>
              <button onClick={() => setEditing(false)} aria-label="Close" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><X className="size-5" /></button>
            </div>
            <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
              <Field label="Title"><input className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
              <Field label="Event dates"><DateListPicker value={f.dates} onChange={(dates) => setF({ ...f, dates })} /></Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Event type">
                  <select className={inputCls} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as EventKind })}>
                    {(Object.keys(EVENT_KIND) as EventKind[]).map((k) => <option key={k} value={k}>{EVENT_KIND[k]}</option>)}
                  </select>
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {([["pm", "Project Manager"], ["secretary", "Secretary"], ["treasurer", "Treasurer"]] as const).map(([k, label]) => (
                  <Field key={k} label={label}>
                    <PersonSelect value={f[k]} emptyLabel="Not assigned" disabled={k === "pm" ? !has("event.manage") : !canManage}
                      onChange={(id) => setF({ ...f, [k]: id })} options={directory.map((u) => ({ id: u.userId, name: u.fullname, label: u.label }))} />
                  </Field>
                ))}
              </div>
              <Field label="About"><textarea className={cn(inputCls, "min-h-[96px] resize-y")} value={f.about} onChange={(e) => setF({ ...f, about: e.target.value })} /></Field>
              {formErr && <p className="text-sm text-red-600" role="alert">{formErr}</p>}
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">
              <Btn onClick={() => setEditing(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={saveEdit}>Save changes</Btn>
            </div>
          </div>
        </div>
      )}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6" onClick={() => setDeleting(false)} role="dialog" aria-modal="true" aria-label="Delete event">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900">Delete &ldquo;{ev.title}&rdquo;?</h3>
            <p className="mt-2 text-sm text-slate-600">The event disappears from the event list and the calendar. Its data is kept in the database (soft delete), but you cannot restore it from this page.</p>
            {deleteErr && <p className="mt-2 text-sm text-red-600">{deleteErr}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <Btn onClick={() => setDeleting(false)}>Keep event</Btn>
              <button onClick={async () => {
                try { await deleteEvent(ev.id); } catch (e) { setDeleteErr((e as { response?: { data?: { error?: string } } }).response?.data?.error ?? "Could not delete the event"); return; }
                // The event list reloads from the API when it opens, so the deleted event is gone there.
                router.push("/dashboard/event");
              }} className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700">Delete event</button>
            </div>
          </div>
        </div>
      )}
      {cancelling && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6" onClick={() => setCancelling(false)} role="dialog" aria-modal="true" aria-label="Cancel event">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900">Cancel &ldquo;{ev.title}&rdquo;?</h3>
            <p className="mt-2 text-sm text-slate-600">The event is marked as Cancelled and can no longer be edited. Its tickets and to-dos stay readable.</p>
            <div className="mt-6 flex justify-end gap-2">
              <Btn onClick={() => setCancelling(false)}>Keep event</Btn>
              <button onClick={async () => { try { await updateEvent(ev.id, { statusId: 4 }); } catch { return; } setEvents((p) => p.map((e) => (e.id === ev.id ? { ...e, status: "cancelled" } : e))); setCancelling(false); }} className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700">Cancel event</button>
            </div>
          </div>
        </div>
      )}
    </Page>
  );
}

// Hooks above must not run before the event exists: after a reload the list is still the demo seed until the API answers.
export default function EventDetailPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { events, eventsReady, eventsFailed, reloadEvents } = useDemo();
  if (!eventsReady && !events.some((e) => e.id === eventId) && /^[0-9a-f-]{36}$/i.test(eventId)) {
    return <Page><p className="text-sm text-slate-500">Loading event...</p></Page>;
  }
  if (eventsReady && eventsFailed && !events.some((e) => e.id === eventId)) {
    return (
      <Page>
        <Card className="flex flex-col items-start gap-3 p-5">
          <h2 className="text-base font-semibold text-slate-900">The events could not be loaded</h2>
          <p className="text-sm text-slate-500">The server did not answer or returned an error, so this event cannot be shown. This is not a missing page. Check that the API is running, then try again.</p>
          <Btn variant="primary" onClick={() => void reloadEvents()}>Try again</Btn>
        </Card>
      </Page>
    );
  }
  return <EventDetail />;
}
