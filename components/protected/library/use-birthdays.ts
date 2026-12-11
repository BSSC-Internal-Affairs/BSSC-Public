"use client";

import { useEffect, useState } from "react";
import { useDemo } from "@/context/demo.context";
import type { DemoBirthday } from "@/lib/demo";
import { getUnits, Unit } from "@/service/library.service";

const REFRESH_MS = 60_000;
type State = { list: DemoBirthday[]; allowed: boolean };

// The birthdays come with the External Affairs unit (the same call as sub-divisions and members), only for Excom and
// holders of an External role. Only month and day are known; the year is a placeholder.
export function birthdaysFromUnit(unit?: Unit): State {
  if (!unit?.birthdaysAllowed) return { list: [], allowed: false };
  return {
    allowed: true,
    list: (unit.birthdays ?? []).map((b) => ({ ...b, date: `2000-${String(b.month).padStart(2, "0")}-${String(b.day).padStart(2, "0")}` })),
  };
}

// Only Excom and holders of the External Affairs role get birthdays; everyone else never asks the API.
// (The API still decides; this only avoids a pointless request.)
export function useCanSeeBirthdays(): boolean {
  const { has, profile } = useDemo();
  if (has("ticket.review_all")) return true;
  return [profile?.role, ...(profile?.extraRoles ?? [])].some((r) => /external|exman|excom/i.test(r ?? ""));
}

// For pages that do not already load the units (the bell, the calendar).
export function useBirthdayState(enabled = true): State & { error: string } {
  const [state, setState] = useState<State>({ list: [], allowed: false });
  const [error, setError] = useState("");
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    const load = () => getUnits()
      .then((units) => { if (live) { setState(birthdaysFromUnit(units.find((u) => u.id === "external-affairs"))); setError(""); } })
      .catch(() => { if (live) setError("Could not load the birthdays."); });
    void load();
    const timer = setInterval(() => { if (!document.hidden) void load(); }, REFRESH_MS);
    const onVisible = () => { if (!document.hidden) void load(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { live = false; clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [enabled]);
  return enabled ? { ...state, error } : { list: [], allowed: false, error: "" };
}

export function useBirthdays(enabled = true): DemoBirthday[] {
  return useBirthdayState(enabled).list;
}
