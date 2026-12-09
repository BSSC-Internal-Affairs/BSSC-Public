"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { fmtDate } from "@/lib/demo";
import { Btn, inputCls } from "@/components/protected/demo/ui";

const dayNum = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d) / 86400000; };
const fromNum = (n: number) => new Date(n * 86400000).toISOString().slice(0, 10);
const MAX = 60;

// Pick several event days, not necessarily consecutive: add single days or a range, remove with the x.
export function DateListPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [one, setOne] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const sorted = [...value].sort();
  const merge = (add: string[]) => onChange(Array.from(new Set([...value, ...add])).sort().slice(0, MAX));

  function addRange() {
    if (!from) return;
    const end = to && to >= from ? to : from;
    const days: string[] = [];
    for (let n = dayNum(from); n <= dayNum(end) && days.length < MAX; n++) days.push(fromNum(n));
    merge(days);
    setFrom(""); setTo("");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-xs text-slate-500">Add a day
          <input type="date" className={`${inputCls} w-44`} value={one} onChange={(e) => setOne(e.target.value)} />
        </label>
        <Btn type="button" disabled={!one} onClick={() => { merge([one]); setOne(""); }}>Add day</Btn>
        <span className="mx-2 h-8 w-px bg-slate-200" />
        <label className="flex flex-col gap-1 text-xs text-slate-500">Add a range
          <span className="flex gap-1.5">
            <input type="date" aria-label="Range start" className={`${inputCls} w-40`} value={from} onChange={(e) => setFrom(e.target.value)} />
            <input type="date" aria-label="Range end" className={`${inputCls} w-40`} value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          </span>
        </label>
        <Btn type="button" disabled={!from} onClick={addRange}>Add range</Btn>
      </div>
      <div className="flex flex-wrap gap-2">
        {sorted.map((d) => (
          <span key={d} className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EEF9] px-3 py-1 text-[13px] font-medium text-bssc-purple">
            {fmtDate(d)}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== d))} aria-label={`Remove ${d}`} className="text-bssc-purple/60 hover:text-red-600"><X className="size-3.5" /></button>
          </span>
        ))}
        {!sorted.length && <span className="text-sm text-slate-400">No days picked yet. Days do not have to be consecutive.</span>}
      </div>
    </div>
  );
}
