import { api } from "@/lib/utils";
import type { DayOf, StationForm } from "@/model/dayof";

const base = (eventId: string) => `/api/event/${eventId}/dayof`;

export async function getDayOf(eventId: string): Promise<DayOf> {
  return (await api.get(base(eventId))).data;
}
export async function createStation(eventId: string, f: StationForm): Promise<void> {
  await api.post(`${base(eventId)}/stations`, f);
}
export async function updateStation(eventId: string, id: string, f: Partial<StationForm>): Promise<void> {
  await api.patch(`${base(eventId)}/stations/${id}`, f);
}
export async function deleteStation(eventId: string, id: string): Promise<void> {
  await api.delete(`${base(eventId)}/stations/${id}`);
}
export async function createSlot(eventId: string, stationId: string, s: { role: string; needed: number; description?: string; source: string }): Promise<void> {
  await api.post(`${base(eventId)}/stations/${stationId}/slots`, s);
}
export async function deleteSlot(eventId: string, id: string): Promise<void> {
  await api.delete(`${base(eventId)}/slots/${id}`);
}
export async function assign(eventId: string, slotId: string, who: { userId?: string; volunteerId?: string; force?: boolean }): Promise<void> {
  await api.post(`${base(eventId)}/slots/${slotId}/assignments`, who);
}
export async function setStatus(eventId: string, id: string, status: string): Promise<void> {
  await api.patch(`${base(eventId)}/assignments/${id}`, { status });
}
export async function unassign(eventId: string, id: string): Promise<void> {
  await api.delete(`${base(eventId)}/assignments/${id}`);
}
export async function createVolunteer(eventId: string, v: { name: string; contact: string; notes: string }): Promise<void> {
  await api.post(`${base(eventId)}/volunteers`, v);
}
export async function deleteVolunteer(eventId: string, id: string): Promise<void> {
  await api.delete(`${base(eventId)}/volunteers/${id}`);
}
