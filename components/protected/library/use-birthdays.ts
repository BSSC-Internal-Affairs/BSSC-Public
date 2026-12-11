"use client";

import { useEffect, useState } from "react";
import type { DemoBirthday } from "@/lib/demo";
import { getBirthdays } from "@/service/library.service";

const REFRESH_MS = 60_000;

// Birthdays of External Affairs members from the API. Only month and day are known here; the year is a placeholder.
export function useBirthdays(enabled = true): DemoBirthday[] {
  const [list, setList] = useState<DemoBirthday[]>([]);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    const load = () => getBirthdays()
      .then((rows) => { if (live) setList(rows.map((b) => ({ ...b, date: `2000-${String(b.month).padStart(2, "0")}-${String(b.day).padStart(2, "0")}` }))); })
      .catch(() => undefined);
    void load();
    const timer = setInterval(() => { if (!document.hidden) void load(); }, REFRESH_MS);
    // A birth date just filled in on the member data page shows up as soon as this page is focused again.
    const onVisible = () => { if (!document.hidden) void load(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { live = false; clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [enabled]);
  return enabled ? list : [];
}
