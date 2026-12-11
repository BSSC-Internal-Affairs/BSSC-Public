"use client";

import { useCallback, useEffect, useState } from "react";
import { getUnits, Unit } from "@/service/library.service";

const REFRESH_MS = 30_000;

// Numbers come from the API and refresh every 30 seconds and whenever the tab gets focus back.
export function useUnits() {
  const [units, setUnits] = useState<Unit[] | null>(null);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(
    () => getUnits().then((u) => { setUnits(u); setFailed(false); }).catch(() => setFailed(true)),
    [],
  );
  useEffect(() => {
    void reload();
    const timer = setInterval(() => { if (!document.hidden) void reload(); }, REFRESH_MS);
    const onFocus = () => { void reload(); };
    window.addEventListener("focus", onFocus);
    return () => { clearInterval(timer); window.removeEventListener("focus", onFocus); };
  }, [reload]);

  return { units, failed, loading: !units && !failed, find: (id: string) => units?.find((u) => u.id === id), reload };
}
