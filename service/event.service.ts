// Create Event

import { api } from "@/lib/utils";
import { shared } from "@/lib/shared-fetch";
import { Event, EventListResponse } from "@/model/event";

export async function createEvent(event_name: string): Promise<Event> {
  const res = await api.post("/api/event", { eventName: event_name });
  return res.data;
}

export async function getEvents(
  page: number,
  limit: number,
): Promise<EventListResponse> {
  const res = await api.get(`/api/event?page=${page}&limit=${limit}`);

  const data: EventListResponse = {
    events: res.data,
    total_count: res.headers["x-total-count"],
  };

  return data;
}

export async function getEventById(eventId: string): Promise<Event | null> {
  const res = await api.get(`/api/event/${eventId}`);

  if (res.status === 404) {
    return null;
  }

  return res.data;
}

// --- Update, committees, members (backend /api/event/*) ---
import { Committee, CommitteeRole, DirectoryPerson } from "@/model/event";

export type EventPatch = { eventName?: string; dates?: string[]; statusId?: number; pmId?: string; kind?: string };

export async function createEventFull(input: { eventName: string; dates: string[]; pmId?: string; kind?: string }): Promise<Event> {
  const res = await api.post("/api/event", input);
  return res.data;
}

// Secretary & Treasurer: allowed for Excom and for the event's PM.
export async function setLeadership(eventId: string, input: { secretaryId: string; treasurerId: string }): Promise<Event> {
  const res = await api.put(`/api/event/${eventId}/leadership`, input);
  return res.data;
}

export async function deleteEvent(eventId: string): Promise<void> {
  await api.delete(`/api/event/${eventId}`);
}

export async function updateEvent(eventId: string, patch: EventPatch): Promise<Event> {
  const res = await api.patch(`/api/event/${eventId}`, patch);
  return res.data;
}

export async function fetchEvent(eventId: string): Promise<Event> {
  const res = await api.get(`/api/event/${eventId}`);
  return res.data;
}

export function listAllEvents(): Promise<Event[]> {
  return shared("events", async () => (await api.get("/api/event", { params: { page: 1, limit: 100 } })).data);
}

export async function listCommittees(eventId: string): Promise<Committee[]> {
  const res = await api.get(`/api/event/${eventId}/committees`);
  return res.data;
}

export async function createCommittee(eventId: string, name: string): Promise<Committee> {
  const res = await api.post(`/api/event/${eventId}/committees`, { name });
  return res.data;
}

export async function putCommitteeMember(eventId: string, committeeId: string, userId: string, role: CommitteeRole): Promise<void> {
  await api.put(`/api/event/${eventId}/committees/${committeeId}/members/${userId}`, { role });
}

export async function deleteCommitteeMember(eventId: string, committeeId: string, userId: string): Promise<void> {
  await api.delete(`/api/event/${eventId}/committees/${committeeId}/members/${userId}`);
}

export function listDirectory(): Promise<DirectoryPerson[]> {
  return shared("directory", async () => (await api.get("/api/directory")).data);
}
