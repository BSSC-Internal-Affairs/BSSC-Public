import type { Event } from "@/model/event";
import { eventStatuses } from "@/model/event";

const statusStyles: Record<number, string> = {
  1: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200",
  2: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200",
  3: "bg-muted text-muted-foreground",
  4: "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-200",
};

export function EventStatusBadge({ event }: { event: Event }) {
  const name = event.status_name || eventStatuses.find((status) => status.id === event.status_id)?.name || "Unknown status";

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusStyles[event.status_id] ?? statusStyles[3]}`}>
      {name}
    </span>
  );
}

export function EventDate({ value, fallback, showTime = false }: {
  value: string;
  fallback: string;
  showTime?: boolean;
}) {
  // Go mengirim zero time saat event belum dimulai / ditutup.
  const date = value && !value.startsWith("0001-") ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return <span>{fallback}</span>;

  const formatted = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
    ...(showTime ? { hour: "2-digit", minute: "2-digit" } as const : {}),
  }).format(date);

  return <time dateTime={value}>{formatted}{showTime ? " WIB" : ""}</time>;
}
