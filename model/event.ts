export interface Event {
  event_id: string;
  event_name: string;
  start_at: string;
  end_at: string;
  status_id: number;
  status_name: string;
  is_active: boolean;
  // Event days (may be non-consecutive), committee names, member count and whether the caller is a member.
  dates: string[];
  committees: string[];
  member_count: number;
  mine: boolean;
  // Project Manager picked by Excom ("" when none).
  pm_id: string;
  pm_name: string;
  // general, social, national, international or internal-training; decides the submission schedule.
  kind: string;
  secretary_id: string;
  secretary_name: string;
  treasurer_id: string;
  treasurer_name: string;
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

export type CommitteeRole = "coordinator" | "staff";
export interface CommitteeMember { userId: string; fullname: string; role: CommitteeRole }
export interface Committee { committeeId: string; eventId: string; name: string; members: CommitteeMember[] }
export interface DirectoryPerson { userId: string; fullname: string; label?: string }
