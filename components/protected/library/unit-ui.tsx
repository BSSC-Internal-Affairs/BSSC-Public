"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar, Badge, Card, CardHeadRow } from "@/components/protected/demo/ui";
import { shortDateTime } from "@/components/protected/ticket/request-ui";
import { canReadFeedback, FeedbackPage, listFeedback } from "@/service/feedback.api";
import type { Unit } from "@/service/library.service";

// People of a division or sub-division. Managers and Vice Managers are listed first, like the other members.
export function MembersCard({ unit, loading }: { unit?: Unit; loading: boolean }) {
  const people = [...(unit?.members ?? [])].sort((a, b) => Number(b.manager) - Number(a.manager) || a.fullname.localeCompare(b.fullname));
  return (
    <Card className="overflow-hidden">
      <CardHeadRow title="Members" right={<span className="text-xs text-slate-500">{unit ? unit.memberCount : "-"}</span>} />
      {people.map((p) => (
        <div key={p.userId} className="flex items-center gap-3 border-t border-slate-200 px-5 py-3">
          <Avatar name={p.fullname} size={32} />
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">{p.fullname}</span>
          {/* Managers show their role; everyone else shows only the sub-division, never the division. */}
          {(p.manager || p.subdivision) && <Badge tone={p.manager ? "purple" : "slate"}>{p.manager ? p.label : p.subdivision}</Badge>}
        </div>
      ))}
      {!people.length && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">{loading ? "Loading..." : "No members yet."}</p>}
    </Card>
  );
}

const FEEDBACK_REFRESH_MS = 30_000;

// Latest messages from the public Contact page. Only PR, External Manager / Vice Manager and EXCOM see it.
export function RecentFeedbackCard() {
  const [allowed, setAllowed] = useState(false);
  const [data, setData] = useState<FeedbackPage | null>(null);

  useEffect(() => {
    let live = true;
    let timer: ReturnType<typeof setInterval> | undefined;
    const load = () => listFeedback({ limit: 5 }).then((d) => { if (live) setData(d); }).catch(() => undefined);
    canReadFeedback().then((ok) => {
      if (!live || !ok) return;
      setAllowed(true);
      void load();
      timer = setInterval(() => { if (!document.hidden) void load(); }, FEEDBACK_REFRESH_MS);
    });
    return () => { live = false; if (timer) clearInterval(timer); };
  }, []);

  if (!allowed) return null;
  return (
    <Card className="overflow-hidden">
      <CardHeadRow title="Recent feedback" right={<Link href="/dashboard/feedback" className="text-[13px] font-medium text-bssc-purple">{data && data.unread ? `${data.unread} unread · ` : ""}Open inbox</Link>} />
      {data?.items.map((f) => (
        <Link key={f.id} href="/dashboard/feedback" className="flex flex-col gap-0.5 border-t border-slate-200 px-5 py-3 hover:bg-slate-50">
          <span className="flex items-center gap-2 text-[13px] text-slate-900">
            {!f.read && <span className="size-2 shrink-0 rounded-full bg-bssc-purple" />}
            <span className={f.read ? "font-medium" : "font-semibold"}>{f.name}</span>
            <span className="ml-auto text-xs text-slate-500">{shortDateTime(f.createdAt)}</span>
          </span>
          <span className="line-clamp-2 text-[13px] text-slate-500">{f.message}</span>
        </Link>
      ))}
      {data && !data.items.length && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">No feedback yet.</p>}
      {!data && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">Loading...</p>}
    </Card>
  );
}
