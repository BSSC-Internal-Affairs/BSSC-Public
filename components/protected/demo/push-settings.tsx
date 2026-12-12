"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Btn, Card } from "@/components/protected/demo/ui";
import { PushState, disablePush, enablePush, pushState, sendTestPush } from "@/lib/push";

// Profile card: turn notifications on for this browser or phone. Each device is turned on separately.
export function PushSettings() {
  const [state, setState] = useState<PushState | "loading">("loading");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => { void pushState().then(setState).catch(() => setState("unsupported")); }, []);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setNote("");
    try { await fn(); setState(await pushState()); }
    catch (e) { setNote(e instanceof Error ? e.message : "Something went wrong."); setState(await pushState().catch(() => "unsupported" as const)); }
    finally { setBusy(false); }
  }

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="mb-1 flex items-center gap-2 text-base font-semibold text-slate-900"><Bell className="size-4" />Notifications on this device</h2>
      <p className="mb-4 text-sm text-slate-500">Get a pop-up for new tickets to review, updates on your tickets and new feedback, even when the website is closed. Turn it on for each device you use.</p>
      {state === "loading" && <p className="text-sm text-slate-400">Checking...</p>}
      {state === "unsupported" && <p className="text-sm text-slate-500">This browser cannot show notifications. On iPhone, add the website to your Home Screen first (Share, then Add to Home Screen) and open it from there.</p>}
      {state === "denied" && <p className="text-sm text-slate-500">Notifications are blocked for this site. Allow them in your browser settings, then reload this page.</p>}
      {(state === "off" || state === "on") && (
        <div className="flex flex-wrap items-center gap-2">
          {state === "off" ? (
            <Btn variant="primary" disabled={busy} onClick={() => void run(enablePush)}>{busy ? "Turning on..." : "Turn on notifications"}</Btn>
          ) : (
            <>
              <span className="text-sm font-medium text-[#587012]">On for this device</span>
              <Btn disabled={busy} onClick={() => void run(sendTestPush)}>Send a test</Btn>
              <Btn disabled={busy} onClick={() => void run(disablePush)}>Turn off</Btn>
            </>
          )}
        </div>
      )}
      {note && <p className="mt-3 text-sm text-red-600" role="alert">{note}</p>}
    </Card>
  );
}
