"use client";

import Image from "next/image";
import DotField from "@/components/ui/dot-field";

export default function HeroSection() {
    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC]/40 to-white py-12 lg:py-20">
            {/* Interactive React-Bits DotField Background */}
            <DotField
                className="z-0"
                dotSize={2.5}
                gap={30}
                hoverRadius={135}
                repelStrength={24}
                maxScale={2.6}
                glow={true}
                baseColor="rgba(203, 213, 225, 0.45)"
                accentColors={["#63A4D9", "#7F5EA9", "#F4B344", "#ADD24B"]}
                ambientWave={true}
            />

            {/* Decorative Ambient Radial Glow */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-sky-100/40 via-purple-100/30 to-amber-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

            <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

                    {/* Left Column - Text Content */}
                    <div className="lg:col-span-6 space-y-4 flex flex-col justify-center">
                        {/* Organization Badge */}
                        <div className="inline-flex items-center">
                            <span className="text-[0.8rem] font-bold tracking-[0.45em] text-bssc-purple uppercase">
                                ORGANIZATION
                            </span>
                        </div>

                        {/* Title */}
                        <div className="space-y-1">
                            <h1 className="text-4xl sm:text-5xl lg:text-[3.65rem] font-extrabold text-[#0F172A] leading-[1.08] tracking-tight">
                                Binus Square
                            </h1>
                            <h1 className="text-4xl sm:text-5xl lg:text-[3.65rem] font-extrabold text-bssc-purple leading-[1.08] tracking-tight">
                                Student Committee
                            </h1>
                        </div>

                        {/* 4-Color Gradient Divider */}
                        <div className="flex h-1.5 w-full max-w-[320px] rounded-full overflow-hidden shadow-xs my-2">
                            <div className="w-1/4 bg-bssc-yellow" />
                            <div className="w-1/4 bg-bssc-blue" />
                            <div className="w-1/4 bg-bssc-green" />
                            <div className="w-1/4 bg-bssc-purple" />
                        </div>

                        {/* Tagline: Together Yes We Can with Burst Accents & Curved Underline */}
                        <div className="relative inline-block pt-3 pb-2">
                            <div className="flex items-center gap-3">
                                {/* Left Burst Accents (Cyan, Yellow, Purple) */}
                                <svg
                                    className="w-7 h-10 shrink-0 select-none"
                                    viewBox="0 0 28 40"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    aria-hidden="true"
                                >
                                    {/* Top cyan ray */}
                                    <path
                                        d="M26 6C20 8 10 13 4 17"
                                        stroke="#63A4D9"
                                        strokeWidth="3.5"
                                        strokeLinecap="round"
                                    />
                                    {/* Middle yellow ray */}
                                    <path
                                        d="M26 21H3"
                                        stroke="#F4B344"
                                        strokeWidth="3.5"
                                        strokeLinecap="round"
                                    />
                                    {/* Bottom purple ray */}
                                    <path
                                        d="M26 34C19 32 10 28 4 25"
                                        stroke="#7F5EA9"
                                        strokeWidth="3.5"
                                        strokeLinecap="round"
                                    />
                                </svg>

                                {/* Tagline text in Caveat script font */}
                                <h2 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold text-[#1E293B] italic tracking-wide font-caveat font-[family-name:var(--font-caveat)] select-none">
                                    Together Yes We Can!
                                </h2>
                            </div>

                            {/* Dynamic Curved Rainbow Underline Swoosh */}
                            <div className="w-full max-w-[390px] mt-1 pl-9">
                                <svg
                                    viewBox="0 0 380 18"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-full h-auto drop-shadow-xs"
                                >
                                    <defs>
                                        <linearGradient id="swooshGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#F4B344" />
                                            <stop offset="30%" stopColor="#63A4D9" />
                                            <stop offset="65%" stopColor="#ADD24B" />
                                            <stop offset="100%" stopColor="#7F5EA9" />
                                        </linearGradient>
                                    </defs>
                                    <path
                                        d="M3 4C85 13 220 15 375 5"
                                        stroke="url(#swooshGrad)"
                                        strokeWidth="4"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </div>
                        </div>

                        {/* Subtitle Description */}
                        <p className="text-gray-500 text-base lg:text-[1.05rem] leading-relaxed max-w-md pt-2">
                            Building a better campus, creating greater impact, and growing together as one community.
                        </p>
                    </div>

                    {/* Right Column - Hero Image Card, Blobs & Floating Badge */}
                    <div className="lg:col-span-6 relative mt-6 lg:mt-0 flex justify-center lg:justify-end">
                        <div className="relative w-full max-w-[540px]">

                            {/* Top-Right Decorative Dot Matrix (5x4) */}
                            <div
                                className="absolute -top-10 -right-6 lg:-top-12 lg:-right-10 grid grid-cols-5 gap-2.5 z-0 select-none opacity-80"
                                aria-hidden="true"
                            >
                                {Array.from({ length: 20 }).map((_, i) => (
                                    <div key={`dot-tr-${i}`} className="w-2 h-2 rounded-full bg-bssc-blue/40" />
                                ))}
                            </div>

                            {/* Bottom-Left Decorative Dot Matrix (4x4) */}
                            <div
                                className="absolute -bottom-10 -left-6 lg:-bottom-12 lg:-left-12 grid grid-cols-4 gap-2.5 z-0 select-none opacity-70"
                                aria-hidden="true"
                            >
                                {Array.from({ length: 16 }).map((_, i) => (
                                    <div key={`dot-bl-${i}`} className="w-2 h-2 rounded-full bg-bssc-blue/35" />
                                ))}
                            </div>

                            {/* Floating Accent Color Circles */}
                            <div className="absolute -top-6 left-12 w-4 h-4 rounded-full bg-bssc-yellow shadow-xs" aria-hidden="true" />
                            <div className="absolute top-1/2 -left-8 w-3 h-3 rounded-full bg-bssc-green" aria-hidden="true" />
                            <div className="absolute top-1/3 -right-8 flex gap-1.5 items-center" aria-hidden="true">
                                <div className="w-2.5 h-2.5 rounded-full bg-bssc-green" />
                                <div className="w-2.5 h-2.5 rounded-full bg-bssc-purple" />
                            </div>

                            {/* Organic Pastel Backdrop Blobs */}
                            {/* Top-Left Sky Blue Blob */}
                            <div
                                className="absolute -top-10 -left-10 w-72 h-72 bg-[#DDF2FD]/80 rounded-[45%_55%_65%_35%/50%_45%_55%_50%] -z-10 blur-xs transition-transform duration-700"
                                aria-hidden="true"
                            />
                            {/* Bottom-Right Lavender Blob */}
                            <div
                                className="absolute -bottom-8 -right-8 w-80 h-80 bg-[#EDE7F6]/85 rounded-[55%_45%_40%_60%/45%_55%_50%_50%] -z-10 blur-xs transition-transform duration-700"
                                aria-hidden="true"
                            />

                            {/* Main Image Container */}
                            <div className="relative rounded-[28px] sm:rounded-[32px] overflow-hidden shadow-[0_20px_50px_rgba(15,23,42,0.12)] border-4 border-white aspect-[4/3] sm:aspect-[4.5/4] w-full bg-slate-100 z-10 transition-transform duration-500 hover:scale-[1.01]">
                                <Image
                                    src="/images/demo2.png"
                                    alt="Binus Square Residence Building"
                                    fill
                                    className="object-cover"
                                    priority
                                    sizes="(max-width: 768px) 100vw, 540px"
                                />
                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}