export type TaskPhase = "before" | "after";
export type TaskStatus = "todo" | "progress" | "done";

export type TaskFile = {
  id: string;
  kind: "file" | "link";
  name: string;
  url?: string;
  contentType: string;
  size: number;
  uploader: string;
  createdAt: string;
};

export type EventTask = {
  id: string;
  committeeId: string | null; // null = event-level submission
  group: string;
  target: string;
  owner: string;
  deadline: string; // YYYY-MM-DD or ""
  approveBy: string;
  // Days from the event day (anchor start/end) when the deadline is relative; null for a fixed date.
  anchor?: string;
  offset?: number | null;
  approveOffset?: number | null;
  // Event-level paperwork: doc = document to prepare, send = ticket to EXCOM, forward = EXCOM sends to SSO BSQ, manual = other step.
  step: "" | "doc" | "send" | "forward" | "manual";
  helpers: string[]; // pm, secretary, treasurer, division:<name>
  requestId: string;
  requestStatus: "" | "draft" | "submitted" | "revision" | "approved" | "rejected";
  canUpdate: boolean;
  phase: TaskPhase;
  title: string;
  optional: boolean;
  needsFile: boolean;
  slots: { label: string; hint: string; placeholder: string; required: boolean }[]; // labelled link fields (forms, QR codes)
  accept: string; // accepted formats, e.g. "Google Docs link, or final .pdf" ("" = any)
  linked: boolean; // shares its files and status with the event paperwork document
  directTo: string; // set for documents the event team emails itself (e.g. "SSO BSQ" for the layout), not through EXCOM
  linkOnly: boolean; // only links are accepted (forms, QR codes), no file upload
  custom: boolean;
  status: TaskStatus;
  files: TaskFile[];
};

// What the caller may do in each committee: update = status + attachments, edit = add/remove to-dos.
export type TaskAccess = {
  manage: boolean;
  pm: boolean;
  event: { update: boolean; edit: boolean };
  committees: Record<string, { update: boolean; edit: boolean }>;
};

export type TaskList = { tasks: EventTask[]; access: TaskAccess };

export type ForwardItem = {
  taskId: string; title: string; group: string; status: TaskStatus;
  target: string; eventId: string; eventName: string; deadline: string; approveBy: string; ready: boolean;
};
