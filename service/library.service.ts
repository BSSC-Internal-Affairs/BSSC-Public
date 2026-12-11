import { api } from "@/lib/utils";

export type TemplateFile = { id: string; name: string; size: number; updatedAt: string };
export type LibraryScope = {
  id: string;
  canManage: boolean;
  guideline: { body: string; updatedAt: string } | null;
  templates: TemplateFile[];
};

// Only the scopes the signed-in member may read are returned.
export async function getLibrary(): Promise<LibraryScope[]> {
  return (await api.get("/api/library")).data.scopes;
}

export async function saveGuideline(scope: string, body: string): Promise<void> {
  await api.put("/api/library/guideline", { scope, body });
}

const multipart = (file: File) => {
  const body = new FormData();
  body.append("file", file);
  return body;
};
// Let the browser set the multipart boundary.
const asForm = { headers: { "Content-Type": "multipart/form-data" } };

export async function addTemplate(scope: string, file: File): Promise<void> {
  await api.post("/api/library/templates", multipart(file), { ...asForm, params: { scope } });
}

export async function replaceTemplate(id: string, file: File): Promise<void> {
  await api.put(`/api/library/templates/${id}`, multipart(file), asForm);
}

export async function deleteTemplate(id: string): Promise<void> {
  await api.delete(`/api/library/templates/${id}`);
}

// Files need the bearer token, so they are fetched as a blob and saved from memory.
export async function downloadTemplate(file: TemplateFile): Promise<void> {
  const res = await api.get(`/api/library/templates/${file.id}/file`, { responseType: "blob" });
  const url = URL.createObjectURL(res.data as Blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export type UnitMember = { userId: string; fullname: string; label: string; subdivision: string; manager: boolean };
export type Unit = {
  id: string;
  division: boolean;
  name: string;
  subdivisions: number;
  guidelinePoints: number;
  templates: number;
  memberCount: number;
  members: UnitMember[];
};

// Live numbers and people of every division / sub-division the member may open.
export async function getUnits(): Promise<Unit[]> {
  return (await api.get("/api/library/units")).data.units;
}

export type BirthdayRow = { id: string; name: string; division: string; subdivision: string; role: string; month: number; day: number };

// Birthdays of External Affairs members (month and day only). `allowed` is false for people who may not see them
// (only Excom and holders of an External role can).
export async function getBirthdays(): Promise<{ allowed: boolean; birthdays: BirthdayRow[] }> {
  const data = (await api.get("/api/library/birthdays")).data;
  return { allowed: !!data.allowed, birthdays: data.birthdays ?? [] };
}
