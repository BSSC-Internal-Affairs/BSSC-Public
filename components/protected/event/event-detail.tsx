"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Event } from "@/model/event";
import { getEventById } from "@/service/event.service";
import { EventDate, EventStatusBadge } from "./event-meta";

export default function EventDetail({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<Event | null | undefined>(undefined);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    getEventById(eventId).then((result) => {
      if (!ignore) setEvent(result);
    }).catch(() => {
      if (!ignore) setError(true);
    });
    return () => { ignore = true; };
  }, [eventId, attempt]);

  return (
    <div className="space-y-6">
      <Button variant="ghost" asChild>
        <Link href="/dashboard/event"><ArrowLeft aria-hidden="true" />All events</Link>
      </Button>
      {error ? (
        <div role="alert" className="rounded-xl border border-border p-8 text-center">
          <h2 className="font-semibold">Unable to load this event</h2>
          <p className="mt-2 mb-5 text-sm text-muted-foreground">Please try again.</p>
          <Button variant="outline" onClick={() => { setError(false); setAttempt((value) => value + 1); }}>Try again</Button>
        </div>
      ) : event === undefined ? (
        <div role="status" aria-label="Loading event details" className="space-y-6 rounded-xl border border-border p-6 sm:p-8">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : event === null ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center">
          <h2 className="text-xl font-semibold">Event not found</h2>
          <p className="mt-2 text-sm text-muted-foreground">This event may no longer be available. Browse all events to find another.</p>
        </div>
      ) : (
        <article className="rounded-xl border border-border bg-card p-6 sm:p-8">
          <EventStatusBadge event={event} />
          <h2 className="mt-4 break-words text-2xl font-semibold tracking-tight sm:text-3xl">{event.event_name}</h2>
          <div className="mt-8 border-t border-border pt-6">
            <div className="mb-5 flex items-center gap-2">
              <CalendarDays aria-hidden="true" className="size-4 text-muted-foreground" />
              <h3 className="text-sm font-medium">Event dates</h3>
            </div>
            <dl className="grid gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted-foreground">Started at</dt>
                <dd className="mt-2 text-sm font-medium"><EventDate value={event.start_at} fallback="Not started" showTime /></dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Ended at</dt>
                <dd className="mt-2 text-sm font-medium"><EventDate value={event.end_at} fallback="Not ended" showTime /></dd>
              </div>
            </dl>
          </div>
        </article>
      )}
    </div>
  );
}
