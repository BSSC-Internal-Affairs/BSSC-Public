"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { apiErrorMessage } from "@/lib/api-error";
import { validateEmail } from "@/lib/utils";
import { AccessRole } from "@/model/access";
import { Member, OrgDivision } from "@/model/member";
import { getRoles } from "@/service/access.service";
import { changeMemberRole, listDivisions, listMembers, registerMember, setMemberActive } from "@/service/member.service";
import { Avatar, Badge, Btn, Card, Field, Page, PageHeader, Row, Table, inputCls } from "@/components/protected/demo/ui";

const COLS = "minmax(0,1.5fr) minmax(0,1.7fr) minmax(0,1.1fr) minmax(0,1.3fr) 90px 150px";
const PAGE_SIZE = 10;

// What a role needs when someone is placed in it: nothing, a fixed (pinned) place, or a choice.
type Need = "none" | "pinned" | "choose";
function placementFor(role: AccessRole | undefined): { division: Need; subdivision: Need } {
  switch (role?.scope) {
    case "division": return { division: role.divisionId != null ? "pinned" : "choose", subdivision: "none" };
    case "subdivision": return { division: "choose", subdivision: role.subdivisionId != null ? "pinned" : "choose" };
    default: return { division: "none", subdivision: "none" };
  }
}

type Place = { division: string; subdivision: string };

