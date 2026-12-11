"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { inputCls } from "./ui";

// label: where the person sits (division / sub-division), so two people with the same name can be told apart.
export type PersonOption = { id: string; name: string; label?: string };

// Dropdown with a search box: type part of a name to narrow the list. Arrow keys + Enter also work.
export function PersonSelect({ options, value, onChange, placeholder = "Select a person", emptyLabel, disabled, className }: {
  options: PersonOption[]; value: string; onChange: (id: string) => void;
  placeholder?: string; emptyLabel?: string; // emptyLabel adds a "none" row (e.g. "Not assigned")
  disabled?: boolean; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = needle ? options.filter((o) => `${o.name} ${o.label ?? ""}`.toLowerCase().includes(needle)) : options;
    return emptyLabel && !needle ? [{ id: "", name: emptyLabel }, ...list] : list;
  }, [options, q, emptyLabel]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const pick = (id: string) => { onChange(id); setOpen(false); setQ(""); };
  const current = options.find((o) => o.id === value);

  return (
    <div ref={root} className={cn("relative", className)}>
      <button type="button" disabled={disabled} onClick={() => { setOpen((v) => !v); setActive(0); setTimeout(() => input.current?.focus(), 0); }}
        className={cn(inputCls, "flex w-full items-center justify-between gap-2 text-left", disabled && "cursor-not-allowed opacity-60")} aria-haspopup="listbox" aria-expanded={open}>
        <span className={cn("truncate", !current && "text-slate-400")}>{current ? (current.label ? `${current.name} · ${current.label}` : current.name) : (value === "" && emptyLabel ? emptyLabel : placeholder)}</span>
        <ChevronDown className="size-4 shrink-0 text-slate-400" />
      </button>
      {open && (
        <div className="absolute z-40 mt-1 w-full min-w-56 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3">
            <Search className="size-4 shrink-0 text-slate-400" />
            <input ref={input} value={q} placeholder="Search name or division..." className="w-full bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
              onChange={(e) => { setQ(e.target.value); setActive(0); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, shown.length - 1)); }
                else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
                else if (e.key === "Enter") { e.preventDefault(); if (shown[active]) pick(shown[active].id); }
                else if (e.key === "Escape") { e.stopPropagation(); setOpen(false); }
              }} />
          </div>
          <ul role="listbox" className="max-h-56 overflow-y-auto py-1">
            {shown.map((o, i) => (
              <li key={o.id || "none"} role="option" aria-selected={o.id === value}>
                <button type="button" onMouseEnter={() => setActive(i)} onClick={() => pick(o.id)}
                  className={cn("flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm", i === active ? "bg-[#F3EEF9]" : "", o.id === "" ? "text-slate-500" : "text-slate-900")}>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate">{o.name}</span>
                    {o.label && <span className="truncate text-xs text-slate-500">{o.label}</span>}
                  </span>
                  {o.id === value && <Check className="size-4 shrink-0 text-bssc-purple" />}
                </button>
              </li>
            ))}
            {!shown.length && <li className="px-3 py-3 text-sm text-slate-400">No one matches &ldquo;{q}&rdquo;</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
