"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileText, Paperclip, X } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { DemoTicket, TEAM_NAME, org } from "@/lib/demo";
import { Btn, Card, Field, LinkBtn, Page, PageHeader, inputCls } from "@/components/protected/demo/ui";
import { cn } from "@/lib/utils";

const TYPES = { event: ["Approval", "Proposal", "ToR", "Partnership proposal", "MoA", "Invitation letter", "LPJ", "LAK", "Question"], general: ["Approval", "Sick leave", "Absence", "Question"] } as const;
const kb = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

function Form() {
  const router = useRouter();
  const q = useSearchParams();
  const { events, setTickets, user, users, can } = useDemo();
  const usable = events.filter((e) => e.status !== "cancelled" && (e.mine || can("event.update")));
  const preEvent = usable.find((e) => e.id === q.get("event"));
  const [kind, setKind] = useState<"event" | "general">(preEvent ? "event" : "general");
  const [eventId, setEventId] = useState(preEvent?.id ?? usable[0]?.id ?? "");
  const [team, setTeam] = useState(q.get("team") ?? "");
  const [type, setType] = useState(q.get("type") ?? "Approval");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [deadline, setDeadline] = useState("");
  const [files, setFiles] = useState<{ name: string; size: string }[]>([]);
  // Tickets are sent to a division (its Manager or Vice Manager reviews them) or straight to Excom.
  const myDiv = org.divisions.find((d) => d.slug === user?.division);
  const [sendTo, setSendTo] = useState(myDiv?.slug ?? "excom");
  const [err, setErr] = useState("");

  const ev = events.find((e) => e.id === eventId);
  const teams = ev?.teams ?? [];
  const teamValue = teams.includes(team) ? team : teams[0] ?? "";
  const types = TYPES[kind];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!title.trim()) return setErr("Give the ticket a title.");
    if (kind === "event" && (!ev || !teamValue)) return setErr("Pick an event and a division.");
    const id = `t${Date.now()}`;
    const t: DemoTicket = {
      id, title: title.trim(), type: types.includes(type as never) ? type : types[0], kind,
      eventId: kind === "event" ? eventId : null,
      division: kind === "event" ? TEAM_NAME[teamValue] : "",
      owner: kind === "event" ? `Team ${TEAM_NAME[teamValue]}` : user.name,
      status: "pending", deadline: deadline || null, createdBy: user.id,
      sendTo: sendTo === "excom" ? null : sendTo, updated: "just now",
      description: desc.trim(), files, created: new Date().toISOString().slice(0, 10),
      thread: desc.trim() ? [{ from: user.name, label: "Member", ago: "just now", avatar: user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase(), text: desc.trim() }] : [],
    };
    setTickets((p) => [t, ...p]);
    router.push(`/ticket/${id}`);
  };

  const seg = (on: boolean) => cn("flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition", on ? "border-[#CDBBE3] bg-[#F3EEF9] text-bssc-purple" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50");

  return (
    <Page>
      <PageHeader title="New ticket" description="Send a request for approval, inside an event or in general" crumbs={[{ label: "Ticket", href: "/ticket" }, { label: "New ticket" }]} />
      <form onSubmit={submit} className="flex items-start gap-6">
        <Card className="flex min-w-0 flex-1 flex-col gap-5 p-6">
          <Field label="Ticket for">
            <div className="flex gap-3">
              <button type="button" onClick={() => { setKind("event"); setType("Approval"); }} className={seg(kind === "event")}>Event ticket</button>
              <button type="button" onClick={() => { setKind("general"); setType("Approval"); }} className={seg(kind === "general")}>General</button>
            </div>
          </Field>
          {kind === "event" && (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Event">
                <select className={inputCls} value={eventId} onChange={(e) => setEventId(e.target.value)}>
                  {usable.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
                </select>
              </Field>
              <Field label="Division">
                <select className={inputCls} value={teamValue} onChange={(e) => setTeam(e.target.value)}>
                  {teams.map((t) => <option key={t} value={t}>{TEAM_NAME[t]}</option>)}
                </select>
              </Field>
            </div>
          )}
          <Field label="Send to">
            {myDiv ? (
              <select className={inputCls} value={sendTo} onChange={(e) => setSendTo(e.target.value)}>
                <option value={myDiv.slug}>{myDiv.name} (reviewed by its Manager or Vice Manager)</option>
                <option value="excom">Excom</option>
              </select>
            ) : <input className={`${inputCls} bg-slate-50 text-slate-500`} value="Excom" disabled />}
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Type">
              <select className={inputCls} value={types.includes(type as never) ? type : types[0]} onChange={(e) => setType(e.target.value)}>
                {types.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Deadline (optional)"><input type="date" className={inputCls} value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>
          </div>
          <Field label="Title"><input className={inputCls} value={title} onChange={(e) => { setTitle(e.target.value); setErr(""); }} placeholder="e.g. Proposal sponsor" /></Field>
          <Field label="Description">
            <textarea className={cn(inputCls, "min-h-[120px] resize-y")} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Explain what you need Excom to review or decide" />
          </Field>
          <div>
            <span className="mb-1 block text-xs text-slate-500">Attachments</span>
            <div className="flex flex-wrap gap-2">
              {files.map((f, i) => (
                <span key={`${f.name}-${i}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-900">
                  <FileText className="size-4 text-slate-500" />{f.name}<span className="text-xs text-slate-500">{f.size}</span>
                  <button type="button" onClick={() => setFiles((p) => p.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`} className="text-slate-400 hover:text-red-600"><X className="size-3.5" /></button>
                </span>
              ))}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50">
                <Paperclip className="size-4" />Add file
                <input type="file" multiple className="hidden" onChange={(e) => { const add = Array.from(e.target.files ?? []).map((f) => ({ name: f.name, size: kb(f.size) })); setFiles((p) => [...p, ...add]); e.target.value = ""; }} />
              </label>
            </div>
          </div>
          {err && <p className="text-sm text-red-600" role="alert">{err}</p>}
          <div className="flex gap-2">
            <Btn type="submit" variant="primary">Submit ticket</Btn>
            <LinkBtn href="/ticket">Cancel</LinkBtn>
          </div>
        </Card>

        <Card className="w-[300px] shrink-0 p-5">
          <h2 className="mb-3 text-base font-semibold text-slate-900">What happens next</h2>
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-slate-600">
            <li>The ticket starts as <b className="font-semibold text-slate-900">Pending</b> and the person you send it to is notified.</li>
            <li>They accept it or ask for a revision with a comment.</li>
            <li>After a revision, update the ticket in the conversation and send it again.</li>
          </ol>
        </Card>
      </form>
    </Page>
  );
}

export default function NewTicketPage() {
  return <Suspense fallback={null}><Form /></Suspense>;
}
