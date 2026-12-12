"use client";

import { useState } from "react";
import { useDemo } from "@/context/demo.context";
import { apiErrorMessage, apiErrorStatus } from "@/lib/api-error";
import { org } from "@/lib/demo";
import { setAccessToken } from "@/lib/token-store";
import { updateOwnProfile, updatePassword } from "@/service/auth.service";
import { PushSettings } from "@/components/protected/demo/push-settings";
import { Avatar, Badge, Btn, Card, Field, Page, PageHeader, inputCls } from "@/components/protected/demo/ui";

export default function ProfilePage() {
  const { user, profile, users } = useDemo();
  const [pw, setPw] = useState({ cur: "", next: "", again: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [info, setInfo] = useState({ birthDate: profile?.birthDate ?? "", phone: profile?.phone ?? "" });
  const [base, setBase] = useState(info); // what the server holds, to know when there is something to save
  const [infoMsg, setInfoMsg] = useState("");
  const [infoBusy, setInfoBusy] = useState(false);
  // The session profile is loaded before this page, but fill the form again if it arrives later.
  const [synced, setSynced] = useState(!!profile);
  if (profile && !synced) { setSynced(true); const v = { birthDate: profile.birthDate ?? "", phone: profile.phone ?? "" }; setInfo(v); setBase(v); }
  const saveInfo = async () => {
    setInfoBusy(true); setInfoMsg("");
    try {
      const saved = await updateOwnProfile({ birthDate: info.birthDate, phone: info.phone.trim() });
      setInfo(saved);
      setBase(saved);
      setInfoMsg("Saved.");
    } catch (err) { setInfoMsg(apiErrorMessage(err, "Could not save your details.")); }
    finally { setInfoBusy(false); }
  };
  if (!user) return null;
  const divName = org.divisions.find((d) => d.slug === user?.division)?.name ?? "None";
  const approvers = user?.division && user.role === "activist"
    ? users.filter((u) => u.division === user.division && (u.role === "manager" || u.role === "vice-manager")) : [];
  // Every role the account holds: the main one first, then the additional ones.
  const roleNames = profile ? [profile.role, ...(profile.extraRoles ?? [])].filter(Boolean) : [];
  const place = profile ? [profile.division, profile.subdivision].filter(Boolean).join(" / ") || "None" : divName;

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
              <Field label="Full name"><input className={`${inputCls} bg-slate-50 text-slate-500`} value={user.name} disabled /></Field>
              <Field label="Phone"><input className={inputCls} value={info.phone} maxLength={30} placeholder="08xxxxxxxxxx" onChange={(e) => { setInfo({ ...info, phone: e.target.value }); setInfoMsg(""); }} /></Field>
              <Field label="Date of birth"><input type="date" className={inputCls} value={info.birthDate} min="1950-01-01" max={new Date().toISOString().slice(0, 10)} onChange={(e) => { setInfo({ ...info, birthDate: e.target.value }); setInfoMsg(""); }} /></Field>
              <Field label="Email"><input className={`${inputCls} bg-slate-50 text-slate-500`} value={user.email} disabled /></Field>
              <Field label={roleNames.length > 1 ? "Roles" : "Role"}><input className={`${inputCls} bg-slate-50 text-slate-500`} value={roleNames.join(", ")} disabled /></Field>
              <Field label="Division"><input className={`${inputCls} bg-slate-50 text-slate-500`} value={place} disabled /></Field>
              {approvers.length > 0 && <Field label="Tickets reviewed by"><input className={`${inputCls} bg-slate-50 text-slate-500`} value={approvers.map((a) => `${a.name} (${a.role === "manager" ? "Manager" : "Vice Manager"})`).join(", ")} disabled /></Field>}
            </div>
            <p className="mt-2 text-xs text-slate-500">Your name, email, role and division are set by Excom. Your birthday is shown to External Affairs as day and month only.</p>
            <div className="mt-4 flex items-center gap-3">
              <Btn variant="primary" disabled={infoBusy || (info.birthDate === base.birthDate && info.phone === base.phone)} onClick={saveInfo}>{infoBusy ? "Saving..." : "Save changes"}</Btn>
              {infoMsg && <span className="text-sm text-slate-500" role="status">{infoMsg}</span>}
            </div>
          </Card>

          <PushSettings />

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