function PlacementFields({ role, divisions, value, onChange }: {
  role: AccessRole | undefined; divisions: OrgDivision[]; value: Place; onChange: (p: Place) => void;
}) {
  if (!role) return null;
  const need = placementFor(role);
  const pinnedDivision = divisions.find((d) => d.id === role.divisionId);
  const pinnedSub = divisions.flatMap((d) => d.subdivisions).find((s) => s.id === role.subdivisionId);

  if (need.subdivision === "pinned" || (need.division === "pinned")) {
    const label = pinnedSub?.name ?? pinnedDivision?.name ?? "a fixed place";
    return <p className="text-xs text-slate-500">This role is fixed to <b>{label}</b>.</p>;
  }
  if (need.division === "none") return <p className="text-xs text-slate-500">This role does not belong to a division.</p>;

  const subs = divisions.find((d) => d.name === value.division)?.subdivisions ?? [];
  return (
    <>
      <Field label="Division">
        <select className={inputCls} value={value.division} onChange={(e) => onChange({ division: e.target.value, subdivision: "" })}>
          <option value="">Choose a division</option>
          {divisions.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
        </select>
      </Field>
      {need.subdivision === "choose" && (
        <Field label="Sub-division">
          <select className={inputCls} value={value.subdivision} disabled={!value.division} onChange={(e) => onChange({ ...value, subdivision: e.target.value })}>
            <option value="">Choose a sub-division</option>
            {subs.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
          </select>
        </Field>
      )}
    </>
  );
}

// Tick any number of extra roles on top of the main one. Permissions of all roles are combined.
function ExtraRoles({ roles, primaryId, value, onChange }: { roles: AccessRole[]; primaryId: number; value: number[]; onChange: (ids: number[]) => void }) {
  const choices = roles.filter((r) => !r.isSystem && r.roleId !== primaryId);
  if (choices.length === 0) return null;
  return (
    <fieldset>
      <legend className="mb-1 block text-xs text-slate-500">Additional roles (optional)</legend>
      <div className="flex flex-col gap-1.5 rounded-lg border border-slate-200 p-2.5">
        {choices.map((r) => (
          <label key={r.roleId} className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" className="size-4 accent-[#593883]" checked={value.includes(r.roleId)}
              onChange={(e) => onChange(e.target.checked ? [...value, r.roleId] : value.filter((x) => x !== r.roleId))} />
            {r.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// What to send for the placement: pinned and unused parts are filled in by the API.
function placementPayload(role: AccessRole | undefined, v: Place): Place {
  const need = placementFor(role);
  return {
    division: need.division === "choose" ? v.division : "",
    subdivision: need.subdivision === "choose" ? v.subdivision : "",
  };
}

function placementError(role: AccessRole | undefined, v: Place): string {
  const need = placementFor(role);
  if (need.division === "choose" && !v.division) return "Choose a division for this role.";
  if (need.subdivision === "choose" && !v.subdivision) return "Choose a sub-division for this role.";
  return "";
}

// Older API builds do not send the extra roles; treat them as none instead of failing.
const norm = (m: Member): Member => ({ ...m, extraRoleIds: m.extraRoleIds ?? [], extraRoles: m.extraRoles ?? [] });

const emptyForm = { fullname: "", email: "", roleId: 0, division: "", subdivision: "", extraRoleIds: [] as number[] };

export default function AccountsPage() {
  const { profile, has } = useDemo();
  const [members, setMembers] = useState<Member[]>([]);
  const [roles, setRoles] = useState<AccessRole[]>([]);
  const [divisions, setDivisions] = useState<OrgDivision[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [rolesError, setRolesError] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [edit, setEdit] = useState<{ member: Member; roleId: number; division: string; subdivision: string; extraRoleIds: number[] } | null>(null);
  const [editError, setEditError] = useState("");

  const canView = has("user.view");
  const canManage = has("user.manage");
  const canAssign = has("role.assign");

  // Three independent requests, fetched in parallel once. Later changes update local state from each response.
  useEffect(() => {
    if (!canView) { setLoading(false); return; }
    let cancelled = false;
    Promise.allSettled([listMembers(), getRoles(), listDivisions()]).then(([m, r, d]) => {
      if (cancelled) return;
      if (m.status === "fulfilled") setMembers(m.value.map(norm)); else setLoadError(apiErrorMessage(m.reason, "Could not load accounts."));
      if (r.status === "fulfilled") setRoles(r.value); else setRolesError("Roles could not be loaded (needs the role.view permission), so creating accounts and changing roles is unavailable.");
      if (d.status === "fulfilled") setDivisions(d.value);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [canView]);

  const rolesById = useMemo(() => new Map(roles.map((r) => [r.roleId, r])), [roles]);
  const myRole = profile?.roleId != null ? rolesById.get(profile.roleId) : undefined;
  // EXCOM is the only system role that is not the default one; it may manage everyone.
  const isSuper = !!myRole?.isSystem && !myRole.isDefault;
  const myPosition = myRole?.position ?? 0;
  const assignable = useMemo(
    () => roles.filter((r) => !r.isDefault && (isSuper || r.position < myPosition)),
    [roles, isSuper, myPosition],
  );
  // A member counts as their highest role, main or extra.
  const positionOf = (m: Member) => Math.max(rolesById.get(m.roleId)?.position ?? Infinity, ...m.extraRoleIds.map((id) => rolesById.get(id)?.position ?? 0));
  const canTouch = (m: Member) => isSuper || positionOf(m) < myPosition;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => [m.fullname, m.email, m.role, m.division, m.subdivision].some((v) => v.toLowerCase().includes(q)));
  }, [members, query]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const shown = filtered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  const upsert = (raw: Member) => setMembers((prev) => {
    const m = norm(raw);
    const next = prev.some((x) => x.userid === m.userid) ? prev.map((x) => (x.userid === m.userid ? m : x)) : [...prev, m];
    return next.sort((a, b) => a.fullname.localeCompare(b.fullname, undefined, { sensitivity: "base" }));
  });

  // After a change, read the members again so the table always matches what the server stored.
  const refreshMembers = () => { listMembers().then((l) => setMembers(l.map(norm))).catch(() => {}); };

  const formRole = rolesById.get(form.roleId);

  async function create() {
    setNotice(""); setFormError("");
    if (!form.fullname.trim() || !validateEmail(form.email.trim())) return setFormError("Enter a full name and a valid email.");
    if (!formRole) return setFormError("Choose a role.");
    const bad = placementError(formRole, form);
    if (bad) return setFormError(bad);
    setBusy("create");
    try {
      const m = await registerMember({ fullname: form.fullname.trim(), email: form.email.trim(), roleId: form.roleId, extraRoleIds: form.extraRoleIds.filter((id) => id !== form.roleId), ...placementPayload(formRole, form) });
      upsert(m);
      refreshMembers();
      setForm(emptyForm);
      setNotice(`Account created. The first password was emailed to ${m.email}.`);
    } catch (err) {
      setFormError(apiErrorMessage(err, "Could not create the account."));
    } finally { setBusy(null); }
  }

  async function toggleActive(m: Member) {
    setNotice(""); setActionError(""); setBusy(m.userid);
    try {
      await setMemberActive(m.userid, !m.isActive);
      upsert({ ...m, isActive: !m.isActive });
      refreshMembers();
    } catch (err) {
      setActionError(apiErrorMessage(err, "Could not update the account."));
    } finally { setBusy(null); }
  }

  const editRole = edit ? rolesById.get(edit.roleId) : undefined;
  async function saveEdit() {
    if (!edit) return;
    setEditError("");
    if (!editRole) return setEditError("Choose a role.");
    const bad = placementError(editRole, edit);
    if (bad) return setEditError(bad);
    setBusy(edit.member.userid);
    try {
      const m = await changeMemberRole(edit.member.userid, { roleId: edit.roleId, extraRoleIds: edit.extraRoleIds.filter((id) => id !== edit.roleId), ...placementPayload(editRole, edit) });
      upsert(m);
      refreshMembers();
      setEdit(null);
      setNotice(`${m.fullname} now has ${[m.role, ...(m.extraRoles ?? [])].join(", ")}. Their session updates on the next refresh.`);
    } catch (err) {
      setEditError(apiErrorMessage(err, "Could not change the role."));
    } finally { setBusy(null); }
  }

  if (!profile) return <Page><p className="text-sm text-slate-500">Sign in with an account to manage accounts.</p></Page>;
  if (!canView) return <Page><p className="text-sm text-slate-500">You do not have access to accounts.</p></Page>;

  return (
    <Page>
      <PageHeader title="Account settings" description="Create accounts and choose the role each person gets" />
      {notice && <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800" role="status">{notice}</p>}
      {(actionError || loadError) && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700" role="alert">{actionError || loadError}</p>}
      {rolesError && <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">{rolesError}</p>}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="relative w-full max-w-sm">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input className={`${inputCls} pl-9`} placeholder="Search name, email, role or division" value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(0); }} aria-label="Search accounts" />
          </div>

          <Table head={["Name", "Email", "Role", "Division", "Status", "Actions"]} cols={COLS}>
            {loading && <div className="px-5 py-8 text-center text-sm text-slate-500">Loading accounts...</div>}
            {!loading && shown.length === 0 && <div className="px-5 py-8 text-center text-sm text-slate-500">{members.length ? "No accounts match your search." : "No accounts yet."}</div>}
            {shown.map((m) => {
              const mine = m.userid === profile.userid;
              const touchable = !mine && canTouch(m);
              return (
                <Row key={m.userid} cols={COLS} className={m.isActive ? "" : "opacity-60"}>
                  <span className="flex min-w-0 items-center gap-2.5 font-semibold text-slate-900">
                    <Avatar name={m.fullname} size={28} /><span className="truncate">{m.fullname}</span>{mine && <Badge tone="purple">You</Badge>}
                  </span>
                  <span className="truncate text-slate-600" title={m.email}>{m.email}</span>
                  <span className="min-w-0 text-slate-700">
                    <span className="block truncate">{m.role}</span>
                    {m.extraRoles.length > 0 && <span className="block truncate text-xs text-slate-500" title={m.extraRoles.join(", ")}>+ {m.extraRoles.join(", ")}</span>}
                  </span>
                  <span className="truncate text-slate-600">{[m.division, m.subdivision].filter(Boolean).join(" / ") || "None"}</span>
                  <span><Badge tone={m.isActive ? "green" : "slate"}>{m.isActive ? "Active" : "Disabled"}</Badge></span>
                  <span className="flex items-center gap-3">
                    {touchable && canAssign && roles.length > 0 && (
                      <button className="text-[13px] font-medium text-bssc-purple" onClick={() => { setEditError(""); setEdit({ member: m, roleId: m.roleId, division: m.division, subdivision: m.subdivision, extraRoleIds: m.extraRoleIds }); }}>Edit</button>
                    )}
                    {touchable && canManage && (
                      <button disabled={busy === m.userid} onClick={() => toggleActive(m)}
                        className={`text-[13px] font-medium disabled:opacity-50 ${m.isActive ? "text-red-600" : "text-emerald-700"}`}>
                        {m.isActive ? "Disable" : "Enable"}
                      </button>
                    )}
                    {!touchable && <span className="text-slate-300">-</span>}
                  </span>
                </Row>
              );
            })}
          </Table>

          {filtered.length > PAGE_SIZE && (
            <div className="flex items-center justify-between text-sm text-slate-500">
              <span>{current * PAGE_SIZE + 1}-{Math.min((current + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}</span>
              <span className="flex gap-2">
                <Btn disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</Btn>
                <Btn disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</Btn>
              </span>
            </div>
          )}
        </div>

        {canManage && (
          <Card className="w-full shrink-0 lg:w-[340px] p-5">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Create account</h2>
            <div className="flex flex-col gap-4">
              <Field label="Full name"><input className={inputCls} value={form.fullname} onChange={(e) => setForm({ ...form, fullname: e.target.value })} placeholder="Nama lengkap" /></Field>
              <Field label="Email"><input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@bssc.id" /></Field>
              <Field label="Role">
                <select className={inputCls} value={form.roleId} disabled={assignable.length === 0}
                  onChange={(e) => setForm({ ...form, roleId: Number(e.target.value), division: "", subdivision: "" })}>
                  <option value={0}>Choose a role</option>
                  {assignable.map((r) => <option key={r.roleId} value={r.roleId}>{r.name}</option>)}
                </select>
              </Field>
              <PlacementFields role={formRole} divisions={divisions} value={form} onChange={(p) => setForm({ ...form, ...p })} />
              {formRole && <ExtraRoles roles={assignable} primaryId={form.roleId} value={form.extraRoleIds} onChange={(ids) => setForm({ ...form, extraRoleIds: ids })} />}
            </div>
            <p className="mt-3 text-xs text-slate-500">A first password is generated and emailed to this address.</p>
            {formError && <p className="mt-3 text-sm text-red-600" role="alert">{formError}</p>}
            <Btn variant="primary" className="mt-5 w-full" disabled={busy === "create" || assignable.length === 0} onClick={create}>
              {busy === "create" ? "Creating..." : "Create account"}
            </Btn>
          </Card>
        )}
      </div>

      {edit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 sm:p-4" role="dialog" aria-modal="true" aria-label="Change role">
          <Card className="w-[420px] max-w-full p-5">
            <h2 className="text-base font-semibold text-slate-900">Change role</h2>
            <p className="mb-4 text-sm text-slate-500">{edit.member.fullname} · {edit.member.email}</p>
            <div className="flex flex-col gap-4">
              <Field label="Role">
                <select className={inputCls} value={edit.roleId}
                  onChange={(e) => setEdit({ ...edit, roleId: Number(e.target.value), division: "", subdivision: "" })}>
                  {!assignable.some((r) => r.roleId === edit.member.roleId) && <option value={edit.member.roleId}>{edit.member.role}</option>}
                  {assignable.map((r) => <option key={r.roleId} value={r.roleId}>{r.name}</option>)}
                </select>
              </Field>
              <PlacementFields role={editRole} divisions={divisions} value={edit} onChange={(p) => setEdit({ ...edit, ...p })} />
              <ExtraRoles roles={assignable} primaryId={edit.roleId} value={edit.extraRoleIds} onChange={(ids) => setEdit({ ...edit, extraRoleIds: ids })} />
            </div>
            {editError && <p className="mt-3 text-sm text-red-600" role="alert">{editError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <Btn onClick={() => setEdit(null)}>Cancel</Btn>
              <Btn variant="primary" disabled={busy === edit.member.userid} onClick={saveEdit}>{busy === edit.member.userid ? "Saving..." : "Save"}</Btn>
            </div>
          </Card>
        </div>
      )}
    </Page>
  );
}
