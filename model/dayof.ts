export type AssignStatus = "assigned" | "confirmed" | "declined" | "checked_in";
export type SlotSource = "member" | "volunteer" | "any";

export interface DayAssignment { id: string; userId?: string | null; volunteerId?: string | null; name: string; contact: string; status: AssignStatus }
export interface DaySlot { id: string; role: string; needed: number; description: string; source: SlotSource; assigned: DayAssignment[] }
export interface DayStation {
  id: string; committeeId: string | null; committeeName: string; name: string; day: string; start: string; end: string;
  location: string; briefing: string; picUserId: string | null; picName: string; canEdit: boolean; canStatus: boolean; slots: DaySlot[];
}
export interface DayVolunteer { id: string; name: string; contact: string; notes: string }
export interface DayPerson { userId: string; name: string; committee: string }
export interface DayOf {
  stations: DayStation[]; volunteers: DayVolunteer[]; people: DayPerson[];
  access: { admin: boolean; committees: Record<string, boolean> };
}
export interface StationForm { committeeId: string; name: string; day: string; start: string; end: string; location: string; briefing: string; picUserId: string }
