"use client";

import { useState } from "react";
import { useDemo } from "@/context/demo.context";
import { seed } from "@/lib/demo";
import { Page, WebHeader, WebTabs } from "@/components/protected/demo/ui";
import { cn } from "@/lib/utils";

type T = "all" | "unread";
const base = seed.website.feedbacks;

export default function FeedbackPage() {
  const { feedbacks, setFeedbacks, can } = useDemo();
  const [tab, setTab] = useState<T>("all");
  if (!can("content.manage")) return <Page web><p className="text-sm text-slate-500">You do not have access to website content.</p></Page>;
  // Figma tabs show the whole inbox (8 / 3); the list shows the latest messages.
  const unread = 3 + feedbacks.filter((f) => !f.read).length - base.filter((f) => !f.read).length;
  const all = 8 + feedbacks.length - base.length;
  const rows = feedbacks.filter((f) => tab === "all" || !f.read);
  return (
    <Page web>
      <WebHeader title="Feedback" description="Messages sent from the public Contact page" />
      <WebTabs items={[{ key: "all", label: `All ${all}` }, { key: "unread", label: `Unread ${unread}` }] as { key: T; label: string }[]} value={tab} onChange={setTab} />
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {rows.map((f, i) => (
          <div key={f.id} className={cn("flex items-center gap-3.5 px-5 py-3.5", i > 0 && "border-t border-slate-200")}>
            <span className={cn("size-2.5 shrink-0 rounded-full", f.read ? "border border-slate-200 bg-white" : "bg-bssc-purple")} />
            <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <span className={cn("text-[13px] leading-4 text-slate-900", f.read ? "font-medium" : "font-semibold")}>{f.name}&nbsp; ·&nbsp; {f.email}</span>
              <span className="text-[13px] leading-4 text-slate-500">{f.message}</span>
            </div>
            <span className="text-xs text-slate-500">{f.date}</span>
            <button className={cn("text-xs font-medium", f.read ? "text-slate-500" : "text-bssc-purple")} onClick={() => setFeedbacks((p) => p.map((x) => (x.id === f.id ? { ...x, read: true } : x)))}>{f.read ? "Read" : "Mark as read"}</button>
            <button className="ml-0.5 text-xs font-medium text-[#B91C1C]" onClick={() => setFeedbacks((p) => p.filter((x) => x.id !== f.id))}>Delete</button>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500">Tabs are handled in the frontend; the inbox comes from one endpoint.</p>
    </Page>
  );
}
