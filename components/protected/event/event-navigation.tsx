import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { eventStatuses } from "@/model/event";

function eventListHref(page: number, statusId?: number) {
  const params = new URLSearchParams();
  if (statusId) params.set("status", String(statusId));
  if (page > 1) params.set("page", String(page));
  return params.size ? `/dashboard/event?${params}` : "/dashboard/event";
}

export function EventStateFilter({ statusId }: { statusId?: number }) {
  return (
    <nav aria-label="Filter events by status" className="flex flex-wrap gap-2">
      {[{ id: undefined, name: "All" }, ...eventStatuses].map((status) => (
        <Link
          key={status.id ?? "all"}
          href={eventListHref(1, status.id)}
          aria-current={statusId === status.id ? "page" : undefined}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            statusId === status.id
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          {status.name}
        </Link>
      ))}
    </nav>
  );
}

export function EventPagination({
  page,
  totalPages,
  statusId,
}: {
  page: number;
  totalPages: number;
  statusId?: number;
}) {
  return (
    <nav
      aria-label="Event pagination"
      className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"
    >
      <p className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Button variant="outline" asChild>
            <Link href={eventListHref(page - 1, statusId)}>
              <ChevronLeft aria-hidden="true" />
              Previous
            </Link>
          </Button>
        ) : (
          <Button variant="outline" disabled>
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
        )}
        {page < totalPages ? (
          <Button variant="outline" asChild>
            <Link href={eventListHref(page + 1, statusId)}>
              Next
              <ChevronRight aria-hidden="true" />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" disabled>
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        )}
      </div>
    </nav>
  );
}
