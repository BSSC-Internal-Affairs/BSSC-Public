import React from "react";

export interface LatestPostItemProps {
    category: string;
    title: string;
    author: string;
    date: string;
    isLast?: boolean;
    className?: string;
}

export default function LatestPostItem({
    category,
    title,
    author,
    date,
    isLast = false,
    className = "",
}: LatestPostItemProps) {
    return (
        <div className={`${className} py-3 border-t border-[#666666] ${isLast ? "border-b" : ""}`}>
        <p className="text-[#666666] text-[1.25rem]">{category}</p>
        <h4 className="my-1 text-[1.328125rem] leading-tight font-medium">{title}</h4>
        <div className="grid grid-cols-2 gap-4 text-[#666666] text-[1.25rem]">
            <span>{author}</span>
            <span className="text-right">{date}</span>
        </div>
        </div>
    );
}