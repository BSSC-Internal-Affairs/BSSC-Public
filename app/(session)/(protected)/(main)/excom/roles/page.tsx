"use client";

import { useState } from "react";
import { Check, Lock, Trash2 } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { permissionGroups } from "@/lib/demo";
import { Btn, Page, PageHeader } from "@/components/protected/demo/ui";
import { cn } from "@/lib/utils";

const SUB: Record<string, string> = {
  "lead-internal-affairs": "Internal Affairs division dashboard",
  "lead-hrd": "HRD sub-division dashboard",
  "lead-itdm": "ITDM sub-division dashboard",
  "lead-external-affairs": "External Affairs division dashboard",
  "lead-creative": "Creative sub-division dashboard",
  "lead-partnership": "Partnership sub-division dashboard",
  "lead-self-development": "Self Development division dashboard",
  "lead-social": "Social sub-division dashboard",
  "lead-sport": "Sport sub-division dashboard",
  "lead-art": "Art sub-division dashboard",
};
const users = (n: number) => `${n} ${n === 1 ? "user" : "users"}`;

export default function RolesPage() {
  const { roles, setRoles, setUsers, can } = useDemo();
  const [confirm, setConfirm] = useState(false);
  const [moveTo, setMoveTo] = useState("");
  const [sel, setSel] = useState("excom");
  const [saved, setSaved] = useState(false);
  const role = roles.find((r) => r.id === sel)!;
  const [draft, setDraft] = useState<string[]>(role.permissions);
  if (!can("role.manage")) return <Page><p className="text-sm text-slate-500">You do not have access to roles.</p></Page>;

  const pick = (id: string) => { setSel(id); setDraft(roles.find((r) => r.id === id)!.permissions); setSaved(false); };
  const all = role.permissions.includes("*");
  const locked = !!role.builtIn || role.fixed;
  const on = (k: string) => all || draft.includes(k);
  const toggle = (k: string) => { setDraft((d) => (d.includes(k) ? d.filter((x) => x !== k) : [...d, k])); setSaved(false); };
  const targets = roles.filter((r) => r.id !== sel && !r.fixed && !r.builtIn);
  const doDelete = () => {
    if (locked) return;
    const n = role.members;
    setUsers((p) => p.map((u) => (u.role === sel ? { ...u, role: moveTo } : u)));
    setRoles((p) => p.filter((r) => r.id !== sel).map((r) => (r.id === moveTo ? { ...r, members: r.members + n } : r)));
    setConfirm(false); setSel("excom"); setDraft(roles.find((r) => r.id === "excom")!.permissions); setSaved(false);
  };
  const custom = roles.filter((r) => !r.fixed);
  const fixed = roles.filter((r) => r.fixed);
  const sub = role.builtIn ? "Built in. Fixed permission list, it cannot be edited or deleted." : role.fixed ? `Exists with its division. Opens the ${SUB[role.id]} only.` : "Rename the role, tick the permissions it gets, or delete it.";

  const Row = ({ r }: { r: typeof roles[number] }) => (
    <button onClick={() => pick(r.id)} className={cn("flex w-full items-center gap-2.5 border-t border-slate-200 px-5 py-3.5 text-left", sel === r.id && "bg-[#F3EEF9]")}>
      <span className="flex flex-1 flex-col gap-0.5">
        <span className={cn("text-sm leading-[17px] font-semibold", sel === r.id ? "text-bssc-purple" : "text-slate-900")}>{r.name}</span>
        <span className="text-xs text-slate-500">{users(r.members)}</span>
      </span>
      {r.builtIn && <span className="flex items-center gap-1 text-xs text-slate-400"><Lock className="size-[13px]" />Built in</span>}
    </button>
  );

  return (
    <Page>
      <PageHeader title="Roles and permissions" description="Create roles and tick the permissions each role gets"
        action={<Btn variant="primary" plus onClick={() => { const id = `custom-${Date.now()}`; setRoles((p) => { const i = p.findIndex((r) => r.fixed); return [...p.slice(0, i), { id, name: "New role", fixed: false, members: 0, permissions: [] }, ...p.slice(i)]; }); setSel(id); setDraft([]); setSaved(false); }}>Create role</Btn>} />
      <div className="flex items-start gap-6">
        <div className="w-[300px] shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="px-5 pt-[18px] pb-3"><h2 className="text-base font-semibold text-slate-900">Roles</h2></div>
          {custom.map((r) => <Row key={r.id} r={r} />)}
          <div className="border-t border-slate-200 bg-slate-100 px-5 pt-2.5 pb-2 text-[11px] leading-[13px] font-semibold text-slate-500 uppercase">Division roles (fixed)</div>
          {fixed.map((r) => <Row key={r.id} r={r} />)}
        </div>
        <div className="min-w-0 flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between px-5 pt-[18px] pb-3.5">
            <div className="flex flex-col gap-0.5">
              {locked ? <div className="text-lg leading-[22px] font-bold text-slate-900">{role.name}</div>
                : <input aria-label="Role name" value={role.name} onChange={(e) => { setRoles((p) => p.map((r) => (r.id === sel ? { ...r, name: e.target.value } : r))); setSaved(false); }}
                    className="-ml-2 w-[260px] rounded-md border border-transparent px-2 py-0.5 text-lg leading-[22px] font-bold text-slate-900 outline-none hover:border-slate-200 focus:border-bssc-purple" />}
              <div className="text-[13px] text-slate-500">{sub}</div>
            </div>
            <div className="flex items-center gap-2">
            {!locked && <Btn variant="danger" onClick={() => { setMoveTo(roles.find((r) => r.id !== sel && !r.fixed && !r.builtIn)?.id ?? ""); setConfirm(true); }}><Trash2 className="size-4" />Delete role</Btn>}
            <Btn variant="primary" onClick={() => { if (!locked) setRoles((p) => p.map((r) => (r.id === sel ? { ...r, permissions: draft } : r))); setSaved(true); }}>{saved ? "Saved" : "Save changes"}</Btn>
            </div>
          </div>
          {permissionGroups.map((g) => (
            <div key={g.title} className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4">
              <div className="text-[11px] leading-[13px] font-semibold text-slate-400 uppercase">{g.title === "Division access" ? "Division access" : g.title}</div>
              {g.items.map((i) => (
                <label key={i.key} className="flex items-center gap-3">
                  <button type="button" disabled={locked} onClick={() => toggle(i.key)}
                    className={cn("flex size-5 shrink-0 items-center justify-center rounded-[5px] border", on(i.key) ? "border-bssc-purple bg-bssc-purple text-white" : "border-slate-300 bg-white")}>
                    {on(i.key) && <Check className="size-3.5" strokeWidth={3} />}
                  </button>
                  <span className="text-sm leading-[17px] font-semibold text-slate-900">{i.key}</span>
                  <span className="text-[13px] text-slate-500">{i.label}</span>
                </label>
              ))}
            </div>
          ))}
        </div>
      </div>
      {confirm && !locked && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-6" onClick={() => setConfirm(false)} role="dialog" aria-modal="true" aria-label="Delete role">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900">Delete role &ldquo;{role.name}&rdquo;?</h3>
            <p className="mt-2 text-sm text-slate-600">This cannot be undone. The permissions of this role are removed.</p>
            {role.members > 0 && (
              <div className="mt-4">
                <p className="mb-1.5 text-sm text-slate-600"><b className="font-semibold text-slate-900">{users(role.members)}</b> have this role. Move them to:</p>
                <select value={moveTo} onChange={(e) => setMoveTo(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900">
                  {targets.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <Btn onClick={() => setConfirm(false)}>Cancel</Btn>
              <button onClick={doDelete} disabled={role.members > 0 && !moveTo} className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">Delete role</button>
            </div>
          </div>
        </div>
      )}
    </Page>
  );
}
