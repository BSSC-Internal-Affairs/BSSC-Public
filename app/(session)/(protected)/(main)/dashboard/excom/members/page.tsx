"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { apiErrorMessage } from "@/lib/api-error";
import { fmtDate } from "@/lib/demo";
import { Member } from "@/model/member";
import { listMembers, updateMemberProfile } from "@/service/member.service";
import { Avatar, Badge, Btn, Card, Page, PageHeader, Row, Table, inputCls } from "@/components/protected/demo/ui";

const COLS = "minmax(0,1.6fr) minmax(0,1.6fr) minmax(0,1.3fr) minmax(0,1.1fr) minmax(0,1.2fr) 110px";
const PAGE_SIZE = 15;

const place = (m: Member) => [m.division, m.subdivision].filter(Boolean).join(" / ");
const roles = (m: Member) => [m.role, ...(m.extraRoles ?? [])].join(", ");
const missing = (m: Member) => !m.birthDate || !m.phone;

// A cell that starts like a formula would run in Excel; a leading quote keeps it text. "+62..." is a phone number, not a formula.
function csvCell(v: string) {
  const safe = /^[=@\t\r]/.test(v) || /^[+-](?!\d)/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsv(members: Member[]) {
  const head = ["Name", "Email", "Roles", "Division", "Sub-division", "Status", "Date of birth", "Phone"];
  const rows = members.map((m) => [m.fullname, m.email, roles(m), m.division, m.subdivision, m.isActive ? "Active" : "Inactive", m.birthDate, m.phone]);
  // The BOM makes Excel read the file as UTF-8.
  const text = "﻿" + [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `bssc-members-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export default function MembersDataPage() {
  const { has } = useDemo();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ birthDate: "", phone: "" });
  const [busy, setBusy] = useState(false);
  const canEdit = has("user.manage");

  const load = useCallback(
    () => listMembers().then((l) => { setMembers(l); setError(""); }).catch((e) => setError(apiErrorMessage(e, "Could not load the members."))).finally(() => setLoading(false)),
    [],
  );
  useEffect(() => { void load(); }, [load]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return members.filter((m) => (!onlyMissing || missing(m)) && (!needle || `${m.fullname} ${m.email} ${place(m)} ${roles(m)}`.toLowerCase().includes(needle)));
  }, [members, q, onlyMissing]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shown = filtered.slice((Math.min(page, pages) - 1) * PAGE_SIZE, Math.min(page, pages) * PAGE_SIZE);
  const incomplete = members.filter(missing).length;

  if (!has("user.view")) return <Page><p className="text-sm text-slate-500">You do not have access to member data.</p></Page>;

  const startEdit = (m: Member) => { setEditing(m.userid); setForm({ birthDate: m.birthDate, phone: m.phone }); setError(""); };
  const save = async (m: Member) => {
    setBusy(true);
    setError("");
    try {
      const updated = await updateMemberProfile(m.userid, { birthDate: form.birthDate, phone: form.phone.trim() });
      setMembers((list) => list.map((x) => (x.userid === m.userid ? { ...x, birthDate: updated.birthDate, phone: updated.phone } : x)));
      setEditing(null);
    } catch (e) {
      setError(apiErrorMessage(e, "Could not save the member data."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page>
      <PageHeader title="Member data" description="Date of birth and phone of every BSSC member. The birthday alert reads from here."
        action={<Btn onClick={() => downloadCsv(filtered)} disabled={!filtered.length}><Download className="size-4" />Download CSV</Btn>} />
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {([["Members", members.length], ["Complete", members.length - incomplete], ["Missing data", incomplete]] as const).map(([l, v]) => (
          <Card key={l} className="flex flex-col gap-1.5 px-5 py-[18px]">
            <span className="text-[13px] font-medium text-slate-500">{l}</span>
            <span className="text-[24px] leading-[30px] font-bold text-slate-900 sm:text-[28px] sm:leading-[34px]">{loading ? "-" : v}</span>
          </Card>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} placeholder="Search name, email, division or role" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={onlyMissing} onChange={(e) => { setOnlyMissing(e.target.checked); setPage(1); }} />Only members with missing data
        </label>
      </div>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <Card className="overflow-hidden">
        <Table head={["Name", "Email", "Division", "Date of birth", "Phone", "Actions"]} cols={COLS}>
          {loading && <div className="px-5 py-8 text-center text-sm text-slate-500">Loading members...</div>}
          {!loading && !shown.length && <div className="px-5 py-8 text-center text-sm text-slate-500">No members match.</div>}
          {shown.map((m) => {
            const on = editing === m.userid;
            return (
              <Row key={m.userid} cols={COLS} className={m.isActive ? "" : "opacity-60"}>
                <span className="flex min-w-0 items-center gap-2.5 font-semibold text-slate-900"><Avatar name={m.fullname} size={28} /><span className="truncate">{m.fullname}</span></span>
                <span className="truncate text-slate-600" title={m.email}>{m.email}</span>
                <span className="min-w-0 truncate text-slate-700" title={place(m) || roles(m)}>{place(m) || roles(m)}</span>
                {on ? (
                  <>
                    <input type="date" aria-label="Date of birth" className={inputCls} min="1950-01-01" max={new Date().toISOString().slice(0, 10)} value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
                    <input aria-label="Phone" className={inputCls} maxLength={30} placeholder="08xxxxxxxxxx" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    <span className="flex gap-3 text-[13px] font-medium">
                      <button type="button" disabled={busy} className="text-bssc-purple disabled:opacity-50" onClick={() => void save(m)}>{busy ? "Saving..." : "Save"}</button>
                      <button type="button" disabled={busy} className="text-slate-500" onClick={() => setEditing(null)}>Cancel</button>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="truncate">{m.birthDate ? fmtDate(m.birthDate) : <Badge tone="yellow">Not set</Badge>}</span>
                    <span className="truncate">{m.phone || <Badge tone="yellow">Not set</Badge>}</span>
                    <span className="text-[13px] font-medium">{canEdit ? <button type="button" className="text-bssc-purple" onClick={() => startEdit(m)}>{missing(m) ? "Fill in" : "Edit"}</button> : <span className="text-slate-400">View only</span>}</span>
                  </>
                )}
              </Row>
            );
          })}
        </Table>
        {pages > 1 && (
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-5 py-3 text-[13px] text-slate-600">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="font-medium text-bssc-purple disabled:text-slate-300">Previous</button>
            <span>Page {Math.min(page, pages)} of {pages}</span>
            <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="font-medium text-bssc-purple disabled:text-slate-300">Next</button>
          </div>
        )}
      </Card>
      <p className="text-xs text-slate-500">The CSV contains what the table shows, filtered by your search. Only Excom sees the full date of birth; other members see just day and month in the birthday alert.</p>
    </Page>
  );
}
