"use client";

import { Fragment } from "react";
import { useDemo } from "@/context/demo.context";
import { DemoEvent, EVENT_KIND, PIC_LABEL, TEAM_NAME, TEAM_PIC, fmtDate, paperworks, shiftWorkdays, timeline } from "@/lib/demo";
import { Badge, Card } from "./ui";
import { FileOpen } from "./file-preview";
import { LiveTimeline } from "@/components/protected/event/live-timeline";
import type { EventTask } from "@/model/eventtask";
import { cn } from "@/lib/utils";

type Props = { ev: DemoEvent; canEdit: boolean; canReview: boolean; tasks?: EventTask[]; isExcom?: boolean; onOpenTasks?: () => void };
const previewName = (n: string) => (/\.\w+$/.test(n) ? n : `${n}.pdf`);
const th = "px-5 py-2.5 text-left text-[11px] font-semibold uppercase text-slate-500";

function Check({ on, disabled, onClick, label }: { on: boolean; disabled?: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} aria-label={label}
      className={cn("flex size-[18px] shrink-0 items-center justify-center rounded border text-[11px] leading-none", on ? "border-bssc-purple bg-bssc-purple text-white" : "border-slate-300 bg-white", disabled && "opacity-50")}>
      {on ? "✓" : ""}
    </button>
  );
}

// ---------- Paperworks (guide only; the work itself happens in the Tasks tab) ----------
const PREPARED_BY: Record<string, string> = {
  proposal: "Project Manager, with the Secretary and Treasurer",
  "tor-only": "Project Manager, with the Secretary, Treasurer and Event & SPK",
  partnership: "Project Manager and Secretary, with Partnership & KR (contents) and Pubdoc & AnD (design)",
  moa: "Project Manager and Secretary, with Partnership & KR",
  invitation: "Project Manager and Secretary",
  lpj: "Project Manager, with the Secretary, Treasurer and each division for its report",
  lak: "Project Manager, with the Secretary and Treasurer",
};
const ATTACHMENT_BY: Record<string, string> = {
  tor: "PM, Secretary, Treasurer or Event & SPK",
  proposal: "PM, Secretary or Treasurer",
  rundown: "Event & SPK, with the PM",
  denah: "Event & SPK, with the PM",
  budget: "PM, Secretary or Treasurer",
  quotation: "PM, Secretary or Treasurer",
  cv: "PM, Secretary or Treasurer",
  financial: "PM or Treasurer",
};
const BSSC = "bssc16thpresidency@gmail.com";
const EA = "ExternalAffairsbssc16th@gmail.com";
const SOA = "muhammad.aziz@binus.edu";
const MGR = "adperdana@binus.edu";
// Who sends what to whom (email), from the paperwork and design guide.
const PAPER_ROUTES: [string, string, string, string][] = [
  ["Revision / approval from EXCOM BSSC", "Secretary Event", `To: ${BSSC}`, "Google Docs, Google Sheets"],
  ["Revision & approval from SOA", "Secretary Event", `To: ${SOA}\ncc: ${MGR}, ${BSSC}`, "Google Docs, Google Sheets"],
  ["Revision & approval from SSO BSQ Manager", "Secretary Event", `To: ${MGR}\ncc: ${SOA}, ${BSSC}`, ".pdf, .xlsx"],
];
const DESIGN_ROUTES: [string, string, string, string][] = [
  ["Revision / approval from Design Revision Team", "Coordinator of PubDoc or PIC of the design", `To: ${EA}\ncc: ${BSSC}`, ".pdf"],
  ["Revision / approval from SSO BSQ", "Coordinator of PubDoc or PIC of the design", `To: ${SOA}\ncc: ${MGR}, ${BSSC}, ${EA}`, ".pdf"],
  ["Post request (after approval)", "Coordinator of PubDoc", `To: ${EA}\ncc: ${BSSC}`, ".pdf"],
];

