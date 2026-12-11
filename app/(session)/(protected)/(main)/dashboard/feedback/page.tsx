"use client";

import { useCallback, useEffect, useState } from "react";
import { Page, WebHeader, WebTabs } from "@/components/protected/demo/ui";
import { shortDateTime } from "@/components/protected/ticket/request-ui";
import { canReadFeedback, deleteFeedback, FeedbackPage, listFeedback, markFeedbackRead } from "@/service/feedback.api";
import { requestError } from "@/service/request.service";
import { cn } from "@/lib/utils";

type T = "all" | "unread";
const LIMIT = 20;

// Inbox of the public Contact page. Readers: EXCOM, Manager / Vice Manager of External Affairs, Partnership.
export default function FeedbackInbox() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [tab, setTab] = useState<T>("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<FeedbackPage | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () => listFeedback({ unread: tab === "unread", page, limit: LIMIT })
      .then((d) => { setData(d); setError(""); })
      .catch((e) => setError(requestError(e, "Could not load feedback."))),
    [tab, page],
  );
  useEffect(() => { void canReadFeedback().then(setAllowed); }, []);
  useEffect(() => {
    if (!allowed) return;
    void load();
    const timer = setInterval(() => { if (!document.hidden) void load(); }, 30_000);
    return () => clearInterval(timer);
  }, [allowed, load]);

  if (allowed === null) return <Page web><p className="text-sm text-slate-500">Loading...</p></Page>;
  if (!allowed) return <Page web><p className="text-sm text-slate-500">You do not have access to feedback.</p></Page>;

  const act = (fn: () => Promise<void>) => fn().then(load).catch((e) => setError(requestError(e, "That did not work, please try again.")));
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / LIMIT));
  return (
    <Page web>
      <WebHeader title="Feedback" description="Messages sent from the public Contact page" />
      <WebTabs items={[{ key: "all", label: "All" }, { key: "unread", label: `Unread ${data?.unread ?? 0}` }] as { key: T; label: string }[]} value={tab} onChange={(t) => { setTab(t); setPage(1); }} />
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {data?.items.map((f, i) => (
          <div key={f.id} className={cn("flex flex-wrap items-center gap-3.5 px-5 py-3.5", i > 0 && "border-t border-slate-200")}>
            <span className={cn("size-2.5 shrink-0 rounded-full", f.read ? "border border-slate-200 bg-white" : "bg-bssc-purple")} />
            <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <span className={cn("text-[13px] leading-4 break-all text-slate-900", f.read ? "font-medium" : "font-semibold")}>{f.name}&nbsp; ·&nbsp; {f.email}</span>
              <span className="text-[13px] leading-5 break-words whitespace-pre-wrap text-slate-500">{f.message}</span>
            </div>
            <span className="text-xs text-slate-500">{shortDateTime(f.createdAt)}</span>
            <button className={cn("text-xs font-medium", f.read ? "text-slate-400" : "text-bssc-purple")} disabled={f.read} onClick={() => void act(() => markFeedbackRead(f.id))}>{f.read ? "Read" : "Mark as read"}</button>
            <button className="ml-0.5 text-xs font-medium text-[#B91C1C]" onClick={() => { if (window.confirm("Delete this message? This cannot be undone.")) void act(() => deleteFeedback(f.id)); }}>Delete</button>
          </div>
        ))}
        {data && !data.items.length && <p className="px-5 py-4 text-sm text-slate-500">{tab === "unread" ? "Nothing unread." : "No feedback yet."}</p>}
        {!data && !error && <p className="px-5 py-4 text-sm text-slate-500">Loading...</p>}
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-end gap-3 text-[13px] text-slate-600">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="font-medium text-bssc-purple disabled:text-slate-300">Previous</button>
          <span>Page {page} of {pages}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="font-medium text-bssc-purple disabled:text-slate-300">Next</button>
        </div>
      )}
    </Page>
  );
}
