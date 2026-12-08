"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { Calendar, ChevronLeft, FileText, User, Users, X } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { Committee, Paperworks, Timeline } from "@/components/protected/demo/event-flow";
import { EVENT_KIND, EventKind, PIC_LABEL, TEAM_PIC, TEAM_ROLES, TODO_STATUS, Todo, TodoStatus, fmtDate, fmtRange, TEAM_NAME } from "@/lib/demo";
import { cn } from "@/lib/utils";
import { FileOpen } from "@/components/protected/demo/file-preview";
import { Badge, Btn, Card, Field, LinkBtn, EventBadge, Page, Pills, TicketBadge, inputCls } from "@/components/protected/demo/ui";

const TABS = ["Divisions", "Tasks", "Tickets", "Paperworks", "Timeline", "About"] as const;
type Tab = (typeof TABS)[number];
const STATUS_TONE: Record<TodoStatus, string> = { todo: "bg-slate-100 text-slate-600", progress: "bg-[#FDF1D8] text-[#9A6410]", done: "bg-[#EEF5D3] text-[#587012]" };
const Label = ({ children }: { children: React.ReactNode }) => <div className="text-[11px] leading-[13px] font-semibold text-slate-400 uppercase">{children}</div>;

export default function EventDetailPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { events, setEvents, tickets, setTickets, scopes, can, user, users, teamMembers, setTeamMembers, todos, setTodos } = useDemo();
  const [editing, setEditing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [f, setF] = useState({ title: "", start: "", end: "", kind: "general" as EventKind, pm: "", secretary: "", treasurer: "", about: "" });
  const [formErr, setFormErr] = useState("");
  const [showAll, setShowAll] = useState<Record<string, boolean>>({});
  const [newTodo, setNewTodo] = useState<Record<string, string>>({});
  const [managing, setManaging] = useState<string | null>(null);
  const [pick, setPick] = useState("");
  const [pickRole, setPickRole] = useState(TEAM_ROLES[1]);
  const [tab, setTab] = useState<Tab>("Divisions");
  const ev = events.find((e) => e.id === eventId);
  if (!ev) notFound();
  const evTickets = tickets.filter((t) => t.eventId === ev.id);
  const summaryOnly = !ev.mine && !can("event.update");
  const canManage = can("event.update") || (!!user && ev.pmId === user.id);
  const idByName = (n: string) => users.find((u) => u.name === n)?.id ?? "";
  const openEdit = () => {
    setF({ title: ev.title, start: ev.start, end: ev.end, kind: ev.kind, pm: ev.pmId ?? idByName(ev.pm), secretary: idByName(ev.leadership.secretary), treasurer: idByName(ev.leadership.treasurer), about: ev.about });
    setFormErr(""); setEditing(true);
  };
  const saveEdit = () => {
    if (!f.title.trim()) return setFormErr("Give the event a title.");
    if (!f.start) return setFormErr("Pick a start date.");
    if (f.end && f.end < f.start) return setFormErr("The end date cannot be before the start date.");
    const nm = (id: string) => users.find((u) => u.id === id)?.name ?? "Not assigned";
    setEvents((p) => p.map((e) => (e.id === ev.id ? {
      ...e, title: f.title.trim(), start: f.start, end: f.end || f.start, kind: f.kind, about: f.about.trim(),
      pm: nm(f.pm), pmId: f.pm || undefined, leadership: { pm: nm(f.pm), secretary: nm(f.secretary), treasurer: nm(f.treasurer) },
    } : e)));
    setEditing(false);
  };
  const keyOf = (team: string) => `${ev.id}:${team}`;
  const membersOf = (team: string) => teamMembers[keyOf(team)] ?? [];
  const paperEdit = canManage || ev.teams.some((t) => isCoord(t));
  const total = ev.teams.reduce((n, t) => n + membersOf(t).length, 0);
  const isCoord = (team: string) => !!user && membersOf(team).some((m) => m.role === "Coordinator" && (m.userId === user.id || m.name === user.name));
  const todosOf = (team: string) => todos[keyOf(team)] ?? [];
  const patchTodo = (team: string, id: string, patch: Partial<Todo>) => setTodos((p) => ({ ...p, [keyOf(team)]: todosOf(team).map((t) => (t.id === id ? { ...t, ...patch } : t)) }));
  const addTodo = (team: string) => {
    const text = (newTodo[team] ?? "").trim();
    if (!text || !user) return;
    const source: Todo["source"] = canManage ? "pm" : "member";
    setTodos((p) => ({ ...p, [keyOf(team)]: [...todosOf(team), { id: `td${Date.now()}`, text, status: "todo" as const, source, by: canManage && ev.pmId === user.id ? ev.pm : user.name }] }));
    setNewTodo((p) => ({ ...p, [team]: "" }));
  };
  const setRole = (team: string, i: number, role: string) => setTeamMembers((p) => ({ ...p, [keyOf(team)]: membersOf(team).map((m, j) => (j === i ? { ...m, role } : m)) }));
  const removeMember = (team: string, i: number) => setTeamMembers((p) => ({ ...p, [keyOf(team)]: membersOf(team).filter((_, j) => j !== i) }));
  const addMember = (team: string) => {
    const u = users.find((x) => x.id === pick);
    if (!u) return;
    setTeamMembers((p) => ({ ...p, [keyOf(team)]: [...membersOf(team), { name: u.name, role: pickRole, userId: u.id }] }));
    setPick(""); setPickRole(TEAM_ROLES[1]);
  };

  return (
    <Page>
      <div className="flex items-center gap-1.5 text-[13px]">
        <ChevronLeft className="size-4 text-slate-500" />
        <Link href="/event" className="font-medium text-slate-500">Event</Link>
        <span className="text-slate-400">/</span>
        <span className="font-medium text-slate-900">{ev.title}</span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <h1 className="text-[28px] leading-[34px] font-bold text-slate-900">{ev.title}</h1>
            <EventBadge status={ev.status} />
          </div>
          <div className="flex items-center gap-5 text-sm text-slate-500">
            <span className="flex items-center gap-1.5"><Calendar className="size-4" />{fmtRange(ev.start, ev.end)}</span>
            <span className="flex items-center gap-1.5"><User className="size-4" />PM: {ev.pm}</span>
            <span className="flex items-center gap-1.5"><Users className="size-4" />{summaryOnly ? "Members hidden" : `${total || ev.members} members`}</span>
          </div>
        </div>
        {canManage && ev.status !== "cancelled" && (
          <div className="flex gap-2.5">
            <Btn onClick={openEdit}>Edit event</Btn>
            <Btn onClick={() => setCancelling(true)}>Cancel event</Btn>
          </div>
        )}
      </div>

      <Pills items={TABS.map((t) => ({ key: t, label: t }))} value={tab} onChange={setTab} />

      {tab === "Divisions" && (
        <div className="grid grid-cols-3 items-start gap-4">
          {ev.teams.map((team) => {
            const scope = scopes.find((s) => s.id === `event-${team}`);
            const members = membersOf(team);
            const isManaging = managing === team && canManage;
            const tk = evTickets.filter((t) => t.division === TEAM_NAME[team]);
            return (
              <Card key={team} className="overflow-hidden">
                <div className="flex items-center justify-between px-5 pt-[18px] pb-3.5">
                  <div className="flex flex-col gap-0.5">
                    <div className="text-lg leading-[22px] font-bold text-slate-900">{TEAM_NAME[team]}</div>
                    <div className="text-[13px] leading-4 text-slate-500">{summaryOnly ? "Members hidden" : `${members.length} members`}</div>
                  </div>
                  {!summaryOnly && canManage && (
                    <button onClick={() => { setManaging(isManaging ? null : team); setPick(""); }} className="text-[13px] font-medium text-bssc-purple">{isManaging ? "Done" : "Manage members"}</button>
                  )}
                </div>
                {!summaryOnly && (
                  <div className="flex flex-col gap-2.5 border-t border-slate-200 px-5 py-3.5">
                    <div className="flex items-center justify-between">
                      <Label>Members</Label>
                      {!isManaging && <button onClick={() => setShowAll((p) => ({ ...p, [team]: !p[team] }))} className="text-xs font-medium text-bssc-purple">{showAll[team] ? "Show less" : "Show all"}</button>}
                    </div>
                    {!isManaging && !showAll[team] ? (
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-2">
                          {[{ name: ev.leadership[TEAM_PIC[team]], role: "PM" }, ...members].slice(0, 6).map((m, i) => (
                            <span key={`${m.name}-${i}`} title={`${m.name} (${m.role})`}
                              className={cn("flex size-8 items-center justify-center rounded-full border-2 border-white text-[11px] font-semibold",
                                m.role === "PM" ? "bg-bssc-purple text-white" : m.role === "Coordinator" ? "bg-[#E4DAF1] text-[#593883]" : "bg-slate-100 text-slate-600")}>
                              {m.role === "PM" ? "PM" : m.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                            </span>
                          ))}
                          {members.length + 1 > 6 && <span className="flex size-8 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[11px] font-semibold text-slate-500">+{members.length + 1 - 6}</span>}
                        </div>
                        <span className="text-xs text-slate-500">PIC, {members.filter((m) => m.role === "Coordinator").length} coordinator, {members.filter((m) => m.role !== "Coordinator").length} staff</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-7 items-center justify-center rounded-full bg-[#EDE7F6] text-[10px] font-semibold text-[#593883]">PM</span>
                          <span className="flex-1 truncate text-sm text-slate-900">{ev.leadership[TEAM_PIC[team]]}</span>
                          <Badge tone="purple">PIC · {PIC_LABEL[TEAM_PIC[team]]}</Badge>
                        </div>
                        {members.map((m, i) => (
                          <div key={`${m.name}-${i}`} className="flex items-center gap-2.5">
                            <span className="flex size-7 items-center justify-center rounded-full bg-[#E4DAF1] text-[10px] font-semibold text-[#593883]">{m.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
                            <span className="flex-1 truncate text-sm text-slate-900">{m.name}</span>
                            {isManaging ? (
                              <>
                                <select value={m.role} onChange={(e) => setRole(team, i, e.target.value)} className="rounded-md border border-slate-200 bg-white px-1.5 py-1 text-xs text-slate-700">
                                  {TEAM_ROLES.map((r) => <option key={r}>{r}</option>)}
                                </select>
                                <button onClick={() => removeMember(team, i)} aria-label={`Remove ${m.name}`} className="text-slate-400 hover:text-red-600"><X className="size-4" /></button>
                              </>
                            ) : <Badge tone={m.role === "Coordinator" ? "violet" : "slate"}>{m.role}</Badge>}
                          </div>
                        ))}
                      </>
                    )}
                    {isManaging && (
                      <div className="mt-1 flex flex-col gap-2 rounded-lg border border-dashed border-slate-300 p-3">
                        <select value={pick} onChange={(e) => setPick(e.target.value)} className={inputCls}>
                          <option value="">Select a user</option>
                          {users.filter((u) => u.role !== "excom" && !members.some((m) => m.userId === u.id || m.name === u.name)).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                        <div className="flex gap-2">
                          <select value={pickRole} onChange={(e) => setPickRole(e.target.value)} className={inputCls}>
                            {TEAM_ROLES.map((r) => <option key={r}>{r}</option>)}
                          </select>
                          <Btn variant="primary" disabled={!pick} onClick={() => addMember(team)}>Add</Btn>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {!summaryOnly && (() => {
                  const list = todosOf(team);
                  const canAssign = canManage || isCoord(team);
                  const mine = (t: Todo) => !!user && (t.assignee === user.name || t.by === user.name);
                  const next: Record<TodoStatus, TodoStatus> = { todo: "progress", progress: "done", done: "todo" };
                  const ini = (n: string) => n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
                  return (
                    <div className="flex flex-col gap-1 border-t border-slate-200 px-5 py-3.5">
                      <div className="mb-1 flex items-center justify-between">
                        <Label>To-do</Label>
                        <span className="text-xs text-slate-400">{list.filter((t) => t.status === "done").length}/{list.length}</span>
                      </div>
                      {list.map((t) => {
                        const canEdit = canAssign || mine(t);
                        const label = TODO_STATUS.find((o) => o.key === t.status)?.label;
                        return (
                          <div key={t.id} className="group flex items-center gap-2.5 py-1">
                            <button type="button" disabled={!canEdit} onClick={() => patchTodo(team, t.id, { status: next[t.status] })}
                              title={`${label}${canEdit ? " (click to change)" : ""}`} aria-label={`Status: ${label}`}
                              className={cn("flex size-[18px] shrink-0 items-center justify-center rounded-full border-2 text-white",
                                t.status === "done" ? "border-[#6E8F19] bg-[#6E8F19]" : t.status === "progress" ? "border-[#F4B344]" : "border-slate-300", !canEdit && "cursor-default")}>
                              {t.status === "done" && <span className="text-[10px] leading-none">✓</span>}
                              {t.status === "progress" && <span className="size-2 rounded-full bg-[#F4B344]" />}
                            </button>
                            {canManage
                              ? <input value={t.text} onChange={(e) => patchTodo(team, t.id, { text: e.target.value })} onBlur={(e) => !e.target.value.trim() && patchTodo(team, t.id, { text: t.text || "Untitled" })} aria-label="Edit to-do" title={`Added by ${t.by} (click to edit)`}
                                  className={cn("min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm outline-none hover:border-slate-200 focus:border-bssc-purple", t.status === "done" ? "text-slate-400 line-through" : "text-slate-900")} />
                              : <span className={cn("min-w-0 flex-1 text-sm", t.status === "done" ? "text-slate-400 line-through" : "text-slate-900")} title={`Added by ${t.by}`}>{t.text}</span>}
                            <span className="relative flex size-6 shrink-0 items-center justify-center" title={t.assignee ? `Assigned to ${t.assignee}` : canAssign ? "Assign" : undefined}>
                              {t.assignee ? <span className="flex size-6 items-center justify-center rounded-full bg-[#E4DAF1] text-[10px] font-semibold text-[#593883]">{ini(t.assignee)}</span>
                                : canAssign ? <span className="flex size-6 items-center justify-center rounded-full border border-dashed border-slate-300 text-xs text-slate-400">+</span> : null}
                              {canAssign && (
                                <select value={t.assignee ?? ""} onChange={(e) => patchTodo(team, t.id, { assignee: e.target.value || undefined })} aria-label="Assignee" className="absolute inset-0 cursor-pointer opacity-0">
                                  <option value="">Unassigned</option>
                                  {members.map((m) => <option key={m.name} value={m.name}>{m.name} ({m.role})</option>)}
                                </select>
                              )}
                            </span>
                            {(canManage || (t.source !== "default" && (canAssign || t.by === user?.name)))
                              ? <button onClick={() => setTodos((p) => ({ ...p, [keyOf(team)]: todosOf(team).filter((x) => x.id !== t.id) }))} aria-label="Delete to-do" className="text-slate-300 hover:text-red-600"><X className="size-4" /></button>
                              : <span className="size-4" />}
                          </div>
                        );
                      })}
                      {!list.length && <span className="text-sm text-slate-400">No to-dos yet.</span>}
                      <input className="mt-1 w-full rounded-lg border border-dashed border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-bssc-purple" placeholder="Add a to-do and press Enter" value={newTodo[team] ?? ""}
                        onChange={(e) => setNewTodo((p) => ({ ...p, [team]: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && addTodo(team)} />
                    </div>
                  );
                })()}
                <div className="flex flex-col gap-2.5 border-t border-slate-200 px-5 py-3.5">
                  <Label>Guidelines and templates</Label>
                  {scope?.guidelines.map((g) => (
                    <FileOpen key={g.title} name={`${g.title}.pdf`} className="flex w-full items-center gap-2.5 rounded-lg py-1 text-left hover:bg-slate-50">
                      <FileText className="size-[18px] text-slate-500" />
                      <span className="flex-1 text-sm text-slate-900">{g.title}</span>
                      <Badge tone="slate" className="text-slate-600">Guideline</Badge>
                    </FileOpen>
                  ))}
                  {scope?.templates.map((t) => (
                    <FileOpen key={t.name} name={t.name} className="flex w-full items-center gap-2.5 rounded-lg py-1 text-left hover:bg-slate-50">
                      <FileText className="size-[18px] text-slate-500" />
                      <span className="flex-1 text-sm text-slate-900">{t.name}</span>
                      <span className="rounded-full bg-[#F3EEF9] px-2.5 py-[3px] text-xs leading-[15px] font-medium text-bssc-purple">Template</span>
                    </FileOpen>
                  ))}
                </div>
                <div className="flex flex-col gap-2.5 border-t border-slate-200 px-5 py-3.5">
                  <Label>Tickets</Label>
                  {tk.map((t) => (
                    <Link key={t.id} href={`/ticket/${t.id}`} className="flex items-center justify-between gap-2.5">
                      <span className="text-sm text-slate-900">{t.title}</span><TicketBadge status={t.status} />
                    </Link>
                  ))}
                  {!tk.length && <span className="text-sm text-slate-400">No tickets yet.</span>}
                </div>
                {!summaryOnly && (
                  <div className="border-t border-slate-200 px-5 pt-2 pb-5">
                    <LinkBtn href={`/ticket/new?event=${ev.id}&team=${team}`} plus>New ticket</LinkBtn>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {tab === "Tasks" && (() => {
        const all = "all";
        const list = todosOf(all);
        const people = Array.from(new Set(ev.teams.flatMap((t) => membersOf(t).map((m) => m.name))));
        const next: Record<TodoStatus, TodoStatus> = { todo: "progress", progress: "done", done: "todo" };
        const ini = (n: string) => n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
        return (
          <Card><div className="flex flex-col gap-1 px-5 py-4">
            <div className="mb-1 flex items-center justify-between">
              <Label>Event tasks</Label>
              <span className="text-xs text-slate-400">{list.filter((t) => t.status === "done").length}/{list.length}</span>
            </div>
            {list.map((t) => {
              const label = TODO_STATUS.find((o) => o.key === t.status)?.label;
              const canEdit = canManage || t.assignee === user?.name;
              return (
                <div key={t.id} className="flex items-center gap-2.5 py-1">
                  <button type="button" disabled={!canEdit} onClick={() => patchTodo(all, t.id, { status: next[t.status] })} title={`${label}${canEdit ? " (click to change)" : ""}`} aria-label={`Status: ${label}`}
                    className={cn("flex size-[18px] shrink-0 items-center justify-center rounded-full border-2 text-white", t.status === "done" ? "border-[#6E8F19] bg-[#6E8F19]" : t.status === "progress" ? "border-[#F4B344]" : "border-slate-300", !canEdit && "cursor-default")}>
                    {t.status === "done" && <span className="text-[10px] leading-none">✓</span>}
                    {t.status === "progress" && <span className="size-2 rounded-full bg-[#F4B344]" />}
                  </button>
                  {canManage
                    ? <input value={t.text} onChange={(e) => patchTodo(all, t.id, { text: e.target.value })} aria-label="Edit task" className={cn("min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm outline-none hover:border-slate-200 focus:border-bssc-purple", t.status === "done" ? "text-slate-400 line-through" : "text-slate-900")} />
                    : <span className={cn("min-w-0 flex-1 text-sm", t.status === "done" ? "text-slate-400 line-through" : "text-slate-900")}>{t.text}</span>}
                  <span className="relative flex size-6 shrink-0 items-center justify-center" title={t.assignee ? `Assigned to ${t.assignee}` : canManage ? "Assign" : undefined}>
                    {t.assignee ? <span className="flex size-6 items-center justify-center rounded-full bg-[#E4DAF1] text-[10px] font-semibold text-[#593883]">{ini(t.assignee)}</span>
                      : canManage ? <span className="flex size-6 items-center justify-center rounded-full border border-dashed border-slate-300 text-xs text-slate-400">+</span> : null}
                    {canManage && (
                      <select value={t.assignee ?? ""} onChange={(e) => patchTodo(all, t.id, { assignee: e.target.value || undefined })} aria-label="Assignee" className="absolute inset-0 cursor-pointer opacity-0">
                        <option value="">Unassigned</option>
                        {people.map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                    )}
                  </span>
                  {canManage ? <button onClick={() => setTodos((p) => ({ ...p, [keyOf(all)]: todosOf(all).filter((x) => x.id !== t.id) }))} aria-label="Delete task" className="text-slate-300 hover:text-red-600"><X className="size-4" /></button> : <span className="size-4" />}
                </div>
              );
            })}
            {!list.length && <span className="text-sm text-slate-400">No event tasks yet.</span>}
            {canManage && <input className="mt-1 w-full rounded-lg border border-dashed border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-bssc-purple" placeholder="Add an event task and press Enter" value={newTodo[all] ?? ""}
              onChange={(e) => setNewTodo((p) => ({ ...p, [all]: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && addTodo(all)} />}
          </div></Card>
        );
      })()}
      {tab === "Tickets" && (
        <Card><ul className="divide-y divide-slate-100 p-2">
          {evTickets.map((t) => <li key={t.id}><Link href={`/ticket/${t.id}`} className="flex items-center justify-between px-3 py-3 text-sm hover:bg-slate-50"><span>{t.title} <span className="text-xs text-slate-400">· {t.division}</span></span><TicketBadge status={t.status} /></Link></li>)}
          {!evTickets.length && <li className="px-3 py-3 text-sm text-slate-500">No tickets yet.</li>}
        </ul></Card>
      )}
      {tab === "Paperworks" && <Paperworks ev={ev} canEdit={paperEdit} canReview={can("ticket.review")} />}
      {tab === "Timeline" && <Timeline ev={ev} canEdit={paperEdit} canReview={can("ticket.review")} />}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-6" onClick={() => setEditing(false)} role="dialog" aria-modal="true" aria-label="Edit event">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-900">Edit event</h3>
              <button onClick={() => setEditing(false)} aria-label="Close" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><X className="size-5" /></button>
            </div>
            <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
              <Field label="Title"><input className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
              <div className="grid grid-cols-3 gap-4">
                <Field label="Start"><input type="date" className={inputCls} value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></Field>
                <Field label="End"><input type="date" className={inputCls} value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} /></Field>
                <Field label="Event type">
                  <select className={inputCls} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as EventKind })}>
                    {(Object.keys(EVENT_KIND) as EventKind[]).map((k) => <option key={k} value={k}>{EVENT_KIND[k]}</option>)}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {([["pm", "Project Manager"], ["secretary", "Secretary"], ["treasurer", "Treasurer"]] as const).map(([k, label]) => (
                  <Field key={k} label={label}>
                    <select className={inputCls} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>
                      <option value="">Not assigned</option>
                      {users.filter((u) => u.role !== "excom").map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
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
      {cancelling && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-6" onClick={() => setCancelling(false)} role="dialog" aria-modal="true" aria-label="Cancel event">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900">Cancel &ldquo;{ev.title}&rdquo;?</h3>
            <p className="mt-2 text-sm text-slate-600">The event is marked as Cancelled and can no longer be edited. Its tickets and to-dos stay readable.</p>
            <div className="mt-6 flex justify-end gap-2">
              <Btn onClick={() => setCancelling(false)}>Keep event</Btn>
              <button onClick={() => { setEvents((p) => p.map((e) => (e.id === ev.id ? { ...e, status: "cancelled" } : e))); setCancelling(false); }} className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700">Cancel event</button>
            </div>
          </div>
        </div>
      )}
    </Page>
  );
}
