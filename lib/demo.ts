// Demo helpers: typed access to the dummy JSON in data/demo.
// Replace these with real API calls once the backend is ready.
import orgJson from "@/data/demo/org.json";
import permissionsJson from "@/data/demo/permissions.json";
import rolesJson from "@/data/demo/roles.json";
import usersJson from "@/data/demo/users.json";
import eventsJson from "@/data/demo/events.json";
import ticketsJson from "@/data/demo/tickets.json";
import dashboardJson from "@/data/demo/dashboard.json";
import scopesJson from "@/data/demo/scopes.json";
import websiteJson from "@/data/demo/website.json";
import todosJson from "@/data/demo/todos.json";
import paperJson from "@/data/demo/paperworks.json";
import timelineJson from "@/data/demo/timeline.json";
import holidaysJson from "@/data/demo/holidays.json";
import birthdaysJson from "@/data/demo/birthdays.json";
import schedulesJson from "@/data/demo/schedules.json";

export type DemoRole = { id: string; name: string; builtIn?: boolean; fixed: boolean; members: number; permissions: string[] };
export type DemoUser = { id: string; name: string; email: string; role: string; team: string | null; phone?: string; division?: string };
export type EventKind = "general" | "social" | "national" | "international" | "internal-training";
export const EVENT_KIND: Record<EventKind, string> = { general: "General event", social: "Social event (ComServ hours)", national: "National event", international: "International event", "internal-training": "Internal training" };
export type EventStatus = "coming-soon" | "on-going" | "finished" | "cancelled";
export type DemoEvent = { id: string; title: string; start: string; end: string; status: EventStatus; pm: string; pmId?: string; kind: EventKind; leadership: { pm: string; secretary: string; treasurer: string }; members: number; mine: boolean; teams: string[]; about: string };
export type TicketStatus = "pending" | "revision" | "completed" | "failed";
export type ThreadMessage = { from: string; label: string; ago: string; avatar: string; text: string; decision?: string; attach?: string };
export type DemoTicket = { id: string; title: string; type: string; kind: string; eventId: string | null; division: string; owner: string; status: TicketStatus; deadline: string | null; updated: string; inList?: boolean; sendTo?: string | null; createdBy?: string; description: string; files: { name: string; size: string }[]; created: string; thread: ThreadMessage[] };
export type Scope = { id: string; group: string; name: string; label: string; guidelineTitle: string; guidelines: { title: string; updated: string }[]; templates: { name: string; updated: string }[]; stats?: { members: number; templates: number }; sections: { title: string; lines: string[] }[]; editLines: string[] };
export type Article = (typeof websiteJson.articles)[number];
export type PublicEvent = (typeof websiteJson.publicEvents)[number];
export type Feedback = (typeof websiteJson.feedbacks)[number];

export const org = orgJson;
export const permissionGroups = permissionsJson.groups;
export const seed = {
  roles: rolesJson.roles as DemoRole[],
  users: usersJson.users as DemoUser[],
  events: eventsJson.events as DemoEvent[],
  eventTeams: eventsJson.eventTeams as Record<string, { members: string[] }>,
  tickets: ticketsJson.tickets as DemoTicket[],
  dashboard: dashboardJson,
  scopes: scopesJson.scopes as Scope[],
  website: websiteJson,
};

export const SESSION_KEY = "bssc_demo_user";

export function demoLogin(email: string): DemoUser | null {
  const u = seed.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u) return null;
  try { localStorage.setItem(SESSION_KEY, u.id); } catch {}
  return u;
}

export function hasPermission(role: DemoRole | undefined, perm: string) {
  if (!role) return false;
  return role.permissions.includes("*") || role.permissions.includes(perm);
}

export function canSeeDivision(role: DemoRole | undefined, slug: string) {
  if (hasPermission(role, `division.view:${slug}`)) return true;
  const d = org.divisions.find((x) => x.slug === slug);
  return !!d?.subdivisions.some((s) => hasPermission(role, `subdivision.view:${slug}/${s.slug}`));
}

