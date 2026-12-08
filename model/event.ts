export interface Event {
  event_id: string;
  event_name: string;
  start_at: string;
  end_at: string;
  status_id: number;
  status_name: string;
  is_active: boolean;
}

// Sesuai backend/event-service/database/seeder.sql.
export const eventStatuses = [
  { id: 1, name: "Coming Soon" },
  { id: 2, name: "On Going" },
  { id: 3, name: "Finished" },
  { id: 4, name: "Canceled" },
] as const;

export interface EventListResponse {
  events: Event[];
  total_count: number;
}
