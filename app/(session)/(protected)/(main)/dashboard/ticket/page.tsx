"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDemo } from "@/context/demo.context";
import { fmtDate } from "@/lib/demo";
import { cn } from "@/lib/utils";
import { Btn, LinkBtn, Page, PageHeader, Pills, Row, Table, inputCls } from "@/components/protected/demo/ui";
import { DiscordSettings } from "@/components/protected/ticket/discord-settings";
import { RequestBadge, shortDateTime } from "@/components/protected/ticket/request-ui";
import { listRequests, getOverview, requestError } from "@/service/request.service";
import { REQUEST_STATUS_LABEL, RequestKind, RequestPage, RequestStatus } from "@/model/request";

type F = "all" | RequestStatus;
type Scope = "all" | RequestKind;
type Box = "all" | "mine" | "review";
const COLS = "1fr 120px 200px 140px 100px 100px 110px";
const LIMIT = 20;
const STATUSES: F[] = ["all", "submitted", "revision", "approved", "rejected", "draft"];

export default function TicketPage() {
  const { has } = useDemo();
  const canCreate = has("ticket.create");
  const [designer, setDesigner] = useState(false);
  useEffect(() => { getOverview().then((o) => setDesigner(o.design.member)).catch(() => {}); }, []);
  const canReview = has("ticket.review_all") || has("ticket.review_division") || designer;

  const [f, setF] = useState<F>("all");
  const [scope, setScope] = useState<Scope>("all");
  const [box, setBox] = useState<Box>("all");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<RequestPage | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  // Debounce the search box so typing does not fire a request per key.
  useEffect(() => {
    const t = setTimeout(() => { setQ(search.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let live = true;
    setLoading(true);
    listRequests({
      status: f === "all" ? undefined : f, kind: scope === "all" ? undefined : scope,
      box: box === "all" ? undefined : box, q: q || undefined, page, limit: LIMIT,
    })
      .then((d) => { if (live) { setData(d); setError(""); } })
      .catch((e) => { if (live) setError(requestError(e, "Failed to load tickets.")); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [f, scope, box, q, page]);

  const counts = data?.counts ?? {};
  const countOf = (s: F) => (s === "all" ? Object.values(counts).reduce((a, b) => a + (b ?? 0), 0) : counts[s] ?? 0);
  const pick = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1); };
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / LIMIT));

  return (
    <Page>
      <PageHeader title="Ticket" description="Approval requests to Excom or your division's Manager, inside an event or sent in general"
        action={<div className="flex flex-wrap gap-2">
          {has("ticket.settings") && <Btn onClick={() => setShowSettings((v) => !v)}>Notifications</Btn>}
          {canCreate && <LinkBtn href="/dashboard/ticket/new" variant="primary" plus>New ticket</LinkBtn>}
        </div>} />
      {showSettings && has("ticket.settings") && <DiscordSettings />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Pills items={STATUSES.map((k) => ({ key: k, label: k === "all" ? "All" : REQUEST_STATUS_LABEL[k], count: data ? countOf(k) : undefined }))} value={f} onChange={pick(setF)} />
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <input className={cn(inputCls, "w-full sm:w-52")} placeholder="Search title or type" value={search} onChange={(e) => setSearch(e.target.value)} />
          {canReview && (
            <div className="flex gap-0.5 rounded-lg bg-slate-100 p-[3px]">
              {([["all", "Visible"], ["mine", "Mine"], ["review", "To review"]] as [Box, string][]).map(([k, l]) => (
                <button key={k} onClick={() => pick(setBox)(k)} className={cn("rounded-md px-3 py-1.5 text-[13px] font-medium", box === k ? "bg-white text-slate-900" : "text-slate-500")}>{l}</button>
              ))}
            </div>
          )}
          <div className="flex gap-0.5 rounded-lg bg-slate-100 p-[3px]">
            {([["all", "All tickets"], ["event", "Event tickets"], ["general", "General"]] as [Scope, string][]).map(([k, l]) => (
              <button key={k} onClick={() => pick(setScope)(k)} className={cn("rounded-md px-3 py-1.5 text-[13px] font-medium", scope === k ? "bg-white text-slate-900" : "text-slate-500")}>{l}</button>
            ))}
          </div>
        </div>
      </div>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <Table cols={COLS} head={["Title", "Type", "Event / Division", "Owner", "Status", "Deadline", "Updated"]}>
        {(data?.items ?? []).map((t) => (
          <Row key={t.id} cols={COLS}>
            <Link href={`/dashboard/ticket/${t.id}`} className="truncate text-sm font-semibold text-slate-900 hover:text-bssc-purple">{t.title}</Link>
            <span className="truncate">{t.type}</span>
            <span className="truncate">{t.kind === "event" ? (t.divisionName ? `${t.eventName} / ${t.divisionName}` : t.eventName) : t.divisionName ? `General / ${t.divisionName}` : "General"}</span>
            <span className="truncate">{t.creatorName || "-"}</span>
            <span><RequestBadge status={t.status} /></span>
            <span>{t.deadline ? fmtDate(t.deadline, false) : "None"}</span>
            <span>{shortDateTime(t.updatedAt)}</span>
          </Row>
        ))}
        {!loading && !data?.items.length && !error && <div className="py-8 text-center text-sm text-slate-500">No tickets.</div>}
        {loading && !data && <div className="py-8 text-center text-sm text-slate-500">Loading...</div>}
      </Table>
      {pages > 1 && (
        <div className="flex items-center justify-end gap-3 text-sm text-slate-600">
          <span>Page {page} of {pages}</span>
          <Btn disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Btn>
          <Btn disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</Btn>
        </div>
      )}
    </Page>
  );
}
