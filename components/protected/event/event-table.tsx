"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { EventListResponse } from "@/model/event";
import { getEvents } from "@/service/event.service";
import EventCard from "./event-card";
import CreateEventDialog from "./create-event-dialog";
import { EventPagination, EventStateFilter } from "./event-navigation";

const PAGE_SIZE = 6;

export default function EventTable({
  page,
  statusId,
}: {
  page: number;
  statusId?: number;
}) {
  const [data, setData] = useState<EventListResponse | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    async function fetchData() {
      try {
        setError(false);
        setData(null);
        const response = await getEvents(page, PAGE_SIZE);
        if (!ignore) setData(response);
      } catch (error) {
        console.error(error);
        if (!ignore) setError(true);
      }
    }
    fetchData();
    return () => { ignore = true; };
  }, [page, statusId, attempt]);

  const totalPages = data
    ? Math.max(1, Math.ceil(data.total_count / PAGE_SIZE))
    : 1;

  return (
    <div className="space-y-6">
      <CreateEventDialog onCreated={() => setAttempt((value) => value + 1)} />
      <EventStateFilter statusId={statusId} />
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-border p-8 text-center"
        >
          <h2 className="font-semibold">Unable to load events</h2>
          <p className="mt-2 mb-5 text-sm text-muted-foreground">
            Please try again.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setError(false);
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </Button>
        </div>
      ) : !data ? (
        <div
          role="status"
          aria-label="Loading events"
          className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
          {Array.from({ length: PAGE_SIZE }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="space-y-6 rounded-xl border border-border p-6"
            >
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <p role="status" className="text-sm text-muted-foreground">
            {data.total_count === 0
              ? "0 events"
              : page > totalPages
                ? "Page unavailable"
                : `Showing ${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + data.events.length} of ${data.total_count} events`}
          </p>
          {data.events.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {data.events.map((event) => (
                <EventCard key={event.event_id} event={event} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border px-6 py-14 text-center">
              <CalendarDays
                aria-hidden="true"
                className="mx-auto mb-4 size-8 text-muted-foreground"
              />
              <h2 className="font-semibold">
                {page > totalPages
                  ? "This page has no events"
                  : "No events found"}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {page > totalPages
                  ? "Return to the first page to browse events."
                  : "Events will appear here when they match this status."}
              </p>
              {(page > 1 || statusId) && (
                <Button variant="outline" className="mt-5" asChild>
                  <Link
                    href={
                      page > 1 && statusId
                        ? `/dashboard/event?status=${statusId}`
                        : "/dashboard/event"
                    }
                  >
                    {page > 1 ? "Go to first page" : "View all events"}
                  </Link>
                </Button>
              )}
            </div>
          )}
          {data.total_count > 0 && page <= totalPages && (
            <EventPagination
              page={page}
              totalPages={totalPages}
              statusId={statusId}
            />
          )}
        </>
      )}
    </div>
  );
}