export function canSeeSubdivision(role: DemoRole | undefined, div: string, sub: string) {
  return hasPermission(role, `division.view:${div}`) || hasPermission(role, `subdivision.view:${div}/${sub}`);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function fmtDate(iso: string, withYear = true) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}${withYear ? ` ${y}` : ""}`;
}
export function fmtRange(start: string, end: string) {
  if (start === end) return fmtDate(start);
  const [y1, m1, d1] = start.split("-").map(Number);
  const [y2, m2, d2] = end.split("-").map(Number);
  if (y1 === y2 && m1 === m2) return `${d1} to ${d2} ${MONTHS[m1 - 1]} ${y1}`;
  return `${fmtDate(start)} to ${fmtDate(end)}`;
}

export const eventStatusLabel: Record<EventStatus, string> = { "coming-soon": "Coming Soon", "on-going": "On Going", finished: "Finished", cancelled: "Cancelled" };
export const ticketStatusLabel: Record<TicketStatus, string> = { pending: "Pending", revision: "Revision", completed: "Completed", failed: "Failed" };

export type TeamMember = { name: string; role: string; userId?: string };
export const TEAM_ROLES = ["Coordinator", "Staff"];
export type TodoStatus = "todo" | "progress" | "done";
export const TODO_STATUS: { key: TodoStatus; label: string }[] = [{ key: "todo", label: "To do" }, { key: "progress", label: "In progress" }, { key: "done", label: "Done" }];
export type Todo = { id: string; text: string; status: TodoStatus; source: "default" | "pm" | "member"; by: string; assignee?: string };
export const todoSeed = todosJson;

// Event divisions (committee structure): slug -> name and the EXCOM Event member who oversees it (PIC Division).
export const TEAM_NAME: Record<string, string> = { "event-spk": "Event & SPK", "pubdoc-and": "Pubdoc & AnD", "partnership-kr": "Partnership & KR" };
export const TEAM_PIC: Record<string, "pm" | "secretary" | "treasurer"> = { "event-spk": "pm", "pubdoc-and": "treasurer", "partnership-kr": "secretary" };
export const PIC_LABEL = { pm: "Project Manager", secretary: "Secretary", treasurer: "Treasurer" } as const;

export const paperworks = paperJson;
export const timeline = timelineJson as unknown as {
  proposal: Record<string, { t: number; a: string; by: "team" | "excom" | "external" }[]>;
  report: Record<string, { t: number; a: string; by: "team" | "excom" | "external" }[]>;
  publication: { t: number; a: string; by: "team" | "excom" | "external" }[];
  venue: { t: number; a: string; by: "team" | "excom" | "external" }[];
};
// Count n working days from an ISO date (negative = before). Sundays and national holidays are skipped.
export function shiftWorkdays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const step = n < 0 ? -1 : 1;
  let left = Math.abs(n);
  while (left > 0) {
    dt.setUTCDate(dt.getUTCDate() + step);
    const key = dt.toISOString().slice(0, 10);
    if (dt.getUTCDay() !== 0 && !holidaysJson.dates.includes(key)) left--;
  }
  return dt.toISOString().slice(0, 10);
}
export const holidayNote = holidaysJson.note;

export type DemoBirthday = {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  division: string;
  subdivision: string;
  role: string;
};

export type UpcomingBirthday = DemoBirthday & {
  nextDate: string; // YYYY-MM-DD for the upcoming occurrence
  daysUntil: number;
};

export type DemoSchedule = {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  location: string;
  division: string;
  category: string;
  description: string;
};

export const birthdays = birthdaysJson.birthdays as DemoBirthday[];
export const schedules = schedulesJson.schedules as DemoSchedule[];

const pad2 = (n: number) => String(n).padStart(2, "0");

export function getUpcomingBirthdays(windowDays = 30, refDate = new Date()): UpcomingBirthday[] {
  const todayUTC = Date.UTC(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  const y = refDate.getFullYear();

  return birthdays
    .map((b) => {
      const [, mStr, dStr] = b.date.split("-");
      const m = Number(mStr);
      const d = Number(dStr);
      let targetYear = y;
      let targetUTC = Date.UTC(targetYear, m - 1, d);
      if (targetUTC < todayUTC) {
        targetYear = y + 1;
        targetUTC = Date.UTC(targetYear, m - 1, d);
      }
      const daysUntil = Math.round((targetUTC - todayUTC) / 86400000);
      return {
        ...b,
        nextDate: `${targetYear}-${pad2(m)}-${pad2(d)}`,
        daysUntil,
      };
    })
    .filter((b) => b.daysUntil <= windowDays)
    .sort((a, b) => a.daysUntil - b.daysUntil);
}

export function getBirthdaysInMonth(year: number, monthIndex: number): { date: string; birthday: DemoBirthday }[] {
  const m = monthIndex + 1;
  return birthdays
    .filter((b) => Number(b.date.split("-")[1]) === m)
    .map((b) => {
      const day = b.date.split("-")[2];
      return { date: `${year}-${pad2(m)}-${day}`, birthday: b };
    });
}
