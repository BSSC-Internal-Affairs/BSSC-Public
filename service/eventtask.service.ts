import { api } from "@/lib/utils";
import { shared } from "@/lib/shared-fetch";
import { EventTask, ForwardItem, TaskFile, TaskList, TaskPhase, TaskStatus } from "@/model/eventtask";

const base = (eventId: string) => `/api/event/${eventId}/tasks`;
export const taskFileUrl = (eventId: string, taskId: string, fileId: string) => `${base(eventId)}/${taskId}/files/${fileId}`;

export const MAX_TASK_FILE = 10 * 1024 * 1024;

export function listTasks(eventId: string): Promise<TaskList> {
  return shared(`tasks:${eventId}`, async () => (await api.get(base(eventId))).data);
}

// To-dos of every event the member may see, in one call (the calendar used to ask event by event).
export function listSchedule(): Promise<{ eventId: string; eventName: string; tasks: EventTask[] }[]> {
  return shared("schedule", async () => (await api.get("/api/event-tasks")).data.events);
}

export async function createTask(eventId: string, input: { committeeId: string; phase: TaskPhase; title: string; needsFile: boolean; deadline?: string; target?: string }): Promise<EventTask> {
  return (await api.post(base(eventId), input)).data;
}

export async function updateTask(eventId: string, taskId: string, patch: { status?: TaskStatus; title?: string; optional?: boolean }): Promise<EventTask> {
  return (await api.patch(`${base(eventId)}/${taskId}`, patch)).data;
}

export async function deleteTask(eventId: string, taskId: string): Promise<void> {
  await api.delete(`${base(eventId)}/${taskId}`);
}

export async function uploadTaskFile(eventId: string, taskId: string, file: File): Promise<TaskFile> {
  const body = new FormData();
  body.append("file", file);
  return (await api.post(`${base(eventId)}/${taskId}/files`, body, { headers: { "Content-Type": "multipart/form-data" } })).data;
}

export async function addTaskLink(eventId: string, taskId: string, input: { name: string; url: string }): Promise<TaskFile> {
  return (await api.post(`${base(eventId)}/${taskId}/links`, input)).data;
}

export async function removeTaskFile(eventId: string, taskId: string, fileId: string): Promise<void> {
  await api.delete(taskFileUrl(eventId, taskId, fileId));
}

export async function downloadTaskFile(eventId: string, taskId: string, file: TaskFile): Promise<void> {
  const res = await api.get(taskFileUrl(eventId, taskId, file.id), { responseType: "blob" });
  const url = URL.createObjectURL(res.data as Blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// Creates an event ticket to EXCOM with the group's documents attached and submits it.
export async function sendToExcom(eventId: string, taskId: string, input: { title: string; message: string }): Promise<{ ticketId: string }> {
  return (await api.post(`${base(eventId)}/${taskId}/send`, input)).data;
}

// EXCOM only: documents to forward to SSO BSQ across active events.
export function listForwards(): Promise<ForwardItem[]> {
  return shared("forwards", async () => (await api.get("/api/event-forwards")).data);
}
