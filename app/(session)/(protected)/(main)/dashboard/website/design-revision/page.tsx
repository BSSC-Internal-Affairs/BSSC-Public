"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDemo } from "@/context/demo.context";
import { GuidelineText, TemplateList } from "@/components/protected/library/library-ui";
import { useLibrary } from "@/components/protected/library/use-library";
import { Card, CardHeadRow, Page, Pills } from "@/components/protected/demo/ui";
import { TopActions } from "@/components/protected/demo/top-actions";
import { DesignTeamCard } from "@/components/protected/ticket/design-team-card";
import { RequestBadge, shortDateTime } from "@/components/protected/ticket/request-ui";
import { DesignTeam, getDesignTeam, listRequests, requestError } from "@/service/request.service";
import { RequestPage, RequestStatus } from "@/model/request";

const STATS: { status: RequestStatus; label: string; color: string }[] = [
  { status: "submitted", label: "Waiting for review", color: "#F4B344" },
  { status: "revision", label: "In revision", color: "#7F5EA9" },
  { status: "approved", label: "Approved", color: "#6E8F19" },
  { status: "rejected", label: "Rejected", color: "#DC2626" },
];
type View = "submitted" | "all";
const LIMIT = 10;

// Dashboard of Team Design Revision: its tickets, members, guideline and templates.
export default function DesignRevisionPage() {
  const { has } = useDemo();
  const library = useLibrary();
  const [team, setTeam] = useState<DesignTeam | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<View>("submitted");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<RequestPage | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getDesignTeam().then(setTeam).catch((e) => setError(requestError(e, "Could not load Team Design Revision."))).finally(() => setLoaded(true));
  }, []);
  // Only team members and EXCOM can see the design tickets; a manager who is not in the team only manages members.
  const seesTickets = !!team && (team.member || has("ticket.review_all"));
  useEffect(() => {
    if (!seesTickets) return;
    let live = true;
    listRequests({ recipient: "design-revision", status: view === "all" ? undefined : view, page, limit: LIMIT })
      .then((d) => { if (live) { setData(d); setError(""); } })
      .catch((e) => { if (live) setError(requestError(e, "Could not load the tickets.")); });
    return () => { live = false; };
  }, [seesTickets, view, page]);

  if (!loaded) return <Page><p className="text-sm text-slate-500">Loading...</p></Page>;
  if (!team?.member && !team?.canManage) {
    return <Page><p className="text-sm text-slate-500">{error || "You do not have access to Team Design Revision."}</p></Page>;
  }

  const content = library.find("design-revision");
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / LIMIT));

  return (
    <Page>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-[22px] leading-7 font-bold text-slate-900 sm:text-[28px] sm:leading-[34px]">Design Revision</h1>
          <p className="text-sm text-slate-500">Design tickets, team members, guideline and templates</p>
        </div>
        <TopActions />
      </div>

      {seesTickets && (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {STATS.map((s) => (
            <Card key={s.status} className="flex flex-col gap-2.5 p-5">
              <div className="flex items-center gap-2 text-[13px] font-medium text-slate-500">
                <span className="size-2 rounded-full" style={{ background: s.color }} />{s.label}
              </div>
              <div className="text-[26px] leading-8 font-bold text-slate-900 sm:text-[32px] sm:leading-10">{data ? data.counts[s.status] ?? 0 : "-"}</div>
              <div className="text-[13px] text-slate-500">tickets</div>
            </Card>
          ))}
        </div>
      )}
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {seesTickets ? (
            <Card className="overflow-hidden">
              <CardHeadRow title="Tickets" right={<Pills items={[{ key: "submitted" as View, label: "To review" }, { key: "all" as View, label: "All" }]} value={view} onChange={(v) => { setView(v); setPage(1); }} />} />
              {data?.items.map((t) => (
                <Link key={t.id} href={`/dashboard/ticket/${t.id}`} className="flex items-center gap-3.5 border-t border-slate-200 px-5 py-3.5 hover:bg-slate-50">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-sm font-semibold text-slate-900">{t.title}</span>
                    <span className="truncate text-[13px] text-slate-700">{t.creatorName || "-"} · {t.kind === "event" ? t.eventName : "General"}</span>
                    <span className="text-xs text-slate-500">{t.type}</span>
                  </div>
                  <div className="flex flex-col items-end gap-1.5"><RequestBadge status={t.status} /><span className="text-xs text-slate-500">{shortDateTime(t.updatedAt)}</span></div>
                </Link>
              ))}
              {data && !data.items.length && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">{view === "submitted" ? "Nothing is waiting for review." : "No tickets yet."}</p>}
              {!data && !error && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">Loading...</p>}
              {pages > 1 && (
                <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-5 py-3 text-[13px] text-slate-600">
                  <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="font-medium text-bssc-purple disabled:text-slate-300">Previous</button>
                  <span>Page {page} of {pages}</span>
                  <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="font-medium text-bssc-purple disabled:text-slate-300">Next</button>
                </div>
              )}
            </Card>
          ) : (
            <Card className="p-5 text-sm text-slate-500">Design tickets are visible to team members and EXCOM only.</Card>
          )}
          {library.error && <p className="text-sm text-red-600" role="alert">{library.error}</p>}
          <Card className="overflow-hidden">
            <CardHeadRow title="Guidelines" />
            <GuidelineText scope={content} loading={library.loading} />
          </Card>
          <Card className="overflow-hidden">
            <CardHeadRow title="Templates" />
            <TemplateList scopeId="design-revision" scope={content} loading={library.loading} />
          </Card>
        </div>
        <div className="w-full shrink-0 xl:w-[400px]"><DesignTeamCard /></div>
      </div>
    </Page>
  );
}
