import { api } from "@/lib/utils";

export type FeedbackItem = { id: number; name: string; email: string; message: string; read: boolean; createdAt: string };
export type FeedbackPage = { items: FeedbackItem[]; total: number; unread: number };

// Who may open the inbox: EXCOM, Manager / Vice Manager of External Affairs, Partnership.
export async function canReadFeedback(): Promise<boolean> {
  try {
    return (await api.get("/api/feedback/access")).data.canRead === true;
  } catch {
    return false;
  }
}

export async function listFeedback(q: { unread?: boolean; page?: number; limit?: number }): Promise<FeedbackPage> {
  return (await api.get("/api/feedback", { params: { unread: q.unread ? true : undefined, page: q.page, limit: q.limit } })).data;
}

export async function markFeedbackRead(id: number): Promise<void> {
  await api.post(`/api/feedback/${id}/read`);
}

export async function deleteFeedback(id: number): Promise<void> {
  await api.delete(`/api/feedback/${id}`);
}
