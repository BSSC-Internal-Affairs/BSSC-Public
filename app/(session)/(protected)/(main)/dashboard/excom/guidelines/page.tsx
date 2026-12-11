"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Info, Pencil } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { org } from "@/lib/demo";
import { Btn, Card, Page, PageHeader } from "@/components/protected/demo/ui";
import { GuidelineText, TemplateList } from "@/components/protected/library/library-ui";
import { RichEditor } from "@/components/protected/ticket/rich-editor";
import { useLibrary } from "@/components/protected/library/use-library";
import { saveGuideline } from "@/service/library.service";
import { requestError } from "@/service/request.service";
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
  const { scopes, can } = useDemo();
  const library = useLibrary();
  const [sel, setSel] = useState("internal-affairs/itdm");
  const [open, setOpen] = useState<string[]>(["internal-affairs"]);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  if (!can("guideline.manage")) return <Page><p className="text-sm text-slate-500">You do not have access to guidelines.</p></Page>;
  const scope = scopes.find((s) => s.id === sel)!;
  const content = library.find(sel);
  const choose = (id: string) => { setSel(id); setEditing(false); setError(""); };
  const toggle = (slug: string) => setOpen((o) => (o.includes(slug) ? o.filter((x) => x !== slug) : [...o, slug]));
  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await saveGuideline(sel, text);
      await library.reload();
      setEditing(false);
    } catch (e) {
      setError(requestError(e, "Could not save the guideline."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page>
      <PageHeader title="Guidelines and templates" description="Pick a scope on the left; each event team, division, and sub-division has its own set" />
      <div className="flex items-center gap-2.5 rounded-lg border border-[#CDBBE3] bg-[#F3EEF9] px-4 py-3 text-[13px] font-medium text-[#593883]">
        <Info className="size-[18px] shrink-0" />
        Event teams are shown on every event. Division and sub-division sets appear on that division dashboard for members who have its permission.
      </div>
      {library.error && <p className="text-sm text-red-600" role="alert">{library.error}</p>}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <Card className="w-full shrink-0 lg:w-[300px] overflow-hidden pb-3">
          <div className="px-5 pt-[18px] pb-2.5"><h2 className="text-base font-semibold text-slate-900">Scope</h2></div>
          <Group>Event teams</Group>
          {["event-event-spk", "event-pubdoc-and", "event-partnership-kr"].map((id) => <ScopeRow key={id} label={scopes.find((s) => s.id === id)!.name} active={sel === id} onClick={() => choose(id)} />)}
          <Group>Review teams</Group>
          <ScopeRow label="Team Design Revision" active={sel === "design-revision"} onClick={() => choose("design-revision")} />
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
            {!editing && content?.canManage && <Btn onClick={() => { setText(content.guideline?.body ?? ""); setEditing(true); }}><Pencil className="size-4" />Edit guideline</Btn>}
          </div>
          {editing ? (
            <div className="flex flex-col gap-3 border-t border-slate-200 px-5 pt-4 pb-6">
              <RichEditor label="Guideline" minHeight={240} maxLength={20000} value={text} onChange={setText} />
              {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
              <div className="flex gap-2"><Btn variant="primary" disabled={saving} onClick={save}>{saving ? "Saving..." : "Save"}</Btn><Btn disabled={saving} onClick={() => setEditing(false)}>Cancel</Btn></div>
            </div>
          ) : <GuidelineText scope={content} loading={library.loading} />}
        </Card>

        <Card className="min-w-0 flex-1 overflow-hidden">
          <div className="px-5 pt-[18px] pb-3.5">
            <h2 className="text-base font-semibold text-slate-900">{scope.name} templates</h2>
          </div>
          <TemplateList key={sel} scopeId={sel} scope={content} loading={library.loading} manage reload={library.reload} />
        </Card>
      </div>
    </Page>
  );
}
