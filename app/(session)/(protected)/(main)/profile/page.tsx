"use client";

import { useState } from "react";
import { useDemo } from "@/context/demo.context";
import { org } from "@/lib/demo";
import { Avatar, Badge, Btn, Card, Field, Page, PageHeader, inputCls } from "@/components/protected/demo/ui";

export default function ProfilePage() {
  const { user, role, users, setUsers } = useDemo();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [pw, setPw] = useState({ cur: "", next: "", again: "" });
  const [msg, setMsg] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  if (!user) return null;
  const divName = org.divisions.find((d) => d.slug === user?.division)?.name ?? "None";
  const approvers = user?.division && user.role === "activist"
    ? users.filter((u) => u.division === user.division && (u.role === "manager" || u.role === "vice-manager")) : [];
  const team = org.eventTeams.find((t) => t.slug === user.team)?.name ?? "No team";

  const save = () => {
    setUsers((p) => p.map((u) => (u.id === user.id ? { ...u, name: name.trim() || u.name, phone } : u)));
    setMsg("Profile saved.");
  };
  const changePw = () => {
    if (!pw.cur || !pw.next) return setPwMsg("Fill in your current and new password.");
    if (pw.next !== pw.again) return setPwMsg("New passwords do not match.");
    setPw({ cur: "", next: "", again: "" }); setPwMsg("Password updated (demo only).");
  };

  return (
    <Page>
      <PageHeader title="Profile" description="Your account details" />
      <div className="flex items-start gap-6">
        <Card className="flex w-[300px] shrink-0 flex-col items-center gap-3 p-6 text-center">
          <Avatar name={user.name} size={80} />
          <div>
            <div className="text-base font-semibold text-slate-900">{user.name}</div>
            <div className="text-sm text-slate-500">{user.email}</div>
          </div>
          <div className="flex gap-2"><Badge tone="purple">{role?.name}</Badge><Badge>{team}</Badge></div>
        </Card>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Card className="p-6">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Personal information</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Full name"><input className={inputCls} value={name} onChange={(e) => { setName(e.target.value); setMsg(""); }} /></Field>
              <Field label="Phone"><input className={inputCls} value={phone} onChange={(e) => { setPhone(e.target.value); setMsg(""); }} placeholder="08xxxxxxxxxx" /></Field>
              <Field label="Email"><input className={`${inputCls} bg-slate-50 text-slate-500`} value={user.email} disabled /></Field>
              <Field label="Role"><input className={`${inputCls} bg-slate-50 text-slate-500`} value={role?.name ?? ""} disabled /></Field>
              <Field label="Division"><input className={`${inputCls} bg-slate-50 text-slate-500`} value={divName} disabled /></Field>
              {approvers.length > 0 && <Field label="Tickets reviewed by"><input className={`${inputCls} bg-slate-50 text-slate-500`} value={approvers.map((a) => `${a.name} (${a.role === "manager" ? "Manager" : "Vice Manager"})`).join(", ")} disabled /></Field>}
            </div>
            <p className="mt-2 text-xs text-slate-500">Email, role and division are set by Excom.</p>
            <div className="mt-4 flex items-center gap-3"><Btn variant="primary" onClick={save}>Save changes</Btn>{msg && <span className="text-sm text-slate-500">{msg}</span>}</div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Change password</h2>
            <div className="grid grid-cols-3 gap-4">
              <Field label="Current password"><input type="password" className={inputCls} value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} /></Field>
              <Field label="New password"><input type="password" className={inputCls} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
              <Field label="Repeat new password"><input type="password" className={inputCls} value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} /></Field>
            </div>
            <div className="mt-4 flex items-center gap-3"><Btn onClick={changePw}>Update password</Btn>{pwMsg && <span className="text-sm text-slate-500">{pwMsg}</span>}</div>
          </Card>
        </div>
      </div>
    </Page>
  );
}