function RouteTable({ title, rows }: { title: string; rows: [string, string, string, string][] }) {
  return (
    <Card className="overflow-hidden">
      <div className="px-5 pt-4 pb-3 text-sm font-semibold text-slate-900">{title}</div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr><th className={th}>Action</th><th className={th}>Sent from</th><th className={th}>Sent to &amp; cc</th><th className={th}>File type</th></tr></thead>
          <tbody>
            {rows.map(([action, from, to, type]) => (
              <tr key={action} className="border-t border-slate-200 align-top">
                <td className="px-5 py-2.5 text-slate-900">{action}</td>
                <td className="px-5 py-2.5 text-slate-600">{from}</td>
                <td className="px-5 py-2.5 text-[13px] break-all whitespace-pre-line text-slate-600">{to}</td>
                <td className="px-5 py-2.5 text-slate-600">{type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

const FLOW = [
  ["Prepare", "Upload each document in the Tasks tab. Only the people listed can upload it."],
  ["Send to EXCOM BSSC", "When the mandatory documents are in, the Secretary presses Send to EXCOM BSSC (the PM and Treasurer can do it too). A draft ticket opens with the documents attached and a ready-made request letter; review it, then submit it from the ticket."],
  ["EXCOM BSSC review", "EXCOM BSSC approves the ticket or asks for a revision. Follow up from the ticket."],
  ["Secretary sends to SSO", "After approval the event Secretary emails it on to SOA and SSO BSQ before the deadline, using the Email guide in the Tasks tab (the PM and Treasurer have the same access). EXCOM BSSC does not send it."],
] as const;

export function Paperworks({ ev, onOpenTasks }: { ev: DemoEvent; onOpenTasks?: () => void }) {
  const docs = paperworks.docs.filter((d) => d.kinds.includes(ev.kind));
  const section = ({ phase, title, sub }: { phase: "before" | "after"; title: string; sub: string }) => (
    <div className="flex flex-col gap-3">
      <div><h2 className="text-base font-semibold text-slate-900">{title}</h2><p className="text-[13px] text-slate-500">{sub}</p></div>
      {docs.filter((d) => d.phase === phase).map((d) => (
        <Card key={d.id} className="flex flex-col gap-3 px-5 py-4">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">{d.name}</span>
              <Badge tone={d.mandatory ? "red" : "slate"}>{d.mandatory ? "Mandatory" : "If needed"}</Badge>
            </div>
            <p className="text-[13px] text-slate-500">{d.about}</p>
            <p className="text-xs text-slate-600"><span className="font-medium text-slate-700">Prepared by:</span> {PREPARED_BY[d.id] ?? d.owner}</p>
          </div>
          {d.attachments.length > 0 && (
            <div className="flex flex-col gap-1.5 rounded-lg bg-slate-50 px-4 py-3">
              <span className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">Include</span>
              <ul className="flex flex-col gap-1 text-[13px] text-slate-700">
                {d.attachments.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-baseline gap-x-2">
                    <span className="before:mr-2 before:text-slate-400 before:content-['•']">{a.name}</span>
                    {ATTACHMENT_BY[a.id] && <span className="text-xs text-slate-400">by {ATTACHMENT_BY[a.id]}</span>}
                    {("optional" in a && a.optional) && <span className="text-xs text-slate-400">({a.optional})</span>}
                    {("note" in a && a.note) && <span className="text-xs text-slate-400">({a.note})</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">How paperwork works</h2>
            <p className="text-[13px] text-slate-500">Guide for a <b className="font-semibold text-slate-700">{EVENT_KIND[ev.kind]}</b>. Deadlines and uploads are in the Tasks tab.</p>
          </div>
          {onOpenTasks && <button type="button" onClick={onOpenTasks} className="text-[13px] font-medium text-bssc-purple hover:underline">Open Tasks →</button>}
        </div>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FLOW.map(([title, text], i) => (
            <li key={title} className="flex gap-3 rounded-xl border border-slate-200 p-3.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#EDE7F6] text-xs font-semibold text-[#593883]">{i + 1}</span>
              <div className="flex flex-col gap-0.5"><span className="text-sm font-semibold text-slate-900">{title}</span><span className="text-xs text-slate-500">{text}</span></div>
            </li>
          ))}
        </ol>
        {ev.kind === "social" && <p className="rounded-lg bg-[#F9F6FD] px-3.5 py-2.5 text-[13px] text-slate-700"><b className="font-semibold">TFI (social events):</b> the Project Manager, Secretary or Treasurer sends the proposal to TFI by email, with {BSSC} in cc. This is not a task and EXCOM BSSC does not send it.</p>}
        <p className="text-[13px] font-medium text-red-600">Keep all proof of transactions throughout the event: they are attached to the paperwork.</p>
      </Card>
      <div className="flex flex-col gap-3">
        <div><h2 className="text-base font-semibold text-slate-900">Where to send, and in which format</h2><p className="text-[13px] text-slate-500">Approvals by email. Reply all to the previous email subject; do not compose a new email.</p></div>
        <RouteTable title="Paperworks (Proposal and LPJ)" rows={PAPER_ROUTES} />
        <Card className="flex flex-col gap-1.5 px-5 py-4 text-[13px] text-slate-700">
          <span>Paperworks sent to <b className="font-semibold">SOA</b> must be signed by EXCOM BSSC.</span>
          <span>Files sent to the SSO manager must be fixed documents:</span>
          <span className="pl-3"><b className="font-semibold">.pdf</b>: Proposal (newly signed by SOA), ToR, Lampiran Kuotasi, Rundown, Denah</span>
          <span className="pl-3"><b className="font-semibold">.xlsx</b>: Anggaran</span>
        </Card>
        <RouteTable title="Designs (logo, poster, banner and others)" rows={DESIGN_ROUTES} />
        <Card className="px-5 py-4 text-[13px] text-slate-700">Every design must be approved by the Design Revision Team and SSO BSQ before it is published. In the Tasks tab, only the PubDoc coordinator can send the designs to External Affairs as a ticket. Approved designs are posted on BSSC&apos;s social media by sending a post request to External Affairs.</Card>
      </div>
      {section({ phase: "before", title: "Before event", sub: "Prepared and approved while planning the event." })}
      {section({ phase: "after", title: "After event", sub: "Reports of accountability after the event." })}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="px-5 pt-4 pb-3 text-sm font-semibold text-slate-900">Templates</div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50"><tr><th className={th}>Document</th><th className={th}>Template</th></tr></thead>
            <tbody>
              {paperworks.templates.map(([doc, tpl]) => (
                <tr key={doc} className="border-t border-slate-200">
                  <td className="px-5 py-2.5 text-slate-900">{doc}</td>
                  <td className="px-5 py-2.5"><FileOpen name={previewName(tpl)} className="text-left font-medium text-bssc-purple hover:underline">{tpl}</FileOpen></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card className="overflow-hidden">
          <div className="px-5 pt-4 pb-3 text-sm font-semibold text-slate-900">KPI evaluation</div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50"><tr><th className={th}>KPI evaluator</th><th className={th}>KPI evaluatee</th></tr></thead>
            <tbody>
              {paperworks.kpi.map(([a, b]) => (
                <tr key={a} className="border-t border-slate-200"><td className="px-5 py-2.5 text-slate-900">{a}</td><td className="px-5 py-2.5 text-slate-600">{b}</td></tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}

// ---------- Timeline ----------
export function Timeline({ ev, canEdit, canReview, tasks, isExcom = false, onOpenTasks }: Props) {
  const { flags, setFlag } = useDemo();
  const today = new Date().toISOString().slice(0, 10);
  const hmark = (t: number) => (t < 0 ? `H - ${Math.abs(t)}` : `H + ${t}`);
  const internal = ev.kind === "internal-training";

  const table = ({ title, sub, rows, scope, base }: { title: string; sub?: string; rows: { t: number; a: string; by: "team" | "excom" | "external" }[]; scope: string; base: string }) => (
    <Card className="overflow-hidden">
      <div className="px-5 pt-4 pb-3">
        <div className="text-sm font-semibold text-slate-900">{title}</div>
        {sub && <p className="mt-0.5 text-[13px] text-slate-500">{sub}</p>}
      </div>
      <table className="w-full table-fixed text-sm">
        <colgroup><col style={{ width: "16%" }} /><col style={{ width: "18%" }} /><col style={{ width: "40%" }} /><col style={{ width: "26%" }} /></colgroup>
        <thead className="bg-slate-50"><tr><th className={th}>Maximum time</th><th className={th}>Date</th><th className={th}>Action</th><th className={th}>Status</th></tr></thead>
        <tbody>
          {rows.map((r) => {
            const key = `${ev.id}:tl:${scope}:${r.t}`;
            const date = shiftWorkdays(base, r.t);
            const done = flags[key] === "done";
            const late = !done && r.by !== "external" && date < today;
            const locked = r.by === "excom" ? !canReview : !canEdit;
            return (
              <tr key={r.t} className="border-t border-slate-200">
                <td className="px-5 py-2.5 font-semibold text-slate-900">{hmark(r.t)}</td>
                <td className="px-5 py-2.5 text-slate-600">{fmtDate(date)}</td>
                <td className="px-5 py-2.5 text-slate-900">{r.a}</td>
                <td className="px-5 py-2.5">
                  {r.by === "external" ? <Badge>Via email</Badge> : (
                    <span className="flex items-center gap-2">
                      <Check on={done} disabled={locked} onClick={() => setFlag(key, done ? "" : "done")} label={`Mark ${r.a}`} />
                      <span className={cn("text-xs", done ? "text-[#587012]" : "text-slate-500")}>{done ? "Done" : "Waiting"}</span>
                      {late && <Badge tone="red">Overdue</Badge>}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );

  const report = internal ? "lak" : "lpj";
  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-1 p-4 text-sm text-slate-600">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="violet">{EVENT_KIND[ev.kind]}</Badge>
          <span>H is the event day, <b className="font-semibold text-slate-900">{fmtDate(ev.start)}</b>.</span>
        </div>
        <p>Sundays and national holidays are skipped when counting H- and H+. Approvals from SSO, SOA and TFI are handled by email outside this system, so they are only shown as deadlines.</p>
      </Card>

      {tasks && <LiveTimeline tasks={tasks} start={ev.dates?.[0] ?? ev.start} end={ev.dates?.[ev.dates.length - 1] ?? ev.end} isExcom={isExcom} onOpenTasks={onOpenTasks} />}

      {internal ? (
        table({ title: "ToR and its attachments", sub: "Internal training does not need a proposal. The ToR is mandatory and needs to be approved by SSO BSQ.", rows: timeline.proposal["internal-training"], scope: "proposal", base: ev.start })
      ) : (
        table({ title: "Proposal and its attachments", sub: ev.kind === "social" ? "Before writing the proposal, consult with TFI to align the idea and confirm the community service hours." : "Publications, purchases and partnerships may only proceed after the proposal is approved by SSO Kemanggisan.", rows: timeline.proposal[ev.kind], scope: "proposal", base: ev.start })
      )}
      {table({ title: internal ? "Laporan Akhir Kegiatan (LAK)" : "Laporan Penanggung Jawaban (LPJ)", sub: internal ? undefined : "After Movie or Event Recap must be sent to SSO BSQ at most H+7.", rows: timeline.report[report], scope: "report", base: ev.end })}
      {table({ title: "Publication", rows: timeline.publication, scope: "publication", base: ev.start })}
      {table({ title: "BINUS Square venue rental", rows: timeline.venue, scope: "venue", base: ev.start })}
      <Card className="flex items-center justify-between px-5 py-4">
        <span className="text-sm font-semibold text-slate-900">MoA</span>
        <FileOpen name="Timeline MoA.docx" className="text-sm font-medium text-bssc-purple hover:underline">Timeline MoA.docx</FileOpen>
      </Card>
    </div>
  );
}

// ---------- Committee structure ----------
export function Committee({ ev }: { ev: DemoEvent }) {
  const { teamMembers } = useDemo();
  const L = ev.leadership;
  const people: [string, string, string | null, string?][] = [
    ["Project Manager", L.pm, null, "Event & SPK"],
    ["Secretary", L.secretary, null, "Partnership & KR"],
    ["Treasurer", L.treasurer, null, "Pubdoc & AnD"],
  ];
  return (
    <div className="flex flex-col gap-4">
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-slate-900">Executive management (EXCOM Event)</h3>
        <p className="mt-1 text-[13px] text-slate-500">Decision makers who direct and supervise the overall event. Each one oversees a division as its PIC.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {people.map(([role, name, hint, pic]) => (
            <div key={role} className="rounded-lg border border-slate-200 p-3">
              <div className="text-[11px] font-semibold uppercase text-slate-400">{role}</div>
              <div className="mt-1 text-sm font-semibold text-slate-900">{name}</div>
              <div className="mt-0.5 text-xs text-slate-500">{pic ? `PIC of ${pic}` : hint}</div>
            </div>
          ))}
        </div>
      </Card>
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-slate-900">Middle management and staff</h3>
        <p className="mt-1 text-[13px] text-slate-500">Coordinators align their division with the event objective. Staff support the tasks under the guidance of the Coordinator. EXCOM Event and the Coordinators are together called EXCOOR Event.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {ev.teams.map((t) => {
            const list = teamMembers[`${ev.id}:${t}`] ?? [];
            const coords = list.filter((m) => m.role === "Coordinator");
            return (
              <Fragment key={t}>
                <div className="rounded-lg border border-slate-200 p-3">
                  <div className="text-sm font-semibold text-slate-900">{TEAM_NAME[t]}</div>
                  <div className="mt-1 text-xs text-slate-500">PIC: {PIC_LABEL[TEAM_PIC[t]]}</div>
                  <div className="mt-2 text-[13px] text-slate-700">Coordinator: {coords.length ? coords.map((c) => c.name).join(", ") : "Not assigned"}</div>
                  <div className="text-[13px] text-slate-700">Staff: {list.length - coords.length}</div>
                </div>
              </Fragment>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
