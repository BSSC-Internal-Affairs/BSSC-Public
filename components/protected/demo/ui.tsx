"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { eventStatusLabel, ticketStatusLabel } from "@/lib/demo";
import type { EventStatus, TicketStatus } from "@/lib/demo";

// Layout tokens come straight from the Figma screens:
// main = 40px side padding, 32 top, 40 bottom, 24 gap; title 28 bold; description 14.
export function Page({ children, className, web }: { children: React.ReactNode; className?: string; web?: boolean }) {
  return <div className={cn("flex w-full min-w-0 flex-col gap-5 px-4 pb-10 sm:gap-6 sm:px-6 lg:px-10", web ? "pt-6 lg:pt-10" : "pt-5 lg:pt-8", className)}>{children}</div>;
}

export function PageHeader({ title, description, action, crumbs, badge }: {
  title: string; description?: string; action?: React.ReactNode;
  crumbs?: { label: string; href?: string }[]; badge?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      {crumbs && (
        <div className="truncate text-[13px] text-slate-500">
          {crumbs.map((c, i) => (
            <span key={i}>
              {i > 0 && <span className="mx-1.5">/</span>}
              {c.href ? <Link href={c.href} className="hover:text-slate-900">{c.label}</Link> : <span className="text-slate-900">{c.label}</span>}
            </span>
          ))}
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-[22px] leading-7 font-bold break-words text-slate-900 sm:text-[28px] sm:leading-[34px]">{title}</h1>
            {badge}
          </div>
          {description && <p className="text-sm text-slate-500">{description}</p>}
        </div>
        {action}
      </div>
    </div>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border border-slate-200 bg-white", className)}>{children}</div>;
}

export function CardTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-5 pt-4">
      <h2 className="text-sm font-semibold text-slate-900">{children}</h2>
      {aside}
    </div>
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "danger"; plus?: boolean };
const btnBase = "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm leading-[17px] font-medium transition disabled:cursor-not-allowed disabled:opacity-50";
const btnVariant = {
  primary: "bg-bssc-purple text-white hover:brightness-110",
  outline: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
  danger: "border border-slate-300 bg-white text-slate-700 hover:bg-red-50",
};
export function Btn({ variant = "outline", plus, className, children, ...p }: BtnProps) {
  return <button {...p} className={cn(btnBase, btnVariant[variant], className)}>{plus && <Plus className="size-4" strokeWidth={2.2} />}{children}</button>;
}

export function LinkBtn({ href, children, variant = "outline", className, plus }: { href: string; children: React.ReactNode; variant?: "primary" | "outline"; className?: string; plus?: boolean }) {
  return <Link href={href} className={cn(btnBase, btnVariant[variant], className)}>{plus && <Plus className="size-4" strokeWidth={2.2} />}{children}</Link>;
}

const TONES: Record<string, string> = {
  yellow: "bg-[#FDF1D8] text-[#9A6410]",
  blue: "bg-[#DDF2FD] text-[#367CB7]",
  green: "bg-[#EEF5D3] text-[#587012]",
  purple: "bg-[#EDE7F6] text-[#593883]",
  violet: "bg-[#E4DAF1] text-[#593883]",
  red: "bg-[#FEE2E2] text-[#B91C1C]",
  slate: "bg-slate-100 text-slate-600",
};
export function Badge({ tone = "slate", children, className }: { tone?: keyof typeof TONES; children: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-[3px] text-xs leading-[15px] font-medium", TONES[tone], className)}>{children}</span>;
}

const TICKET_TONE: Record<TicketStatus, keyof typeof TONES> = { pending: "yellow", revision: "purple", completed: "green", failed: "red" };
const EVENT_TONE: Record<EventStatus, keyof typeof TONES> = { "coming-soon": "violet", "on-going": "green", finished: "slate", cancelled: "red" };
export const TicketBadge = ({ status }: { status: TicketStatus }) => <Badge tone={TICKET_TONE[status]}>{ticketStatusLabel[status]}</Badge>;
export const EventBadge = ({ status }: { status: EventStatus }) => (
  <Badge tone={EVENT_TONE[status]} className={status === "finished" ? "text-slate-600" : ""}>{eventStatusLabel[status]}</Badge>
);

export function Pills<T extends string>({ items, value, onChange }: { items: { key: T; label: string; count?: number; icon?: React.ReactNode; disabled?: boolean; title?: string }[]; value: T; onChange: (k: T) => void }) {
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
      {items.map((i) => {
        const on = value === i.key;
        return (
          <button key={i.key} onClick={() => !i.disabled && onChange(i.key)} disabled={i.disabled} title={i.title} aria-disabled={i.disabled}
            className={cn("flex h-[35px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 text-sm font-medium transition",
              i.disabled ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400" : on ? "border-[#CDBBE3] bg-[#F3EEF9] text-bssc-purple" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50")}>
            {i.icon}{i.label}
            {i.count !== undefined && (
              <span className={cn("rounded-full px-[7px] py-px text-[11px] leading-[13px] font-semibold", on ? "bg-bssc-purple text-white" : "bg-slate-100 text-slate-500")}>{i.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// Table: grid columns instead of <table>, as in the Figma rows (header 35, rows 52, gap 16, side padding 20).
export function Table({ head, cols, children }: { head: string[]; cols?: string; children: React.ReactNode }) {
  const tpl = cols ?? `repeat(${head.length}, minmax(0, 1fr))`;
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <div className="min-w-[720px]">
      <div className="grid items-center gap-4 bg-slate-50 px-5 py-2.5 text-xs font-semibold text-slate-500 uppercase" style={{ gridTemplateColumns: tpl }}>
        {head.map((h) => <span key={h}>{h}</span>)}
      </div>
      <div className="[&>*]:border-t [&>*]:border-slate-200 [&>*]:px-5 [&>*]:py-3.5 [&>*]:items-center [&>*]:gap-4 [&>*]:grid" style={{ ["--cols" as string]: tpl }}>
        {children}
      </div>
      </div>
    </div>
  );
}
// A table row: use <Row cols={...}> so it shares the same grid as the header.
export function Row({ cols, children, className }: { cols: string; children: React.ReactNode; className?: string }) {
  return <div className={cn("text-[13px] text-slate-700", className)} style={{ gridTemplateColumns: cols }}>{children}</div>;
}

export const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block"><span className="mb-1 block text-xs text-slate-500">{label}</span>{children}</label>
);
export const inputCls = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-bssc-purple focus:ring-2 focus:ring-bssc-purple/20";

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const ini = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return <span style={{ width: size, height: size }} className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#EDE7F6] text-xs font-semibold text-[#593883]">{ini}</span>;
}

// Shared small pieces used by division / sub-division / guideline screens.
import { ChevronLeft as ChevL, Download, FileText as FileT, Lock as LockI } from "lucide-react";

export const CardHeadRow = ({ title, right }: { title: string; right?: React.ReactNode }) => (
  <div className="flex items-center justify-between px-5 pt-[18px] pb-3.5">
    <h2 className="text-base font-semibold text-slate-900">{title}</h2>{right}
  </div>
);

import { FileOpen } from "./file-preview";

export function FileRow({ name, updated, action }: { name: string; updated: string; action: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-t border-slate-200 px-5 py-3.5">
      <FileOpen name={/\.\w+$/.test(name) ? name : `${name}.pdf`} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100"><FileT className="size-[18px] text-slate-500" /></span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-sm leading-[17px] font-semibold text-slate-900 hover:text-bssc-purple">{name}</span>
          <span className="text-xs text-slate-500">Updated {updated}</span>
        </span>
      </FileOpen>
      {action}
    </div>
  );
}
export const DownloadLink = () => <button className="flex items-center gap-1.5 text-[13px] font-medium text-bssc-purple"><Download className="size-3.5" />Download</button>;
export const ManagedChip = () => (
  <span className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-[13px] font-medium text-slate-500"><LockI className="size-3.5" />Managed by Excom</span>
);
export const BackCrumb = ({ items }: { items: { label: string; href?: string }[] }) => (
  <div className="flex items-center gap-1.5 text-[13px]">
    <ChevL className="size-4 text-slate-500" />
    {items.map((c, i) => (
      <span key={i} className="flex items-center gap-1.5">
        {i > 0 && <span className="text-slate-400">/</span>}
        {c.href ? <Link href={c.href} className="font-medium text-slate-500">{c.label}</Link> : <span className="font-medium text-slate-900">{c.label}</span>}
      </span>
    ))}
  </div>
);

// ---- Website management screens (Figma uses a slightly different tab / table style) ----
export function WebTabs<T extends string>({ items, value, onChange }: { items: { key: T; label: string }[]; value: T; onChange: (k: T) => void }) {
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      {items.map((i) => (
        <button key={i.key} onClick={() => onChange(i.key)}
          className={cn("h-8 shrink-0 whitespace-nowrap rounded-lg border px-3 text-[13px] font-medium", value === i.key ? "border-bssc-purple bg-[#F3EEF9] text-bssc-purple" : "border-slate-200 bg-white text-slate-500")}>
          {i.label}
        </button>
      ))}
    </div>
  );
}

export function WTable({ cols, head, children, className }: { cols: string; head: string[]; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-x-auto rounded-xl border border-slate-200 bg-white", className)}>
      <div className="min-w-[680px]">
      <div className="grid bg-slate-100 px-5 py-2.5 text-[11px] leading-[13px] font-semibold text-slate-500 uppercase" style={{ gridTemplateColumns: cols }}>
        {head.map((h) => <span key={h}>{h}</span>)}
      </div>
      {children}
      </div>
    </div>
  );
}
export const WRow = ({ cols, children }: { cols: string; children: React.ReactNode }) => (
  <div className="grid items-center border-t border-slate-200 px-5 py-3 text-[13px] text-slate-500" style={{ gridTemplateColumns: cols }}>{children}</div>
);
export const Tag = ({ tone, children }: { tone: "yellow" | "green" | "slate"; children: React.ReactNode }) => (
  <span className={cn("inline-flex rounded-md px-2 py-[3px] text-xs leading-[15px] font-medium", TONES[tone])}>{children}</span>
);
export const WebHeader = ({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex min-w-0 flex-col gap-1.5">
      <h1 className="text-[22px] leading-7 font-bold text-slate-900 sm:text-[28px] sm:leading-[34px]">{title}</h1>
      <p className="text-sm text-slate-500">{description}</p>
    </div>
    {action}
  </div>
);
export const WebBtn = ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
  <button onClick={onClick} className="rounded-lg bg-bssc-purple px-3.5 py-2.5 text-sm leading-[17px] font-medium text-white hover:brightness-110">{children}</button>
);
