"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/protected/demo/ui";
import { cn } from "@/lib/utils";
import { RequestSettings, getRequestSettings, requestError, updateRequestSettings } from "@/service/request.service";

function Toggle({ on, disabled, label, hint, onChange }: { on: boolean; disabled: boolean; label: string; hint: string; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-6">
      <div>
        <div className="text-sm font-medium text-slate-900">{label}</div>
        <div className="text-xs text-slate-500">{hint}</div>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
        className={cn("relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-60", on ? "bg-bssc-purple" : "bg-slate-300")}>
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white transition-all", on ? "left-[22px]" : "left-0.5")} />
      </button>
    </div>
  );
}

// Excom only (ticket.settings): switch the Discord webhook per ticket type on or off.
export function DiscordSettings() {
  const [s, setS] = useState<RequestSettings | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => { getRequestSettings().then(setS).catch((e) => setErr(requestError(e))); }, []);

  async function set(patch: Partial<RequestSettings>) {
    setBusy(true);
    setErr("");
    try { setS(await updateRequestSettings(patch)); } catch (e) { setErr(requestError(e)); } finally { setBusy(false); }
  }

  return (
    <Card className="flex flex-col gap-4 p-5">
      <h2 className="text-base font-semibold text-slate-900">Discord notifications</h2>
      {s && (
        <>
          <Toggle on={s.discordGeneral} disabled={busy} label="General tickets" hint="Post an embed to Discord whenever a general ticket is sent." onChange={(v) => void set({ discordGeneral: v })} />
          <Toggle on={s.discordEvent} disabled={busy} label="Event tickets" hint="Post an embed to Discord whenever an event ticket is sent." onChange={(v) => void set({ discordEvent: v })} />
        </>
      )}
      {!s && !err && <p className="text-sm text-slate-500">Loading...</p>}
      {err && <p className="text-sm text-red-600" role="alert">{err}</p>}
    </Card>
  );
}
