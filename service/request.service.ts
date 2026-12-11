import { isAxiosError } from "axios";
import { api } from "@/lib/utils";
import { shared } from "@/lib/shared-fetch";
import {
  CreateRequestInput, RequestDecision, RequestFile, RequestPage, RequestQuery, RequestView,
} from "@/model/request";

// The API answers errors as {"error": "<message>"}.
export function requestError(e: unknown, fallback = "Terjadi kesalahan, coba lagi."): string {
  if (isAxiosError(e)) {
    const msg = (e.response?.data as { error?: string } | undefined)?.error;
    if (msg) return msg;
    if (!e.response) return "Tidak bisa menghubungi server.";
  }
  return fallback;
}

export type RequestSettings = { discordGeneral: boolean; discordEvent: boolean };

export async function getRequestSettings(): Promise<RequestSettings> {
  const res = await api.get("/api/requests/settings");
  return res.data;
}

export async function updateRequestSettings(patch: Partial<RequestSettings>): Promise<RequestSettings> {
  const res = await api.put("/api/requests/settings", patch);
  return res.data;
}

export type RequestActivity = {
  id: number; ticketId: string; ticketTitle: string; ticketKind: "general" | "event";
  ticketStatus: string; kind: "comment" | "submit" | "revision" | "approve" | "reject";
  authorName: string; authorLabel: string; body: string; createdAt: string;
};

export function listActivity(limit = 15): Promise<RequestActivity[]> {
  return shared(`activity:${limit}`, async () => (await api.get("/api/requests/activity", { params: { limit } })).data.items);
}

export type DesignPerson = { userId: string; fullname: string; label: string };
export type DesignTeam = { member: boolean; canManage: boolean; members: DesignPerson[]; candidates: DesignPerson[] };

export type RequestOverview = {
  counts: RequestPage["counts"];
  review: RequestPage["items"];
  mine: RequestPage["items"];
  design: { member: boolean; canManage: boolean };
};

// Everything the dashboard shell needs in one call: ticket counts, review queue, my tickets, design-team flags.
export function getOverview(): Promise<RequestOverview> {
  return shared("overview", async () => (await api.get("/api/requests/overview")).data);
}

export function getDesignTeam(): Promise<DesignTeam> {
  return shared("design-team", async () => (await api.get("/api/design-team")).data);
}

export async function setDesignMember(userId: string, member: boolean): Promise<void> {
  await api[member ? "put" : "delete"](`/api/design-team/${userId}`);
}

export function listRequests(q: RequestQuery): Promise<RequestPage> {
  return shared(`requests:${JSON.stringify(q)}`, async () => (await api.get("/api/requests", { params: q })).data);
}

export async function getRequest(id: string): Promise<RequestView> {
  const res = await api.get(`/api/requests/${id}`);
  return res.data;
}

export async function createRequest(input: CreateRequestInput): Promise<RequestView> {
  const res = await api.post("/api/requests", input);
  return res.data;
}

export async function updateRequest(id: string, patch: { title?: string; description?: string; type?: string; deadline?: string }): Promise<RequestView> {
  const res = await api.patch(`/api/requests/${id}`, patch);
  return res.data;
}

export async function submitRequest(id: string, message = ""): Promise<RequestView> {
  const res = await api.post(`/api/requests/${id}/submit`, { message });
  return res.data;
}

export async function commentRequest(id: string, message: string): Promise<RequestView> {
  const res = await api.post(`/api/requests/${id}/comments`, { message });
  return res.data;
}

export async function reviewRequest(id: string, decision: RequestDecision, note: string): Promise<RequestView> {
  const res = await api.post(`/api/requests/${id}/review`, { decision, note });
  return res.data;
}

export async function uploadRequestFile(id: string, file: File): Promise<RequestFile> {
  const body = new FormData();
  body.append("file", file);
  // Let the browser set the multipart boundary.
  const res = await api.post(`/api/requests/${id}/files`, body, { headers: { "Content-Type": "multipart/form-data" } });
  return res.data;
}

// Draft only: deletes the ticket and its files. A linked event step can be sent again afterwards.
export async function deleteRequest(id: string): Promise<void> {
  await api.delete(`/api/requests/${id}`);
}

export async function removeRequestFile(id: string, fileId: string): Promise<void> {
  await api.delete(`/api/requests/${id}/files/${fileId}`);
}

// Files need the bearer token, so they are fetched as a blob and saved from memory.
export async function downloadRequestFile(id: string, file: RequestFile): Promise<void> {
  const res = await api.get(`/api/requests/${id}/files/${file.id}`, { responseType: "blob" });
  const url = URL.createObjectURL(res.data as Blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
