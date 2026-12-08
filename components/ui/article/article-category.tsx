import React from "react";

export interface ArticleCategoryProps {
    index: number | string;
    label: string;
    isLast?: boolean;
    className?: string;
}

export default function ArticleCategory({
    index,
    label,
    isLast = false,
    className = "",
}: ArticleCategoryProps) {
    const idx = String(index).padStart(2, "0");
    return (
        <div
        className={`${className} grid grid-cols-[auto_1fr] gap-8 py-3 border-t border-[#666666] text-[#666666] ${
            isLast ? "border-b" : ""
        }`}
        >
        <span>{idx}</span>
        <span>{label}</span>
        </div>
    );
}