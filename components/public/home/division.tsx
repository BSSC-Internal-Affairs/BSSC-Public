import Link from "next/link";
import DivisionCard from "./division-card";

export default function Division() {
    const divisionList = [
        {
            title: "Self-Development Division",
            description: "Empowers boarders to discover potential, develop creative talents, foster sportsmanship, and grow social awareness.",
            subDivisions: ["Art", "Culture", "Social", "Sports"],
            color: "yellow" as const,
        },
        {
            title: "Internal Affairs Division",
            description: "Strengthens internal solidarity, manages talent growth, and powers modern digital infrastructure and data management.",
            subDivisions: ["Human Resource Development", "IT & Data Management"],
            color: "blue" as const,
        },
        {
            title: "External Affairs Division",
            description: "Builds strategic partnerships, amplifies organizational presence, and crafts engaging multimedia and public branding.",
            subDivisions: ["Public Relations", "Creative Social Media"],
            color: "green" as const,
        },
    ];

    return (
        <section className="relative w-full overflow-hidden bg-[#FAFCFF] py-20 lg:py-28">
            {/* Background Decorative Soft Blobs */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-sky-100/40 rounded-full blur-3xl pointer-events-none translate-x-1/3 -translate-y-1/3" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-100/35 rounded-full blur-3xl pointer-events-none -translate-x-1/3 translate-y-1/3" />

            {/* Dotted Grid Accent (Top-Left) */}
            <div className="absolute top-10 left-8 sm:left-14 grid grid-cols-4 gap-2 opacity-30 pointer-events-none select-none">
                {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#63A4D9]" />
                ))}
            </div>

            {/* Floating Sparkle / Confetti Accent (Top-Right) */}
            <div className="absolute top-14 right-10 sm:right-16 flex items-center gap-1.5 pointer-events-none select-none">
                <span className="w-1.5 h-5 bg-[#ADD24B] rounded-full rotate-45" />
                <span className="w-1.5 h-3 bg-[#7F5EA9] rounded-full -rotate-12" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">

                {/* Section Header: Styled like Vision & Introduction */}
                <div className="flex flex-col items-center justify-center text-center mb-16 sm:mb-20">
                    {/* Eyebrow with sleek lines */}
                    <div className="flex items-center justify-center gap-4 mb-3">
                        <span className="h-[2px] w-12 sm:w-16 bg-slate-300 rounded-full" />
                        <span className="text-xs sm:text-sm font-bold tracking-[0.35em] text-slate-500 uppercase">
                            ORGANIZATIONAL PILLARS
                        </span>
                        <span className="h-[2px] w-12 sm:w-16 bg-slate-300 rounded-full" />
                    </div>

                    {/* Main Title */}
                    <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-[#0F172A]">
                        Our Divisions
                    </h2>

                    {/* Clean BSSC 4-Color Stripe */}
                    <div className="w-full max-w-[280px] sm:max-w-[340px] mx-auto mt-4 h-1.5 rounded-full overflow-hidden flex shadow-xs">
                        <div className="w-1/4 bg-[#F4B344]" />
                        <div className="w-1/4 bg-[#63A4D9]" />
                        <div className="w-1/4 bg-[#ADD24B]" />
                        <div className="w-1/4 bg-[#7F5EA9]" />
                    </div>

                    {/* Subtitle */}
                    <p className="mt-4 text-slate-600 max-w-2xl text-base sm:text-lg">
                        The core pillars driving innovation, collaboration, and community impact across BINUS Square Student Committee.
                    </p>
                </div>

                {/* Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-8 mb-14">
                    {divisionList.map((div, index) => (
                        <DivisionCard
                            key={index}
                            title={div.title}
                            description={div.description}
                            subDivisions={div.subDivisions}
                            color={div.color}
                        />
                    ))}
                </div>

                {/* Bottom Callout to Team Page */}
                <div className="flex justify-center">
                    <Link
                        href="/bssc/team"
                        className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-800 font-bold text-sm shadow-sm hover:shadow-md hover:border-slate-300 hover:text-[#63A4D9] transition-all duration-300"
                    >
                        <span>Meet Our Full Team & Members</span>
                        <svg
                            className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth="2.5"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                        </svg>
                    </Link>
                </div>

            </div>
        </section>
    );
}