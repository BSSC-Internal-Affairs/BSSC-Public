"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Info, Pencil, Upload } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { org } from "@/lib/demo";
import { Btn, Card, FileRow, Page, PageHeader } from "@/components/protected/demo/ui";
import { cn } from "@/lib/utils";

function ScopeRow({ label, active, onClick, indent, icon }: { label: string; active: boolean; onClick: () => void; indent?: boolean; icon?: React.ReactNode }) {
  return (
    <button onClick={onClick} className={cn("flex w-full items-center gap-2 py-[9px] pr-5 text-left text-sm", indent ? "pl-11" : "pl-5", active ? "bg-[#F3EEF9] font-semibold text-bssc-purple" : "font-medium text-slate-700 hover:bg-slate-50")}>
      {icon}{label}
    </button>
  );
}
const Group = ({ children }: { children: React.ReactNode }) => <div className="px-5 pt-3 pb-1 text-[11px] leading-[13px] font-semibold text-slate-400 uppercase">{children}</div>;

export default function GuidelinesPage() {
  const { scopes, setScopes, can } = useDemo();
  const [sel, setSel] = useState("internal-affairs/itdm");
  const [open, setOpen] = useState<string[]>(["internal-affairs"]);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  if (!can("guideline.manage")) return <Page><p className="text-sm text-slate-500">You do not have access to guidelines.</p></Page>;
  const scope = scopes.find((s) => s.id === sel)!;
  const canTpl = can("template.manage");
  const choose = (id: string) => { setSel(id); setEditing(false); };
  const toggle = (slug: string) => setOpen((o) => (o.includes(slug) ? o.filter((x) => x !== slug) : [...o, slug]));
  const save = () => { setScopes((p) => p.map((s) => (s.id === sel ? { ...s, editLines: text.split("\n").filter(Boolean) } : s))); setEditing(false); };

  return (
    <Page>
      <PageHeader title="Guidelines and templates" description="Pick a scope on the left; each event team, division, and sub-division has its own set" />
      <div className="flex items-center gap-2.5 rounded-lg border border-[#CDBBE3] bg-[#F3EEF9] px-4 py-3 text-[13px] font-medium text-[#593883]">
        <Info className="size-[18px] shrink-0" />
        Event teams are copied into every new event. Division and sub-division sets appear on that division dashboard for members who have its permission.
      </div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <Card className="w-full shrink-0 lg:w-[300px] overflow-hidden pb-3">
          <div className="px-5 pt-[18px] pb-2.5"><h2 className="text-base font-semibold text-slate-900">Scope</h2></div>
          <Group>Event teams</Group>
          {["event-event-spk", "event-pubdoc-and", "event-partnership-kr"].map((id) => <ScopeRow key={id} label={scopes.find((s) => s.id === id)!.name} active={sel === id} onClick={() => choose(id)} />)}
          <Group>Divisions</Group>
          {org.divisions.map((d) => {
            const isOpen = open.includes(d.slug);
            return (
              <div key={d.slug}>
                <ScopeRow label={d.name} active={false} onClick={() => toggle(d.slug)} icon={isOpen ? <ChevronDown className="size-3.5 text-slate-500" /> : <ChevronRight className="size-3.5 text-slate-500" />} />
                {isOpen && (
                  <>
                    <ScopeRow indent label="Division-wide" active={sel === d.slug} onClick={() => choose(d.slug)} />
                    {d.subdivisions.map((s) => <ScopeRow key={s.slug} indent label={s.name} active={sel === `${d.slug}/${s.slug}`} onClick={() => choose(`${d.slug}/${s.slug}`)} />)}
                  </>
                )}
              </div>
            );
          })}
        </Card>

        <Card className="w-full shrink-0 lg:w-[372px] overflow-hidden">
          <div className="flex items-center justify-between px-5 pt-[18px] pb-3.5">
            <div className="flex flex-col gap-1">
              <span className="text-xs leading-[15px] font-medium text-slate-500">{scope.label}</span>
              <h2 className="text-base leading-[19px] font-semibold text-slate-900">{scope.guidelineTitle}</h2>
            </div>
            {!editing && <Btn onClick={() => { setText(scope.editLines.join("\n")); setEditing(true); }}><Pencil className="size-4" />Edit guideline</Btn>}
          </div>
          <div className="flex flex-col gap-3 border-t border-slate-200 px-5 pt-4 pb-6">
            <h3 className="text-[15px] leading-[18px] font-semibold text-slate-900">Working agreements</h3>
            {editing ? (
              <>
                <textarea className="min-h-32 w-full rounded-lg border border-slate-300 px-3.5 py-3 text-sm text-slate-700 outline-none focus:border-bssc-purple" value={text} onChange={(e) => setText(e.target.value)} />
                <div className="flex gap-2"><Btn variant="primary" onClick={save}>Save</Btn><Btn onClick={() => setEditing(false)}>Cancel</Btn></div>
              </>
            ) : scope.editLines.map((l) => (
              <div key={l} className="flex gap-2.5 text-sm leading-[17px]"><span className="text-slate-500">-</span><span className="text-slate-700">{l}</span></div>
            ))}
          </div>
        </Card>

        <Card className="min-w-0 flex-1 overflow-hidden">
          <div className="flex items-center justify-between px-5 pt-[18px] pb-3.5">
            <h2 className="text-base font-semibold text-slate-900">{scope.name} templates</h2>
            {canTpl && <Btn variant="primary"><Upload className="size-4" />Upload</Btn>}
          </div>
          {scope.templates.map((t) => <FileRow key={t.name} name={t.name} updated={t.updated} action={canTpl ? <button className="text-[13px] font-medium text-bssc-purple">Replace</button> : null} />)}
          {!scope.templates.length && <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">No templates yet.</div>}
        </Card>
      </div>
    </Page>
  );
}
