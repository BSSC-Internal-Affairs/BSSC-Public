"use client";

import { useState } from "react";
import { useDemo } from "@/context/demo.context";
import { org } from "@/lib/demo";
import { Avatar, Badge, Btn, Card, Field, Page, PageHeader, Row, Table, inputCls } from "@/components/protected/demo/ui";

const COLS = "minmax(0,1.6fr) minmax(0,1.8fr) minmax(0,1.3fr) minmax(0,1.2fr) 70px";
const empty = { name: "", email: "", password: "", role: "activist", division: "" };

export default function AccountsPage() {
  const { users, setUsers, roles, setRoles, user: me, can } = useDemo();
  const [f, setF] = useState(empty);
  const [err, setErr] = useState("");
  if (!can("role.manage")) return <Page><p className="text-sm text-slate-500">You do not have access to accounts.</p></Page>;

  const bump = (id: string, by: number) => setRoles((p) => p.map((r) => (r.id === id ? { ...r, members: Math.max(0, r.members + by) } : r)));
  const roleName = (id: string) => roles.find((r) => r.id === id)?.name ?? id;
  const assignable = roles.filter((r) => !r.fixed && !r.builtIn);

  const create = () => {
    if (!f.name.trim() || !f.email.trim() || !f.password) return setErr("Name, email and password are required.");
    if (users.some((u) => u.email.toLowerCase() === f.email.trim().toLowerCase())) return setErr("This email already has an account.");
    setUsers((p) => [...p, { id: `u${Date.now()}`, name: f.name.trim(), email: f.email.trim(), role: f.role, team: null, division: f.division || undefined }]);
    bump(f.role, 1);
    setF(empty); setErr("");
  };
  const changeRole = (id: string, from: string, to: string) => {
    setUsers((p) => p.map((u) => (u.id === id ? { ...u, role: to } : u)));
    bump(from, -1); bump(to, 1);
  };
  const remove = (id: string, role: string) => { setUsers((p) => p.filter((u) => u.id !== id)); bump(role, -1); };

  return (
    <Page>
      <PageHeader title="Account settings" description="Create accounts and choose the role each person gets" />
      <div className="flex items-start gap-6">
        <div className="min-w-0 flex-1">
          <Table head={["Name", "Email", "Role", "Division", "Actions"]} cols={COLS}>
            {users.filter((u) => u.role !== "excom").map((u) => (
              <Row key={u.id} cols={COLS}>
                <span className="flex min-w-0 items-center gap-2.5 font-semibold text-slate-900"><Avatar name={u.name} size={28} /><span className="truncate">{u.name}</span>{u.id === me?.id && <Badge tone="purple">You</Badge>}</span>
                <span className="truncate text-slate-600">{u.email}</span>
                <select className={`${inputCls} !py-1.5`} value={u.role} aria-label={`Role of ${u.name}`}
                  onChange={(e) => changeRole(u.id, u.role, e.target.value)} title={roleName(u.role)}>
                  {roles.filter((r) => !r.builtIn && (!r.fixed || r.id === u.role)).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
                <span className="truncate text-slate-600">{org.divisions.find((d) => d.slug === u.division)?.name ?? "None"}</span>
            {u.id === me?.id ? <span className="text-slate-300">-</span>
                  : <button onClick={() => remove(u.id, u.role)} className="text-left text-[13px] font-medium text-red-600">Remove</button>}
              </Row>
            ))}
          </Table>
        </div>

        <Card className="w-[340px] shrink-0 p-5">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Create account</h2>
          <div className="flex flex-col gap-4">
            <Field label="Full name"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Nama lengkap" /></Field>
            <Field label="Email"><input className={inputCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="name@bssc.id" /></Field>
            <Field label="Temporary password"><input type="password" className={inputCls} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} placeholder="Enter a password" /></Field>
            <Field label="Role">
              <select className={inputCls} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
                {assignable.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </Field>
            <Field label="Division (decides who approves their tickets)">
              <select className={inputCls} value={f.division} onChange={(e) => setF({ ...f, division: e.target.value })}>
                <option value="">No division</option>
                {org.divisions.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
              </select>
            </Field>
          </div>
          {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
          <Btn variant="primary" className="mt-5 w-full" onClick={create}>Create account</Btn>
        </Card>
      </div>
    </Page>
  );
}
