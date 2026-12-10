import type { Event } from "@/model/event";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import Link from "next/link";
import { EventDate, EventStatusBadge } from "./event-meta";

export default function EventCard({
  event,
}: {
  event: Event;
}) {
  return (
    <Link
      href={`/dashboard/event/${encodeURIComponent(event.event_id)}`}
      className="group flex h-full min-w-0 flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:border-brand-purple/50 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <EventStatusBadge event={event} />
        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
      </div>
      <h2 className="mb-6 break-words text-lg font-semibold leading-snug tracking-tight">{event.event_name}</h2>
      <div className="mt-auto flex items-center gap-2 border-t border-border pt-4 text-sm text-muted-foreground">
        <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
        <EventDate value={event.start_at} fallback="Start date not set" />
      </div>
    </Link>
  );
}
