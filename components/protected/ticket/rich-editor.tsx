"use client";

import { useRef, useState } from "react";
import { Bold, Code, Heading2, Italic, Link2, List, ListOrdered, Strikethrough, Underline } from "lucide-react";
import { cn } from "@/lib/utils";
import { RichText } from "@/components/protected/ticket/rich-text";

type Tool = { key: string; label: string; icon: React.ReactNode; shortcut?: string; apply: (ta: HTMLTextAreaElement) => [string, number, number] };

// Wrap the selection in a marker; with nothing selected a placeholder is inserted and selected.
function wrap(ta: HTMLTextAreaElement, open: string, close = open): [string, number, number] {
  const { value, selectionStart: a, selectionEnd: b } = ta;
  const picked = value.slice(a, b) || "text";
  return [value.slice(0, a) + open + picked + close + value.slice(b), a + open.length, a + open.length + picked.length];
}

// Prefix every selected line (or toggle the prefix off when all of them already have it).
function prefix(ta: HTMLTextAreaElement, make: (i: number) => string, has: RegExp): [string, number, number] {
  const { value, selectionStart: a, selectionEnd: b } = ta;
  const start = value.lastIndexOf("\n", a - 1) + 1;
  const endIdx = value.indexOf("\n", b);
  const end = endIdx === -1 ? value.length : endIdx;
  const lines = value.slice(start, end).split("\n");
  const all = lines.every((l) => has.test(l));
  const next = lines.map((l, i) => (all ? l.replace(has, "") : make(i) + l.replace(has, ""))).join("\n");
  return [value.slice(0, start) + next + value.slice(end), start, start + next.length];
}

const TOOLS: Tool[] = [
  { key: "bold", label: "Bold", icon: <Bold className="size-4" />, shortcut: "b", apply: (t) => wrap(t, "**") },
  { key: "italic", label: "Italic", icon: <Italic className="size-4" />, shortcut: "i", apply: (t) => wrap(t, "*") },
  { key: "underline", label: "Underline", icon: <Underline className="size-4" />, shortcut: "u", apply: (t) => wrap(t, "__") },
  { key: "strike", label: "Strikethrough", icon: <Strikethrough className="size-4" />, apply: (t) => wrap(t, "~~") },
  { key: "code", label: "Code", icon: <Code className="size-4" />, apply: (t) => wrap(t, "`") },
  { key: "heading", label: "Heading", icon: <Heading2 className="size-4" />, apply: (t) => prefix(t, () => "## ", /^#{1,3}\s+/) },
  { key: "bullets", label: "Bullet list", icon: <List className="size-4" />, apply: (t) => prefix(t, () => "- ", /^\s*-\s+/) },
  { key: "numbers", label: "Numbered list", icon: <ListOrdered className="size-4" />, apply: (t) => prefix(t, (i) => `${i + 1}. `, /^\s*\d+\.\s+/) },
  {
    key: "link", label: "Link", icon: <Link2 className="size-4" />, shortcut: "k",
    apply: (t) => {
      const url = window.prompt("Link address (https://...)", "https://")?.trim();
      if (!url || !/^https?:\/\/\S+$/.test(url)) return [t.value, t.selectionStart, t.selectionEnd];
      const { value, selectionStart: a, selectionEnd: b } = t;
      const label = value.slice(a, b) || "link";
      return [value.slice(0, a) + `[${label}](${url})` + value.slice(b), a + 1, a + 1 + label.length];
    },
  },
];

export function RichEditor({ value, onChange, maxLength, minHeight = 160, label, placeholder }: {
  value: string; onChange: (v: string) => void; maxLength: number; minHeight?: number; label: string; placeholder?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  const run = (tool: Tool) => {
    const ta = ref.current;
    if (!ta) return;
    const [next, a, b] = tool.apply(ta);
    if (next.length > maxLength) return;
    onChange(next);
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(a, b); });
  };

  const tab = (on: boolean) => cn("rounded-md px-2.5 py-1 text-xs font-medium", on ? "bg-white text-bssc-purple shadow-sm" : "text-slate-500 hover:text-slate-700");
  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 bg-white focus-within:border-bssc-purple">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2 py-1.5">
        {TOOLS.map((t) => (
          <button key={t.key} type="button" title={t.shortcut ? `${t.label} (Ctrl+${t.shortcut.toUpperCase()})` : t.label} aria-label={t.label}
            disabled={preview} onMouseDown={(e) => e.preventDefault()} onClick={() => run(t)}
            className="rounded-md p-1.5 text-slate-600 hover:bg-white hover:text-bssc-purple disabled:opacity-40">{t.icon}</button>
        ))}
        <div className="ml-auto flex gap-0.5 rounded-lg bg-slate-100 p-0.5">
          <button type="button" className={tab(!preview)} onClick={() => setPreview(false)}>Write</button>
          <button type="button" className={tab(preview)} onClick={() => setPreview(true)}>Preview</button>
        </div>
      </div>
      {preview ? (
        <div className="overflow-auto px-3.5 py-3" style={{ minHeight }}>
          {value.trim() ? <RichText text={value} /> : <p className="text-sm text-slate-400">Nothing to preview.</p>}
        </div>
      ) : (
        <textarea ref={ref} aria-label={label} value={value} maxLength={maxLength} placeholder={placeholder} style={{ minHeight }}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
            const tool = TOOLS.find((t) => t.shortcut === e.key.toLowerCase());
            if (tool) { e.preventDefault(); run(tool); }
          }}
          className="block w-full resize-y px-3.5 py-3 text-sm text-slate-700 outline-none" />
      )}
      <div className="flex justify-between border-t border-slate-100 px-3 py-1 text-[11px] text-slate-400">
        <span>**bold**  *italic*  - list</span><span>{value.length}/{maxLength}</span>
      </div>
    </div>
  );
}
