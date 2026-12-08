"use client";

import { useState } from "react";

export default function Spirit() {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <section className="relative w-full overflow-hidden bg-white py-24 sm:py-32 lg:py-40 select-none">
            {/* Top Rainbow Bar Accent */}
            <div className="absolute top-0 left-0 flex h-2 w-full">
                <div className="w-1/4 bg-bssc-yellow" />
                <div className="w-1/4 bg-bssc-blue" />
                <div className="w-1/4 bg-bssc-green" />
                <div className="w-1/4 bg-bssc-purple" />
            </div>

            {/* Corner Decorative Organic Blobs */}
            {/* Top-Left Blue Bubble */}
            <div className="absolute -top-16 -left-16 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-gradient-to-br from-sky-100/60 to-blue-200/30 blur-2xl pointer-events-none" />
            {/* Top-Right Purple Bubble */}
            <div className="absolute -top-20 -right-20 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-bl from-purple-100/50 to-indigo-100/20 blur-2xl pointer-events-none" />

            {/* Top-Left Dotted Grid */}
            <div className="absolute top-8 left-8 sm:left-14 grid grid-cols-4 gap-2 opacity-35 pointer-events-none">
                {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-bssc-blue" />
                ))}
            </div>

            {/* Top-Right Dotted Grid */}
            <div className="absolute top-8 right-8 sm:right-14 grid grid-cols-4 gap-2 opacity-35 pointer-events-none">
                {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-bssc-purple" />
                ))}
            </div>

            {/* Ambient Floating Bokeh Dots */}
            <div className="absolute top-1/3 left-[15%] w-4 h-4 rounded-full bg-sky-200/60 pointer-events-none" />
            <div className="absolute bottom-1/4 left-[10%] w-6 h-6 rounded-full bg-bssc-yellow/40 pointer-events-none" />
            <div className="absolute top-1/4 right-[12%] w-5 h-5 rounded-full bg-lime-200/60 pointer-events-none" />
            <div className="absolute bottom-1/3 right-[15%] w-3.5 h-3.5 rounded-full bg-sky-200/50 pointer-events-none" />
            <div className="absolute bottom-1/5 right-[8%] w-5 h-5 rounded-full bg-bssc-green/50 pointer-events-none" />

            {/* Main Center Container */}
            <div className="relative z-10 max-w-6xl mx-auto px-6 flex flex-col items-center justify-center text-center">

                {/* Subtitle / Eyebrow with Lines */}
                <div className="flex items-center justify-center gap-3 sm:gap-6 mb-6 sm:mb-10">
                    <span className="h-[2px] w-12 sm:w-20 bg-slate-400/80 rounded-full" />
                    <div className="text-[0.75rem] sm:text-[0.88rem] font-bold tracking-[0.35em] text-slate-600 uppercase flex items-center gap-2">
                        <span>THE SPIRIT OF</span>
                        <span className="flex items-center gap-1 font-extrabold text-[0.85rem] sm:text-base">
                            <span className="text-bssc-yellow">B</span>
                            <span className="text-bssc-blue">S</span>
                            <span className="text-bssc-green">S</span>
                            <span className="text-bssc-purple">C</span>
                        </span>
                    </div>
                    <span className="h-[2px] w-12 sm:w-20 bg-slate-400/80 rounded-full" />
                </div>

                {/* Interactive Typography Centerpiece */}
                <div
                    className="relative inline-block cursor-pointer transition-transform duration-500 hover:scale-[1.02]"
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    {/* Doodles: Floating Stars, Sparkles, and Droplets */}
                    {/* Top-Left Yellow Sparkle / Droplets */}
                    <div className="absolute -top-8 sm:-top-12 left-10 sm:left-14 flex items-end gap-1.5 pointer-events-none">
                        <span className="w-1.5 h-4 sm:h-5 bg-[#F4B344] rounded-full -rotate-[25deg]" />
                        <span className="w-1.5 h-6 sm:h-7 bg-[#F4B344] rounded-full rotate-[10deg]" />
                    </div>

                    {/* Left Yellow Star (Hand-drawn style) */}
                    <div className="absolute top-1/3 -left-8 sm:-left-16 transform -rotate-12 transition-transform duration-300 hover:rotate-45 hover:scale-125">
                        <svg className="w-8 h-8 sm:w-10 sm:h-10 text-[#F4B344] drop-shadow-sm" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2l2.8 6.6 7.2.6-5.4 4.8 1.6 7-6.2-3.8-6.2 3.8 1.6-7-5.4-4.8 7.2-.6z" />
                        </svg>
                    </div>

                    {/* Left Cyan & Purple Confetti Drops */}
                    <div className="absolute top-[55%] -left-6 sm:-left-14 pointer-events-none flex flex-col gap-1.5">
                        <span className="w-4 sm:w-5 h-1.5 bg-[#63A4D9] rounded-full -rotate-12" />
                        <span className="w-3.5 sm:w-4 h-1.5 bg-[#7F5EA9] rounded-full rotate-45" />
                    </div>

                    {/* Top-Right Confetti Drops (Green & Purple) */}
                    <div className="absolute -top-3 sm:-top-6 right-8 sm:right-16 pointer-events-none flex items-center gap-2">
                        <span className="w-2 h-5 sm:h-6 bg-[#ADD24B] rounded-full rotate-[35deg]" />
                        <span className="w-1.5 h-3.5 sm:h-4 bg-[#7F5EA9] rounded-full rotate-[60deg]" />
                    </div>

                    {/* Right Hand-Drawn Outline Star */}
                    <div className="absolute top-[48%] -right-8 sm:-right-16 transform rotate-12 transition-transform duration-300 hover:scale-125">
                        <svg className="w-7 h-7 sm:w-9 sm:h-9 text-[#F4B344]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                    </div>

                    {/* Right Hand-Drawn Curving Arrow */}
                    <div className="absolute -bottom-3 sm:-bottom-4 -right-10 sm:-right-20 pointer-events-none">
                        <svg className="w-10 h-10 sm:w-14 sm:h-14 text-[#7F5EA9]" viewBox="0 0 50 50" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 40C22 42 36 38 40 26C41 23 41 20 40 16" />
                            <path d="M34 19L40 15L43 23" />
                        </svg>
                    </div>

                    {/* Left Bottom Confetti */}
                    <div className="absolute -bottom-5 left-12 sm:left-20 pointer-events-none flex gap-2">
                        <span className="w-1.5 h-3.5 bg-[#63A4D9] rounded-full rotate-45" />
                        <span className="w-1.5 h-4.5 bg-[#F4B344] rounded-full -rotate-12" />
                    </div>

                    {/* LINE 1: "Together" (Dark Navy, Chunky & Playfully Angled) */}
                    <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[7rem] font-black tracking-tight text-[#111827] drop-shadow-[0_4px_12px_rgba(17,24,39,0.06)] leading-none mb-1 sm:mb-2 transform -rotate-[1.5deg]">
                        Together
                    </h1>

                    {/* LINE 2: "Yes We Can!" with 3D Pop Shadow & Official BSSC Colors */}
                    <div className="relative inline-flex items-baseline justify-center flex-wrap gap-x-2 sm:gap-x-4 pt-1 sm:pt-2">

                        {/* "Yes" - BSSC Blue (#63A4D9) */}
                        <span className="relative inline-block text-5xl sm:text-7xl md:text-8xl lg:text-[7.2rem] font-black tracking-tight leading-none text-[#63A4D9] drop-shadow-[0_6px_0px_#3B7DB7] sm:drop-shadow-[0_8px_0px_#3B7DB7] transition-transform duration-300 hover:-translate-y-1">
                            Yes
                        </span>

                        {/* "We" - BSSC Green (#ADD24B) */}
                        <span className="relative inline-block text-5xl sm:text-7xl md:text-8xl lg:text-[7.2rem] font-black tracking-tight leading-none text-[#ADD24B] drop-shadow-[0_6px_0px_#86AA25] sm:drop-shadow-[0_8px_0px_#86AA25] transition-transform duration-300 hover:-translate-y-1">
                            We
                        </span>

                        {/* "Can" - BSSC Purple (#7F5EA9) */}
                        <span className="relative inline-block text-5xl sm:text-7xl md:text-8xl lg:text-[7.2rem] font-black tracking-tight leading-none text-[#7F5EA9] drop-shadow-[0_6px_0px_#593883] sm:drop-shadow-[0_8px_0px_#593883] transition-transform duration-300 hover:-translate-y-1">
                            Can
                        </span>

                        {/* "!" - BSSC Orange / Yellow (#F4B344) */}
                        <span className="relative inline-block text-5xl sm:text-7xl md:text-8xl lg:text-[7.2rem] font-black tracking-tight leading-none text-[#F4B344] drop-shadow-[0_6px_0px_#C88714] sm:drop-shadow-[0_8px_0px_#C88714] transition-transform duration-300 hover:-translate-y-1 hover:rotate-6">
                            !
                        </span>
                    </div>

                    {/* DYNAMIC CURVED RAINBOW UNDERLINE SWOOSH (Directly underneath Yes We Can!) */}
                    <div className="w-full max-w-[650px] mx-auto mt-2 sm:mt-3 px-2">
                        <svg
                            viewBox="0 0 600 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-full h-auto overflow-visible drop-shadow-sm"
                        >
                            {/* Segment 1: BSSC Orange/Yellow */}
                            <path
                                d="M 10 18 Q 75 8, 150 4"
                                stroke="#F4B344"
                                strokeWidth="6"
                                strokeLinecap="round"
                            />
                            {/* Segment 2: BSSC Blue */}
                            <path
                                d="M 148 4 Q 225 1, 305 2"
                                stroke="#63A4D9"
                                strokeWidth="6"
                                strokeLinecap="round"
                            />
                            {/* Segment 3: BSSC Green */}
                            <path
                                d="M 302 2 Q 380 3, 460 7"
                                stroke="#ADD24B"
                                strokeWidth="6"
                                strokeLinecap="round"
                            />
                            {/* Segment 4: BSSC Purple */}
                            <path
                                d="M 458 7 Q 525 11, 590 17"
                                stroke="#7F5EA9"
                                strokeWidth="6"
                                strokeLinecap="round"
                            />
                        </svg>
                    </div>

                </div>

            </div>
        </section>
    );
}
