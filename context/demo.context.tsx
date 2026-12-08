"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  Article, DemoEvent, DemoRole, DemoTicket, DemoUser, Feedback, TeamMember, Todo, PublicEvent, Scope,
  SESSION_KEY, todoSeed, canSeeDivision, canSeeSubdivision, hasPermission, seed,
} from "@/lib/demo";

type Site = typeof seed.website;

type DemoContextValue = {
  ready: boolean;
  user: DemoUser | null;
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
  setScopes: React.Dispatch<React.SetStateAction<Scope[]>>;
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
  const [userId, setUserId] = useState<string | null>(null);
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
  const [scopes, setScopes] = useState(seed.scopes);
  const [articles, setArticles] = useState(seed.website.articles);
  const [publicEvents, setPublicEvents] = useState(seed.website.publicEvents);
  const [feedbacks, setFeedbacks] = useState(seed.website.feedbacks);
  const [gallery, setGallery] = useState(seed.website.gallery);
  const [achievements, setAchievements] = useState(seed.website.achievements);
  const [siteStats, setSiteStats] = useState(seed.website.siteStats);
  const [comments, setComments] = useState(seed.website.comments);

  useEffect(() => {
    try { setUserId(localStorage.getItem(SESSION_KEY)); } catch {}
    setReady(true);
  }, []);

  const createEvent = (e: DemoEvent) => {
    setEvents((p) => [e, ...p]);
    setTeamMembers((p) => ({ ...p, ...Object.fromEntries(e.teams.map((t) => [`${e.id}:${t}`, []])) }));
    setTodos((p) => ({ ...p, ...seedTodos(e) }));
  };

  const logout = useCallback(() => {
    try { localStorage.removeItem(SESSION_KEY); } catch {}
    setUserId(null);
  }, []);

  const value = useMemo<DemoContextValue>(() => {
    const user = users.find((u) => u.id === userId) ?? null;
    const role = roles.find((r) => r.id === user?.role);
    return {
      ready, user, role, logout, createEvent, flags, setFlag, users, setUsers, teamMembers, setTeamMembers, todos, setTodos,
      can: (p) => hasPermission(role, p),
      canDivision: (s) => canSeeDivision(role, s),
      canSubdivision: (d, s) => canSeeSubdivision(role, d, s),
      tickets, setTickets, events, setEvents, roles, setRoles, scopes, setScopes,
      articles, setArticles, publicEvents, setPublicEvents, feedbacks, setFeedbacks,
      gallery, setGallery, achievements, setAchievements, siteStats, setSiteStats, comments, setComments,
    };
  }, [ready, userId, flags, users, teamMembers, todos, roles, tickets, events, scopes, articles, publicEvents, feedbacks, gallery, achievements, siteStats, comments, logout]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDemo() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useDemo must be used inside DemoProvider");
  return c;
}
