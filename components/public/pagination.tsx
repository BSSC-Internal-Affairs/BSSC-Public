"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

// Numbered pagination for the public pages. `page` is zero-based. Renders nothing for a single page.
export default function Pagination({
    page,
    pages,
    onChange,
    label = "Pagination",
}: {
    page: number;
    pages: number;
    onChange: (page: number) => void;
    label?: string;
}) {
    if (pages <= 1) return null;
    const arrow =
        "flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-slate-100";

    return (
        <nav aria-label={label} className="mt-10 flex items-center justify-center gap-2">
            <button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => onChange(Math.max(0, page - 1))} className={arrow}>
                <ChevronLeft className="size-[18px]" />
            </button>
            {Array.from({ length: pages }).map((_, i) => (
                <button
                    key={i}
                    type="button"
                    aria-label={`Page ${i + 1}`}
                    aria-current={page === i ? "page" : undefined}
                    onClick={() => onChange(i)}
                    className={`flex size-10 items-center justify-center rounded-xl text-base font-medium transition-colors ${
                        page === i ? "bg-slate-100 text-slate-900" : "text-bssc-blue hover:bg-slate-50"
                    }`}
                >
                    {i + 1}
                </button>
            ))}
            <button type="button" aria-label="Next page" disabled={page === pages - 1} onClick={() => onChange(Math.min(pages - 1, page + 1))} className={arrow}>
                <ChevronRight className="size-[18px]" />
            </button>
        </nav>
    );
}
