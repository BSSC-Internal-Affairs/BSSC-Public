"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getAccessToken } from "@/lib/token-store";
import { pingApi, API_RETRY_MS } from "@/lib/api-health";
import { apiErrorStatus } from "@/lib/api-error";
import { SessionUser } from "@/model/user";
import { getMyProfile } from "@/service/auth.service";
import { listAllEvents } from "@/service/event.service";
import { EVENT_EXTRAS_KEY, readEventExtras, toDemoEvent } from "@/lib/event-utils";
import { logout as logoutSession, restoreSession } from "@/service/session.service";
import {
  Article, DemoEvent, DemoRole, DemoTicket, DemoUser, Feedback, TeamMember, Todo, PublicEvent, Scope,
  API_CONFIGURED, LEGACY_DEMO_SESSION_KEY, userFromProfile, todoSeed, canSeeDivision, canSeeSubdivision, apiCanDivision, apiCanSubdivision, hasPermission, seed,
} from "@/lib/demo";

type Site = typeof seed.website;

type DemoContextValue = {
  ready: boolean;
  apiDown: boolean;
  // false until the events of the signed-in account have been loaded from the API.
  eventsReady: boolean;
  // true when the last attempt to load the events failed (API down or erroring), so pages can say so instead of showing 404.
  eventsFailed: boolean;
  reloadEvents: () => Promise<void>;
  user: DemoUser | null;
  // Profile and permissions from the real API (null while signed out). Use `has` for API permission keys.
  profile: SessionUser | null;
  has: (permission: string) => boolean;
  role: DemoRole | undefined;
  can: (perm: string) => boolean;
  canDivision: (slug: string) => boolean;
  canSubdivision: (div: string, sub: string) => boolean;
  flags: Record<string, string>;
  setFlag: (key: string, value: string) => void;
  logout: () => void;
  createEvent: (e: DemoEvent) => void;
  todos: Record<string, Todo[]>;
  setTodos: React.Dispatch<React.SetStateAction<Record<string, Todo[]>>>;
  teamMembers: Record<string, TeamMember[]>;
  setTeamMembers: React.Dispatch<React.SetStateAction<Record<string, TeamMember[]>>>;
  users: DemoUser[];
  setUsers: React.Dispatch<React.SetStateAction<DemoUser[]>>;
  tickets: DemoTicket[];
  setTickets: React.Dispatch<React.SetStateAction<DemoTicket[]>>;
  events: DemoEvent[];
  setEvents: React.Dispatch<React.SetStateAction<DemoEvent[]>>;
  roles: DemoRole[];
  setRoles: React.Dispatch<React.SetStateAction<DemoRole[]>>;
  scopes: Scope[];
  articles: Article[];
  setArticles: React.Dispatch<React.SetStateAction<Article[]>>;
  publicEvents: PublicEvent[];
  setPublicEvents: React.Dispatch<React.SetStateAction<PublicEvent[]>>;
  feedbacks: Feedback[];
  setFeedbacks: React.Dispatch<React.SetStateAction<Feedback[]>>;
  gallery: Site["gallery"];
  setGallery: React.Dispatch<React.SetStateAction<Site["gallery"]>>;
  achievements: Site["achievements"];
  setAchievements: React.Dispatch<React.SetStateAction<Site["achievements"]>>;
  siteStats: Site["siteStats"];
  setSiteStats: React.Dispatch<React.SetStateAction<Site["siteStats"]>>;
  comments: Site["comments"];
  setComments: React.Dispatch<React.SetStateAction<Site["comments"]>>;
};

const Ctx = createContext<DemoContextValue | null>(null);

