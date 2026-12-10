"use client";

import { useState } from "react";
import { useDemo } from "@/context/demo.context";
import { apiErrorMessage, apiErrorStatus } from "@/lib/api-error";
import { org } from "@/lib/demo";
import { setAccessToken } from "@/lib/token-store";
import { updatePassword } from "@/service/auth.service";
import { Avatar, Badge, Btn, Card, Field, Page, PageHeader, inputCls } from "@/components/protected/demo/ui";

export default function ProfilePage() {
  const { user, profile, users, setUsers } = useDemo();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [pw, setPw] = useState({ cur: "", next: "", again: "" });
  const [msg, setMsg] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  if (!user) return null;
  const divName = org.divisions.find((d) => d.slug === user?.division)?.name ?? "None";
  const approvers = user?.division && user.role === "activist"
    ? users.filter((u) => u.division === user.division && (u.role === "manager" || u.role === "vice-manager")) : [];
  // Every role the account holds: the main one first, then the additional ones.
  const roleNames = profile ? [profile.role, ...(profile.extraRoles ?? [])].filter(Boolean) : [];
  const place = profile ? [profile.division, profile.subdivision].filter(Boolean).join(" / ") || "None" : divName;

  const save = () => {
    setUsers((p) => p.map((u) => (u.id === user.id ? { ...u, name: name.trim() || u.name, phone } : u)));
    setMsg("Profile saved.");
  };
  const changePw = async () => {
    if (!pw.cur || !pw.next) return setPwMsg("Fill in your current and new password.");
    if (pw.next.length < 8) return setPwMsg("New password must be at least 8 characters.");
    if (pw.next !== pw.again) return setPwMsg("New passwords do not match.");
    if (pw.next === pw.cur) return setPwMsg("Choose a password different from the current one.");
    setPwBusy(true); setPwMsg("");
    try {
      await updatePassword(pw.cur, pw.next);
      // The server signs every session out after a password change. Drop the token and go to the login page,
      // which shows the "password changed" notice for ?reset=1. A full navigation avoids racing the session gate.
      setAccessToken(null);
      window.location.assign("/login?reset=1");
      return;
    } catch (err) {
      setPwMsg(apiErrorStatus(err) === 401 ? "Your current password is wrong." : apiErrorMessage(err, "Could not update the password."));
    } finally { setPwBusy(false); }
  };

  return (
    <Page>
      <PageHeader title="Profile" description="Your account details" />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <Card className="flex w-full shrink-0 lg:w-[300px] flex-col items-center gap-3 p-6 text-center">
          <Avatar name={user.name} size={80} />
          <div>
            <div className="text-base font-semibold text-slate-900">{user.name}</div>
            <div className="text-sm text-slate-500">{user.email}</div>
          </div>
          <div className="flex flex-wrap justify-center gap-2">{roleNames.map((r, i) => <Badge key={r} tone={i === 0 ? "purple" : "slate"}>{r}</Badge>)}</div>
        </Card>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Card className="p-4 sm:p-6">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Personal information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name"><input className={inputCls} value={name} onChange={(e) => { setName(e.target.value); setMsg(""); }} /></Field>
              <Field label="Phone"><input className={inputCls} value={phone} onChange={(e) => { setPhone(e.target.value); setMsg(""); }} placeholder="08xxxxxxxxxx" /></Field>
              <Field label="Email"><input className={`${inputCls} bg-slate-50 text-slate-500`} value={user.email} disabled /></Field>
              <Field label={roleNames.length > 1 ? "Roles" : "Role"}><input className={`${inputCls} bg-slate-50 text-slate-500`} value={roleNames.join(", ")} disabled /></Field>
              <Field label="Division"><input className={`${inputCls} bg-slate-50 text-slate-500`} value={place} disabled /></Field>
              {approvers.length > 0 && <Field label="Tickets reviewed by"><input className={`${inputCls} bg-slate-50 text-slate-500`} value={approvers.map((a) => `${a.name} (${a.role === "manager" ? "Manager" : "Vice Manager"})`).join(", ")} disabled /></Field>}
            </div>
            <p className="mt-2 text-xs text-slate-500">Email, role and division are set by Excom.</p>
            <div className="mt-4 flex items-center gap-3"><Btn variant="primary" onClick={save}>Save changes</Btn>{msg && <span className="text-sm text-slate-500">{msg}</span>}</div>
          </Card>

          <Card className="p-4 sm:p-6">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Change password</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Current password"><input type="password" className={inputCls} value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} /></Field>
              <Field label="New password"><input type="password" className={inputCls} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
              <Field label="Repeat new password"><input type="password" className={inputCls} value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} /></Field>
            </div>
            <div className="mt-4 flex items-center gap-3"><Btn disabled={pwBusy} onClick={changePw}>{pwBusy ? "Updating..." : "Update password"}</Btn>{pwMsg && <span className="text-sm text-slate-500">{pwMsg}</span>}</div>
          </Card>
        </div>
      </div>
    </Page>
  );
}
