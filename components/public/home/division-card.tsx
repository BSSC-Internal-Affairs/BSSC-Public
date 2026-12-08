interface DivisionCardProps {
    title: string;
    description?: string;
    subDivisions?: string[];
    color: "yellow" | "green" | "blue";
}

const colorMap = {
    yellow: {
        accent: "#F4B344",
        border: "border-[#F4B344]/30",
        badgeBg: "bg-[#F4B344]/10",
        badgeText: "text-[#D98E16]",
        iconBg: "bg-gradient-to-br from-[#F4B344] to-[#E59F27]",
        glow: "hover:shadow-[0_20px_40px_-15px_rgba(244,179,68,0.3)]",
        tagBg: "bg-amber-50 text-amber-900 border-amber-200/60",
        blob: "bg-amber-100/40",
    },
    green: {
        accent: "#ADD24B",
        border: "border-[#ADD24B]/30",
        badgeBg: "bg-[#ADD24B]/15",
        badgeText: "text-[#6E8F19]",
        iconBg: "bg-gradient-to-br from-[#ADD24B] to-[#8EB32C]",
        glow: "hover:shadow-[0_20px_40px_-15px_rgba(173,210,75,0.3)]",
        tagBg: "bg-lime-50 text-lime-900 border-lime-200/60",
        blob: "bg-lime-100/40",
    },
    blue: {
        accent: "#63A4D9",
        border: "border-[#63A4D9]/30",
        badgeBg: "bg-[#63A4D9]/10",
        badgeText: "text-[#367CB7]",
        iconBg: "bg-gradient-to-br from-[#63A4D9] to-[#4588C0]",
        glow: "hover:shadow-[0_20px_40px_-15px_rgba(99,164,217,0.3)]",
        tagBg: "bg-sky-50 text-sky-900 border-sky-200/60",
        blob: "bg-sky-100/40",
    },
};

export default function DivisionCard({
    title,
    description,
    subDivisions = [],
    color,
}: DivisionCardProps) {
    const styles = colorMap[color] || colorMap.yellow;

    return (
        <div
            className={`group relative bg-white rounded-3xl border ${styles.border} p-8 lg:p-9 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ${styles.glow} transition-all duration-300 flex flex-col justify-between overflow-hidden hover:-translate-y-1.5`}
        >
            {/* Ambient Background Glow on Hover */}
            <div
                className={`absolute -top-16 -right-16 w-44 h-44 rounded-full ${styles.blob} blur-2xl pointer-events-none transition-opacity duration-300 opacity-60 group-hover:opacity-100`}
            />

            {/* Top Bar Accent Pill */}
            <div
                className="absolute top-0 left-8 right-8 h-1 rounded-b-full transition-all duration-300 group-hover:h-1.5"
                style={{ backgroundColor: styles.accent }}
            />

            <div>
                {/* Header: Icon & Category Eyebrow */}
                <div className="flex items-center justify-between gap-4 mb-6">
                    {/* Glowing Icon Container */}
                    <div
                        className={`w-16 h-16 rounded-2xl ${styles.iconBg} text-white shadow-lg flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-2`}
                        style={{ boxShadow: `0 10px 24px -6px ${styles.accent}66` }}
                    >
                        {color === "yellow" && (
                            /* Self Development: Growth / Spark / Bulb */
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                                <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.2" />
                            </svg>
                        )}
                        {color === "green" && (
                            /* External Affairs: Network / Globe / Connection */
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="9" />
                                <path d="M3.6 9h16.8M3.6 15h16.8" />
                                <path d="M11.5 3a17 17 0 0 0 0 18M12.5 3a17 17 0 0 1 0 18" />
                            </svg>
                        )}
                        {color === "blue" && (
                            /* Internal Affairs: Team / Architecture / Core */
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                        )}
                    </div>

                    <span className={`text-[0.72rem] font-black tracking-[0.2em] uppercase px-3 py-1.5 rounded-full ${styles.badgeBg} ${styles.badgeText}`}>
                        DIVISION
                    </span>
                </div>

                {/* Title */}
                <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight leading-snug mb-3">
                    {title}
                </h3>

                {/* Description */}
                {description && (
                    <p className="text-slate-600 text-[0.94rem] leading-relaxed mb-6 font-normal">
                        {description}
                    </p>
                )}
            </div>

            {/* Sub-divisions list pills */}
            {subDivisions && subDivisions.length > 0 && (
                <div className="pt-5 border-t border-slate-100">
                    <span className="text-[0.7rem] font-bold tracking-[0.18em] text-slate-500 uppercase block mb-3">
                        SUB-DIVISIONS
                    </span>
                    <div className="flex flex-wrap gap-2">
                        {subDivisions.map((sub, idx) => (
                            <span
                                key={idx}
                                className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${styles.tagBg} transition-colors`}
                            >
                                {sub}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
