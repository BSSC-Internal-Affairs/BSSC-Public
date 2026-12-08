// Create Event

import { api } from "@/lib/utils";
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
