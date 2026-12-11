"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp, Lock, Trash2 } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { apiErrorMessage, apiErrorStatus } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { AccessRole, PermissionInfo, RoleScope } from "@/model/access";
import { OrgDivision } from "@/model/member";
import { createRole, deleteRole, getPermissions, getRoles, reorderRoles, updateRole } from "@/service/access.service";
import { listDivisions } from "@/service/member.service";
import { Btn, Card, Field, Page, PageHeader, inputCls } from "@/components/protected/demo/ui";

const DOMAIN_TITLE: Record<string, string> = { user: "Members", role: "Roles", event: "Events and tickets", audit: "Audit", access: "Feature access", division: "Division access", subdivision: "Sub-division access" };
const SCOPE_LABEL: Record<RoleScope, string> = { organization: "Whole organization", division: "One division", subdivision: "One sub-division" };
const people = (n: number) => `${n} ${n === 1 ? "member" : "members"}`;
const sameKeys = (a: string[], b: string[]) => a.length === b.length && a.every((k) => b.includes(k));

type Pin = { scope: RoleScope; divisionId: number | null; subdivisionId: number | null };

// Choose where a role applies: nowhere in particular, a division, or a sub-division. A pin fixes it to one place.
function ScopeFields({ value, onChange, divisions, disabled }: { value: Pin; onChange: (p: Pin) => void; divisions: OrgDivision[]; disabled?: boolean }) {
  const subs = divisions.flatMap((d) => d.subdivisions.map((s) => ({ ...s, label: `${d.name} / ${s.name}` })));
  return (
    <>
      <Field label="Applies to">
        <select className={inputCls} disabled={disabled} value={value.scope}
          onChange={(e) => onChange({ scope: e.target.value as RoleScope, divisionId: null, subdivisionId: null })}>
          {(Object.keys(SCOPE_LABEL) as RoleScope[]).map((s) => <option key={s} value={s}>{SCOPE_LABEL[s]}</option>)}
        </select>
      </Field>
      {value.scope === "division" && (
        <Field label="Fixed to division (optional)">
          <select className={inputCls} disabled={disabled} value={value.divisionId ?? ""} onChange={(e) => onChange({ ...value, divisionId: e.target.value ? Number(e.target.value) : null })}>
            <option value="">Any division, chosen per member</option>
            {divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </Field>
      )}
      {value.scope === "subdivision" && (
        <Field label="Fixed to sub-division (optional)">
          <select className={inputCls} disabled={disabled} value={value.subdivisionId ?? ""} onChange={(e) => onChange({ ...value, subdivisionId: e.target.value ? Number(e.target.value) : null })}>
            <option value="">Any sub-division, chosen per member</option>
            {subs.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </Field>
      )}
    </>
  );
}

const pinOf = (r: AccessRole): Pin => ({ scope: r.scope ?? "organization", divisionId: r.divisionId ?? null, subdivisionId: r.subdivisionId ?? null });

function RoleEditor({ role, perms, divisions, canManage, isSuper, myKeys, canUp, canDown, onMove, onSaved, onDeleted, onConflict }: {
  role: AccessRole; perms: PermissionInfo[]; divisions: OrgDivision[]; canManage: boolean; isSuper: boolean; myKeys: string[];
  canUp: boolean; canDown: boolean; onMove: (dir: -1 | 1) => Promise<string>;
  onSaved: (r: AccessRole) => void; onDeleted: (id: number) => void; onConflict: () => void;
}) {
  const locked = role.isSystem || !canManage;
  const superRole = role.isSystem && !role.isDefault; // EXCOM holds every permission
  const baseline = useMemo(() => (superRole ? perms.map((p) => p.key) : role.permissions), [superRole, perms, role.permissions]);
  const [name, setName] = useState(role.name);
  const [keys, setKeys] = useState<string[]>(baseline);
  const [pin, setPin] = useState<Pin>(pinOf(role));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);

  const members = role.memberCount ?? 0;
  const placementLocked = locked || members > 0;
  const original = pinOf(role);
  const pinChanged = pin.scope !== original.scope || pin.divisionId !== original.divisionId || pin.subdivisionId !== original.subdivisionId;
  const permsChanged = !sameKeys(keys, baseline);
  const dirty = name.trim() !== role.name || permsChanged || pinChanged;

  const groups = useMemo(() => {
    const by = new Map<string, PermissionInfo[]>();
    perms.forEach((p) => by.set(p.domain, [...(by.get(p.domain) ?? []), p]));
    return [...by.entries()];
  }, [perms]);

  // You can only hand out permissions you hold yourself (EXCOM can hand out all of them).
  const mayToggle = (k: string) => !locked && (isSuper || myKeys.includes(k) || baseline.includes(k));
  const toggle = (k: string) => { setKeys((d) => (d.includes(k) ? d.filter((x) => x !== k) : [...d, k])); };

  async function save() {
    setError(""); setBusy(true);
    try {
      const next = await updateRole(role.roleId, {
        name: name.trim(), version: role.version,
        ...(permsChanged ? { permissions: keys } : {}),
        ...(pinChanged ? pin : {}),
      });
            onSaved({ ...next, memberCount: next.memberCount ?? role.memberCount });
    } catch (err) {
      setError(apiErrorMessage(err, "Could not save the role."));
      if (apiErrorStatus(err) === 409) onConflict();
    } finally { setBusy(false); }
  }

  async function move(dir: -1 | 1) {
    setError(""); setBusy(true);
    setError(await onMove(dir));
    setBusy(false);
  }

  async function remove() {
    setError(""); setBusy(true);
    try { await deleteRole(role.roleId); onDeleted(role.roleId); }
    catch (err) { setError(apiErrorMessage(err, "Could not delete the role.")); setConfirm(false); }
    finally { setBusy(false); }
  }

  const sub = role.isDefault ? "Built in. Applies to every member as a base, it cannot be edited or deleted."
    : role.isSystem ? "Built in. Holds every permission, it cannot be edited or deleted."
    : canManage ? "Rename the role, tick the permissions it gets, or delete it." : "You can view this role but not change it.";

  return (
    <div className="min-w-0 flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 pt-[18px] pb-3.5">
        <div className="flex min-w-0 flex-col gap-0.5">
          {locked ? <div className="text-lg leading-[22px] font-bold text-slate-900">{role.name}</div>
            : <input aria-label="Role name" value={name} maxLength={64} onChange={(e) => setName(e.target.value)}
                className="-ml-2 w-full max-w-[260px] rounded-md border border-transparent px-2 py-0.5 text-lg leading-[22px] font-bold text-slate-900 outline-none hover:border-slate-200 focus:border-bssc-purple" />}
          <div className="text-[13px] text-slate-500">{sub}</div>
          {!role.isDefault && <div className="text-[13px] text-slate-500">Position <b className="text-slate-900">{role.position}</b>. A higher number ranks higher and can manage the roles below it.</div>}
        </div>
        {!locked && (
          <div className="flex shrink-0 items-center gap-2">
            <Btn disabled={busy || !canUp} onClick={() => move(-1)} aria-label="Move role up" title="Swap position with the role above"><ChevronUp className="size-4" /></Btn>
            <Btn disabled={busy || !canDown} onClick={() => move(1)} aria-label="Move role down" title="Swap position with the role below"><ChevronDown className="size-4" /></Btn>
            <Btn variant="danger" disabled={busy || members > 0} title={members > 0 ? "Move its members to another role first" : undefined} onClick={() => setConfirm(true)}><Trash2 className="size-4" />Delete role</Btn>
            <Btn variant="primary" disabled={busy || !dirty || !name.trim()} onClick={save}>{busy ? "Saving..." : "Save changes"}</Btn>
          </div>
        )}
      </div>
      {error && <p className="mx-5 mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
      {!locked && <p className="mx-5 mb-3 text-xs text-slate-500">Permission changes reach members when their session refreshes.</p>}

      {!role.isDefault && (
        <div className="grid gap-4 border-t border-slate-200 px-5 py-4 sm:grid-cols-2">
          {role.isSystem || locked
            ? <p className="text-sm text-slate-600">Applies to: <b className="text-slate-900">{SCOPE_LABEL[original.scope]}</b> · {people(members)}</p>
            : <ScopeFields value={pin} onChange={setPin} divisions={divisions} disabled={placementLocked} />}
          {!locked && members > 0 && <p className="self-end text-xs text-slate-500">Where a role applies cannot change while {people(members)} use it.</p>}
        </div>
      )}

      {groups.map(([domain, items]) => (
        <div key={domain} className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4">
          <div className="text-[11px] leading-[13px] font-semibold text-slate-400 uppercase">{DOMAIN_TITLE[domain] ?? domain}</div>
          {items.map((i) => {
            const on = keys.includes(i.key);
            return (
              <div key={i.key} className="flex items-center gap-3">
                <button type="button" role="checkbox" aria-checked={on} aria-label={i.key} disabled={!mayToggle(i.key)} onClick={() => toggle(i.key)}
                  className={cn("flex size-5 shrink-0 items-center justify-center rounded-[5px] border disabled:cursor-not-allowed", on ? "border-bssc-purple bg-bssc-purple text-white" : "border-slate-300 bg-white", !mayToggle(i.key) && !on && "opacity-50")}>
                  {on && <Check className="size-3.5" strokeWidth={3} />}
                </button>
                <span className="text-sm leading-[17px] font-semibold text-slate-900">{i.key}</span>
                <span className="text-[13px] text-slate-500">{i.description}</span>
              </div>
            );
          })}
        </div>
      ))}

      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6" onClick={() => setConfirm(false)} role="dialog" aria-modal="true" aria-label="Delete role">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900">Delete role &ldquo;{role.name}&rdquo;?</h3>
            <p className="mt-2 text-sm text-slate-600">This cannot be undone. No member has this role right now.</p>
            <div className="mt-6 flex justify-end gap-2">
              <Btn onClick={() => setConfirm(false)}>Cancel</Btn>
              <button onClick={remove} disabled={busy} className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">{busy ? "Deleting..." : "Delete role"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function RolesPage() {
  const { profile, has } = useDemo();
  const [roles, setRoles] = useState<AccessRole[]>([]);
  const [perms, setPerms] = useState<PermissionInfo[]>([]);
  const [divisions, setDivisions] = useState<OrgDivision[]>([]);
  const [selId, setSelId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", position: 0, pin: { scope: "organization", divisionId: null, subdivisionId: null } as Pin });
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const canView = has("role.view");
  const canManage = has("role.manage");

  const load = useCallback(async () => {
    const [r, p, d] = await Promise.allSettled([getRoles(), getPermissions(), listDivisions()]);
    if (r.status === "fulfilled") { setRoles(r.value); setSelId((cur) => (cur != null && r.value.some((x) => x.roleId === cur) ? cur : r.value.find((x) => x.isSystem && !x.isDefault)?.roleId ?? r.value[0]?.roleId ?? null)); setLoadError(""); }
    else setLoadError(apiErrorMessage(r.reason, "Could not load roles."));
    if (p.status === "fulfilled") setPerms(p.value);
    if (d.status === "fulfilled") setDivisions(d.value);
    setLoading(false);
  }, []);

  useEffect(() => { if (canView) load(); else setLoading(false); }, [canView, load]);

  // After a change, read the roles again so the screen always matches what the server stored.
  const refreshRoles = useCallback(async () => { try { setRoles(await getRoles()); } catch { /* keep what we have */ } }, []);

  const sorted = useMemo(() => [...roles].sort((a, b) => b.position - a.position), [roles]);
  const myRole = roles.find((r) => r.roleId === profile?.roleId);
  const isSuper = !!myRole?.isSystem && !myRole.isDefault;
  const myPosition = myRole?.position ?? 0;
  const selected = roles.find((r) => r.roleId === selId);

  // Roles you may reorder: not built in, and below your own position (EXCOM can move any of them).
  const movable = useMemo(() => sorted.filter((r) => !r.isSystem && (isSuper || r.position < myPosition)), [sorted, isSuper, myPosition]);
  const at = movable.findIndex((r) => r.roleId === selId);

  // Swap positions with the neighbour in the list. The API takes both moves in one transaction.
  async function move(dir: -1 | 1): Promise<string> {
    const a = movable[at], b = movable[at + (dir === -1 ? -1 : 1)];
    if (!a || !b) return "";
    try {
      setRoles(await reorderRoles([{ roleId: a.roleId, position: b.position }, { roleId: b.roleId, position: a.position }]));
      setNotice(`Moved "${a.name}".`);
      return "";
    } catch (err) { return apiErrorMessage(err, "Could not change the position."); }
  }

  // Highest free position under the signed-in role: every role needs its own number.
  const suggestPosition = () => {
    const taken = new Set(roles.map((r) => r.position));
    for (let n = myPosition - 1; n > 0; n--) if (!taken.has(n)) return n;
    return 1;
  };

  async function create() {
    setFormError("");
    if (!form.name.trim()) return setFormError("Enter a role name.");
    if (!Number.isInteger(form.position) || form.position < 1 || form.position >= myPosition) return setFormError(`Position must be a whole number from 1 to ${myPosition - 1}.`);
    setBusy(true);
    try {
      const r = await createRole({ name: form.name.trim(), position: form.position, permissions: [], scope: form.pin.scope, divisionId: form.pin.divisionId, subdivisionId: form.pin.subdivisionId });
      setRoles((p) => [...p, { ...r, memberCount: 0 }]);
      setSelId(r.roleId); setCreating(false); setNotice(`Role "${r.name}" created. Tick its permissions and save.`);
    } catch (err) { setFormError(apiErrorMessage(err, "Could not create the role.")); }
    finally { setBusy(false); }
  }

  if (!profile) return <Page><p className="text-sm text-slate-500">Sign in with an account to manage roles.</p></Page>;
  if (!canView) return <Page><p className="text-sm text-slate-500">You do not have access to roles.</p></Page>;

  return (
    <Page>
      <PageHeader title="Roles and permissions" description="Create roles and tick the permissions each role gets"
        action={canManage ? <Btn variant="primary" plus onClick={() => { setFormError(""); setForm({ name: "", position: suggestPosition(), pin: { scope: "organization", divisionId: null, subdivisionId: null } }); setCreating(true); }}>Create role</Btn> : undefined} />
      {notice && <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800" role="status">{notice}</p>}
      {loadError && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700" role="alert">{loadError}</p>}
      {loading ? <p className="text-sm text-slate-500">Loading roles...</p> : (
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="w-full shrink-0 lg:w-[300px] overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="px-5 pt-[18px] pb-3"><h2 className="text-base font-semibold text-slate-900">Roles</h2></div>
            {sorted.map((r) => (
              <button key={r.roleId} onClick={() => { setSelId(r.roleId); setNotice(""); }} className={cn("flex w-full items-center gap-2.5 border-t border-slate-200 px-5 py-3.5 text-left", selId === r.roleId && "bg-[#F3EEF9]")}>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className={cn("truncate text-sm leading-[17px] font-semibold", selId === r.roleId ? "text-bssc-purple" : "text-slate-900")}>{r.name}</span>
                  <span className="text-xs text-slate-500">{r.isDefault ? "Applies to everyone" : `${people(r.memberCount ?? 0)} · position ${r.position}`}</span>
                </span>
                {r.isSystem && <span className="flex items-center gap-1 text-xs text-slate-400"><Lock className="size-[13px]" />Built in</span>}
              </button>
            ))}
          </div>
          {selected && <RoleEditor key={`${selected.roleId}:${selected.version}`} role={selected} perms={perms} divisions={divisions} canManage={canManage} isSuper={isSuper}
            myKeys={profile.permissions}
            canUp={canManage && at > 0} canDown={canManage && at >= 0 && at < movable.length - 1} onMove={move}
            onSaved={(r) => { setRoles((p) => p.map((x) => (x.roleId === r.roleId ? r : x))); setNotice(`Role "${r.name}" saved (${(r.permissions ?? []).length} permissions).`); void refreshRoles(); }}
            onDeleted={(id) => { setRoles((p) => p.filter((x) => x.roleId !== id)); setSelId(null); setNotice("Role deleted."); load(); }}
            onConflict={load} />}
        </div>
      )}

      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 sm:p-4" role="dialog" aria-modal="true" aria-label="Create role">
          <Card className="w-[440px] max-w-full p-5">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Create role</h2>
            <div className="flex flex-col gap-4">
              <Field label="Name"><input className={inputCls} maxLength={64} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Coordinator" /></Field>
              <Field label={`Position (1 to ${Math.max(1, myPosition - 1)}, higher ranks higher, must be unused)`}>
                <input type="number" className={inputCls} value={form.position} onChange={(e) => setForm({ ...form, position: Number(e.target.value) })} />
              </Field>
              <ScopeFields value={form.pin} onChange={(pin) => setForm({ ...form, pin })} divisions={divisions} />
            </div>
            <p className="mt-3 text-xs text-slate-500">The role starts with no permissions. Tick them after creating it.</p>
            {formError && <p className="mt-3 text-sm text-red-600" role="alert">{formError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <Btn onClick={() => setCreating(false)}>Cancel</Btn>
              <Btn variant="primary" disabled={busy} onClick={create}>{busy ? "Creating..." : "Create role"}</Btn>
            </div>
          </Card>
        </div>
      )}
    </Page>
  );
}
