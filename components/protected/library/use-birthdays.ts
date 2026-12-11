"use client";

import { useEffect, useState } from "react";
import { apiErrorMessage } from "@/lib/api-error";
import type { DemoBirthday } from "@/lib/demo";
import { getBirthdays } from "@/service/library.service";

const REFRESH_MS = 60_000;

// Birthdays of External Affairs members from the API (only Excom and holders of an External role get them).
// Only month and day are known here; the year is a placeholder. `error` is set when the API fails, so an empty list
// is never mistaken for "nobody has a birthday".
export function useBirthdayState(enabled = true): { list: DemoBirthday[]; allowed: boolean; error: string } {
  const [state, setState] = useState<{ list: DemoBirthday[]; allowed: boolean; error: string }>({ list: [], allowed: false, error: "" });
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    const load = () => getBirthdays()
      .then(({ allowed, birthdays }) => {
        if (!live) return;
        setState({
          allowed, error: "",
          list: birthdays.map((b) => ({ ...b, date: `2000-${String(b.month).padStart(2, "0")}-${String(b.day).padStart(2, "0")}` })),
        });
      })
      .catch((e) => { if (live) setState((s) => ({ ...s, error: apiErrorMessage(e, "Could not load the birthdays.") })); });
    void load();
    const timer = setInterval(() => { if (!document.hidden) void load(); }, REFRESH_MS);
    // A birth date just filled in on the member data page shows up as soon as this page is focused again.
    const onVisible = () => { if (!document.hidden) void load(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { live = false; clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [enabled]);
  return enabled ? state : { list: [], allowed: false, error: "" };
}

export function useBirthdays(enabled = true): DemoBirthday[] {
  return useBirthdayState(enabled).list;
}