// All state is in memory: a refresh resets the dummy data (the signed-in user is kept).
export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [apiDown, setApiDown] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  // Signed-in account from the real API. Not stored in localStorage:
  // the session lives in the HttpOnly refresh cookie and is restored through /api/auth/refresh.
  const [apiUser, setApiUser] = useState<DemoUser | null>(null);
  const [profile, setProfile] = useState<SessionUser | null>(null);
  // Demo accounts that already sit in a team: Alya coordinates Partnership & KR, Reza coordinates Event & SPK.
  const COORD: Record<string, string> = { "partnership-kr": "u3", "event-spk": "u4" };
  const seedMembers = (e: DemoEvent) => Object.fromEntries(e.teams.map((t) => [`${e.id}:${t}`,
    (seed.eventTeams[t]?.members ?? []).map((name, i) => ({ name, role: i === 0 ? "Coordinator" : "Staff", ...(i === 0 && COORD[t] ? { userId: COORD[t] } : {}) }))]));
  const seedTodos = (e: DemoEvent) => Object.fromEntries(e.teams.map((t) => {
    const d = (todoSeed.defaults as Record<string, string[]>)[t] ?? [];
    const p = (todoSeed.pmSeed as Record<string, string[]>)[t] ?? [];
    return [`${e.id}:${t}`, [
      ...d.map((text, i) => ({ id: `${e.id}-${t}-d${i}`, text, status: (i === 0 ? "done" : i === 1 ? "progress" : "todo") as "done" | "progress" | "todo", source: "default" as const, by: "Event" })),
      ...p.map((text, i) => ({ id: `${e.id}-${t}-p${i}`, text, status: "todo" as const, source: "pm" as const, by: e.pm })),
    ]];
  }));
  const [teamMembers, setTeamMembers] = useState<Record<string, TeamMember[]>>(() => Object.assign({}, ...seed.events.map(seedMembers)));
  const [todos, setTodos] = useState<Record<string, Todo[]>>(() => Object.assign({}, ...seed.events.map(seedTodos)));
  const [flags, setFlags] = useState<Record<string, string>>({ "e1:paper:proposal": "progress", "e1:paper:proposal/tor": "done", "e1:tl:proposal:-50": "done" });
  const setFlag = (key: string, value: string) => setFlags((p) => ({ ...p, [key]: value }));
  const [users, setUsers] = useState(seed.users);
  const [roles, setRoles] = useState(seed.roles);
  const [tickets, setTickets] = useState(seed.tickets);
  const [events, setEvents] = useState(seed.events);
  const scopes = seed.scopes;
  const [articles, setArticles] = useState(seed.website.articles);
  const [publicEvents, setPublicEvents] = useState(seed.website.publicEvents);
  const [feedbacks, setFeedbacks] = useState(seed.website.feedbacks);
  const [gallery, setGallery] = useState(seed.website.gallery);
  const [achievements, setAchievements] = useState(seed.website.achievements);
  const [siteStats, setSiteStats] = useState(seed.website.siteStats);
  const [comments, setComments] = useState(seed.website.comments);

  // Events come from the API once signed in (same ids the ticket API uses). PM, leadership, type and about are not
  // stored by the backend yet, so they are kept per event in this browser. To-dos, members and paperworks stay in memory.
  const [eventsReady, setEventsReady] = useState(false);
  const [eventsFailed, setEventsFailed] = useState(false);
  const loadEvents = useCallback(() => listAllEvents().then((list) => {
    const extras = readEventExtras();
    const mapped = list.map((e) => toDemoEvent(e, extras[e.event_id]));
    setEvents(mapped);
    setTeamMembers((p) => ({ ...Object.assign({}, ...mapped.map((e) => Object.fromEntries(e.teams.map((t) => [`${e.id}:${t}`, []])))), ...p }));
    setTodos((p) => ({ ...Object.assign({}, ...mapped.map(seedTodos)), ...p }));
    setEventsFailed(false);
  }).catch(() => { setEventsFailed(true); }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  []);

  useEffect(() => {
    if (!profile) { setEventsReady(false); return; }
    let cancelled = false;
    void loadEvents().finally(() => { if (!cancelled) setEventsReady(true); });
    return () => { cancelled = true; };
  }, [profile, loadEvents]);

  useEffect(() => {
    if (!profile) return;
    try {
      const cur = readEventExtras();
      for (const e of events) {
        if (e.id.includes("-")) cur[e.id] = { pm: e.pm, pmId: e.pmId, kind: e.kind, about: e.about, leadership: e.leadership, mine: e.mine };
      }
      localStorage.setItem(EVENT_EXTRAS_KEY, JSON.stringify(cur));
    } catch {}
  }, [events, profile]);

  useEffect(() => {
    try { localStorage.removeItem(LEGACY_DEMO_SESSION_KEY); } catch {}
    if (!API_CONFIGURED) { setReady(true); return; }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    (async () => {
      // API unreachable: stay on the "Connecting to API" screen and retry, instead of bouncing to /login.
      if (!(await pingApi())) {
        if (cancelled) return;
        setApiDown(true);
        timer = setTimeout(() => setAttempt((a) => a + 1), API_RETRY_MS);
        return;
      }
      if (cancelled) return;
      setApiDown(false);
      // Right after login the access token is still in memory; after a reload the refresh cookie brings it back.
      try {
        const p = await (getAccessToken() ? getMyProfile() : restoreSession());
        if (!cancelled) { setApiUser(userFromProfile(p)); setProfile(p); }
      } catch (err) {
        // Only a 401 means "not signed in". A network error, 5xx or 429 while restoring must not send people to /login
        // (that was the "refresh sometimes logs me out"): show the connecting screen and try again.
        const status = apiErrorStatus(err);
        if (status !== 401 && status !== 403) {
          if (cancelled) return;
          setApiDown(true);
          timer = setTimeout(() => setAttempt((a) => a + 1), API_RETRY_MS);
          return;
        }
      }
      if (!cancelled) setReady(true);
    })();
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [attempt]);

  const createEvent = (e: DemoEvent) => {
    setEvents((p) => [e, ...p]);
    setTeamMembers((p) => ({ ...p, ...Object.fromEntries(e.teams.map((t) => [`${e.id}:${t}`, []])) }));
    setTodos((p) => ({ ...p, ...seedTodos(e) }));
  };

  const logout = useCallback(() => {
    setUserId(null);
    setApiUser(null);
    setProfile(null);
    if (API_CONFIGURED) void logoutSession();
  }, []);

  const value = useMemo<DemoContextValue>(() => {
    const user = apiUser ?? users.find((u) => u.id === userId) ?? null;
    const role = roles.find((r) => r.id === user?.role);
    return {
      ready, apiDown, eventsReady, eventsFailed, reloadEvents: loadEvents, user, profile, has: (perm) => !!profile?.permissions.includes(perm), role, logout, createEvent, flags, setFlag, users, setUsers, teamMembers, setTeamMembers, todos, setTodos,
      can: (p) => hasPermission(role, p),
      // With a real session the API permissions decide; the demo role only applies without one.
      canDivision: (s) => (profile ? apiCanDivision(profile.permissions, s, { division: profile.division, subdivision: profile.subdivision }) : canSeeDivision(role, s)),
      canSubdivision: (d, s) => (profile ? apiCanSubdivision(profile.permissions, d, s, { division: profile.division, subdivision: profile.subdivision }) : canSeeSubdivision(role, d, s)),
      tickets, setTickets, events, setEvents, roles, setRoles, scopes,
      articles, setArticles, publicEvents, setPublicEvents, feedbacks, setFeedbacks,
      gallery, setGallery, achievements, setAchievements, siteStats, setSiteStats, comments, setComments,
    };
  }, [ready, apiDown, eventsReady, loadEvents, userId, apiUser, profile, flags, users, teamMembers, todos, roles, tickets, events, scopes, articles, publicEvents, feedbacks, gallery, achievements, siteStats, comments, logout]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDemo() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useDemo must be used inside DemoProvider");
  return c;
}
