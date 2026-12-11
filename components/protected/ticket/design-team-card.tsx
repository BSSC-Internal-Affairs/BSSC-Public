"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { PersonSelect } from "@/components/protected/demo/person-select";
import { Avatar, Card, CardHeadRow } from "@/components/protected/demo/ui";
import { DesignTeam, getDesignTeam, requestError, setDesignMember } from "@/service/request.service";

// Team Design Revision on the External Affairs dashboard. EXCOM and the External Manager or Vice Manager pick the members.
export function DesignTeamCard() {
  const [team, setTeam] = useState<DesignTeam | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => getDesignTeam().then(setTeam);

  useEffect(() => { load().catch((e) => setError(requestError(e, "Could not load Team Design Revision."))); }, []);

  const change = async (userId: string, member: boolean) => {
    if (busy || !userId) return;
    setBusy(true);
    setError("");
    try { await setDesignMember(userId, member); await load(); }
    catch (e) { setError(requestError(e, "Could not save the change.")); }
    finally { setBusy(false); }
  };

  // Only team members and whoever manages the team see it.
  if (!team || !(team.member || team.canManage)) return null;
  return (
    <Card>
      <CardHeadRow title="Team Design Revision" />
      <p className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
        Reviews the Pubdoc & AnD designs. Only External Affairs members can join.{team && !team.canManage ? " EXCOM or the External Affairs Manager or Vice Manager chooses them." : ""}
      </p>
      {team?.members.map((m) => (
        <div key={m.userId} className="flex items-center gap-3 border-t border-slate-200 px-5 py-3">
          <Avatar name={m.fullname} size={32} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-slate-900">{m.fullname}</div>
            <div className="text-xs text-slate-500">{m.label}</div>
          </div>
          {team.canManage && (
            <button type="button" disabled={busy} aria-label={`Remove ${m.fullname}`} onClick={() => void change(m.userId, false)} className="text-slate-300 hover:text-red-600">
              <X className="size-4" />
            </button>
          )}
        </div>
      ))}
      {team && !team.members.length && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-400">No one is assigned yet.</p>}
      {team?.canManage && (
        <div className="border-t border-slate-200 px-5 py-4">
          <PersonSelect value="" onChange={(id) => void change(id, true)} placeholder="Add an External Affairs member"
            options={team.candidates.map((p) => ({ id: p.userId, name: p.fullname, label: `External Affairs / ${p.label}` }))} />
        </div>
      )}
      {!team && !error && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-400">Loading...</p>}
      {error && <p className="border-t border-slate-200 px-5 py-3 text-sm text-red-600" role="alert">{error}</p>}
    </Card>
  );
}
