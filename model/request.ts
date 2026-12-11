// Ticket pengajuan (general / event) yang dikirim ke Excom atau Manager divisi: /api/requests.

export type RequestStatus = "draft" | "submitted" | "revision" | "approved" | "rejected";
export type RequestKind = "general" | "event";
export type RequestRecipient = "excom" | "manager" | "design-revision";
export type RequestDecision = "approve" | "revision" | "reject";

export type RequestTicket = {
  id: string;
  kind: RequestKind;
  type: string;
  title: string;
  description: string;
  eventId: string;
  eventName: string;
  divisionId: number | null;
  divisionName: string;
  recipient: RequestRecipient;
  status: RequestStatus;
  deadline: string; // YYYY-MM-DD or ""
  creatorName: string;
  reviewerName: string;
  fileCount: number;
  createdAt: string;
  updatedAt: string;
};

export type RequestMessage = {
  id: number;
  authorName: string;
  authorLabel: string;
  kind: "comment" | "submit" | "revision" | "approve" | "reject";
  body: string;
  createdAt: string;
};

export type RequestFile = { id: string; name: string; contentType: string; size: number; messageId: number | null; createdAt: string };

export type RequestView = {
  ticket: RequestTicket;
  messages: RequestMessage[];
  files: RequestFile[];
  access: { owner: boolean; reviewer: boolean };
  // Allowed right now: edit, submit, comment, review.
  actions: string[];
};

export type RequestPage = {
  items: RequestTicket[];
  total: number;
  counts: Partial<Record<RequestStatus, number>>;
};

export type RequestQuery = {
  status?: RequestStatus;
  kind?: RequestKind;
  eventId?: string;
  box?: "mine" | "review";
  recipient?: RequestRecipient;
  q?: string;
  page?: number;
  limit?: number;
};

export type CreateRequestInput = {
  kind: RequestKind;
  type: string;
  title: string;
  description: string;
  eventId?: string;
  recipient: RequestRecipient;
  deadline?: string;
};

export const MAX_FILE_BYTES = 50 * 1024 * 1024;
export const MAX_FILES = 20;
export const FILE_EXTENSIONS = ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "png", "jpg", "jpeg", "webp", "zip", "txt", "csv"];

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  draft: "Draft",
  submitted: "Pending",
  revision: "Revision",
  approved: "Completed",
  rejected: "Failed",
};
