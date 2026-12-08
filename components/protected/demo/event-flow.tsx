"use client";

import { Fragment } from "react";
import { useDemo } from "@/context/demo.context";
import { DemoEvent, EVENT_KIND, PIC_LABEL, TEAM_NAME, TEAM_PIC, fmtDate, paperworks, shiftWorkdays, timeline } from "@/lib/demo";
import { Badge, Card, LinkBtn } from "./ui";
import { FileOpen } from "./file-preview";
import { cn } from "@/lib/utils";

type Props = { ev: DemoEvent; canEdit: boolean; canReview: boolean };
const OWNER_TEAM: Record<string, string> = { Secretary: "partnership-kr", "Project Manager": "event-spk", Treasurer: "pubdoc-and" };
const STATUS = [["todo", "Not started"], ["progress", "In progress"], ["submitted", "Sent to EXCOM"], ["approved", "Approved by EXCOM"]] as const;
const TONE: Record<string, string> = { todo: "bg-slate-100 text-slate-600", progress: "bg-[#FDF1D8] text-[#9A6410]", submitted: "bg-[#EDE7F6] text-[#593883]", approved: "bg-[#EEF5D3] text-[#587012]" };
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

// ---------- Paperworks ----------
export function Paperworks({ ev, canEdit, canReview }: Props) {
  const { flags, setFlag } = useDemo();
  const docs = paperworks.docs.filter((d) => d.kinds.includes(ev.kind));
  const Section = ({ phase, title, sub }: { phase: "before" | "after"; title: string; sub: string }) => (
    <div className="flex flex-col gap-3">
      <div><h2 className="text-base font-semibold text-slate-900">{title}</h2><p className="text-[13px] text-slate-500">{sub}</p></div>
      {docs.filter((d) => d.phase === phase).map((d) => {
        const key = `${ev.id}:paper:${d.id}`;
        const status = flags[key] ?? "todo";
        const done = d.attachments.filter((a) => flags[`${key}/${a.id}`] === "done").length;
        return (
          <Card key={d.id} className="overflow-hidden">
            <div className="flex items-start gap-4 px-5 py-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">{d.name}</span>
                  <Badge tone={d.mandatory ? "red" : "slate"}>{d.mandatory ? "Mandatory" : "Optional"}</Badge>
                  <span className="text-xs text-slate-500">Held by {d.owner}</span>
                </div>
                <p className="text-[13px] text-slate-500">{d.about}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {canEdit ? (
                  <select value={status} onChange={(e) => setFlag(key, e.target.value)} aria-label={`Status of ${d.name}`} className={cn("rounded-full border-0 px-2.5 py-1 text-xs font-medium", TONE[status])}>
                    {STATUS.map(([k, l]) => <option key={k} value={k} disabled={k === "approved" && !canReview}>{l}</option>)}
                  </select>
                ) : <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", TONE[status])}>{STATUS.find(([k]) => k === status)?.[1]}</span>}
                {canEdit && <LinkBtn href={`/ticket/new?event=${ev.id}&team=${OWNER_TEAM[d.owner]}&type=${encodeURIComponent(d.ticket)}`} className="!px-3 !py-1.5 text-[13px]">Send to EXCOM</LinkBtn>}
              </div>
            </div>
            {d.attachments.length > 0 && (
              <div className="flex flex-col gap-2.5 border-t border-slate-200 bg-slate-50/60 px-5 py-3.5">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-400"><span>Attachments</span><span>{done}/{d.attachments.length} ready</span></div>
                {d.attachments.map((a) => {
                  const k = `${key}/${a.id}`;
                  return (
                    <div key={a.id} className="flex items-center gap-2.5 text-sm text-slate-900">
                      <Check on={flags[k] === "done"} disabled={!canEdit} onClick={() => setFlag(k, flags[k] === "done" ? "" : "done")} label={`Mark ${a.name}`} />
                      <span className={cn(flags[k] === "done" && "text-slate-400 line-through")}>{a.name}</span>
                      {("optional" in a && a.optional) && <span className="text-xs text-slate-400">{a.optional}</span>}
                      {("note" in a && a.note) && <span className="text-xs text-slate-400">{a.note}</span>}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex items-center justify-between gap-4 p-4 text-sm text-slate-600">
        <span>Paperworks for a <b className="font-semibold text-slate-900">{EVENT_KIND[ev.kind]}</b>. Some are mandatory, others are optional depending on the nature and scale of the event.</span>
      </Card>
      <p className="-mt-3 text-[13px] font-medium text-red-600">Remember to keep all proof of transactions throughout the event, as they are attached in the paperworks.</p>
      <Section phase="before" title="Before event" sub="Documents that must be prepared and approved while planning the event." />
      <Section phase="after" title="After event" sub="Documents that must be filled in as a report of accountability." />

      <div className="grid grid-cols-2 items-start gap-4">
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
export function Timeline({ ev, canEdit, canReview }: Props) {
  const { flags, setFlag } = useDemo();
  const today = new Date().toISOString().slice(0, 10);
  const hmark = (t: number) => (t < 0 ? `H - ${Math.abs(t)}` : `H + ${t}`);
  const internal = ev.kind === "internal-training";

  const Table = ({ title, sub, rows, scope, base }: { title: string; sub?: string; rows: { t: number; a: string; by: "team" | "excom" | "external" }[]; scope: string; base: string }) => (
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

      {internal ? (
        <Table title="ToR and its attachments" sub="Internal training does not need a proposal. The ToR is mandatory and needs to be approved by SSO BSQ." rows={timeline.proposal["internal-training"]} scope="proposal" base={ev.start} />
      ) : (
        <Table title="Proposal and its attachments" sub={ev.kind === "social" ? "Before writing the proposal, consult with TFI to align the idea and confirm the community service hours." : "Publications, purchases and partnerships may only proceed after the proposal is approved by SSO Kemanggisan."} rows={timeline.proposal[ev.kind]} scope="proposal" base={ev.start} />
      )}
      <Table title={internal ? "Laporan Akhir Kegiatan (LAK)" : "Laporan Penanggung Jawaban (LPJ)"} sub={internal ? undefined : "After Movie or Event Recap must be sent to SSO BSQ at most H+7."} rows={timeline.report[report]} scope="report" base={ev.end} />
      <Table title="Publication" rows={timeline.publication} scope="publication" base={ev.start} />
      <Table title="BINUS Square venue rental" rows={timeline.venue} scope="venue" base={ev.start} />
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
        <div className="mt-4 grid grid-cols-3 gap-3">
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
        <div className="mt-4 grid grid-cols-3 gap-3">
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
