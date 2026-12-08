export default function Vission() {
    return (
        <section className="relative w-full bg-[#FAFCFF] py-20 lg:py-28">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">

                {/* Section Header: Clean Lines & Title Only */}
                <div className="flex flex-col items-center justify-center text-center mb-16 sm:mb-20">
                    {/* Eyebrow with sleek lines */}
                    <div className="flex items-center justify-center gap-4 mb-3">
                        <span className="h-[2px] w-12 sm:w-16 bg-slate-300 rounded-full" />
                        <span className="text-xs sm:text-sm font-bold tracking-[0.35em] text-slate-500 uppercase">
                            ABOUT US
                        </span>
                        <span className="h-[2px] w-12 sm:w-16 bg-slate-300 rounded-full" />
                    </div>

                    {/* Main Title: Vision & Mission */}
                    <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-[#0F172A]">
                        Vision & Mission
                    </h2>

                    {/* Clean BSSC 4-Color Stripe */}
                    <div className="w-full max-w-[280px] sm:max-w-[340px] mx-auto mt-4 h-1.5 rounded-full overflow-hidden flex shadow-xs">
                        <div className="w-1/4 bg-bssc-yellow" />
                        <div className="w-1/4 bg-bssc-blue" />
                        <div className="w-1/4 bg-bssc-green" />
                        <div className="w-1/4 bg-bssc-purple" />
                    </div>

                    {/* Subtitle */}
                    <p className="mt-4 text-slate-600 max-w-2xl text-base sm:text-lg">
                        The fundamental guiding principles shaping our purpose, character, and continuous commitment to excellence.
                    </p>
                </div>

                {/* Two Clean Elevated Cards Grid using Pure BSSC Brand Colors */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">

                    {/* OUR VISION CARD (Blue #63A4D9 Theme) */}
                    <div className="group relative bg-white rounded-3xl border border-[#63A4D9]/25 p-8 sm:p-10 shadow-[0_8px_30px_-6px_rgba(99,164,217,0.12)] hover:shadow-[0_16px_36px_-6px_rgba(99,164,217,0.22)] transition-all duration-300 flex flex-col justify-between">
                        <div>
                            {/* Card Top: Icon & Titles */}
                            <div className="flex items-center gap-5 mb-6">
                                {/* Eye Icon with BSSC Cyan Blue */}
                                <div className="w-16 h-16 rounded-2xl bg-[#63A4D9] text-white shadow-md shadow-[#63A4D9]/30 flex items-center justify-center shrink-0">
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                                        <circle cx="12" cy="12" r="3" fill="currentColor" />
                                    </svg>
                                </div>

                                <div>
                                    <span className="text-[0.75rem] font-extrabold tracking-[0.25em] text-[#63A4D9] uppercase block mb-1">
                                        OUR VISION
                                    </span>
                                    <h3 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight leading-tight">
                                        A Brighter Tomorrow
                                    </h3>
                                </div>
                            </div>

                            {/* Vision Statement Content */}
                            <p className="text-slate-600 leading-relaxed text-base sm:text-lg">
                                To become an organization that upholds togetherness and respect, while developing socially aware and globally competent individuals ready to make a positive impact in 2028.
                            </p>
                        </div>

                        {/* Subtle quote slogan on bottom right */}
                        <div className="mt-8 pt-4 border-t border-[#63A4D9]/15 flex justify-end">
                            <span className="font-[family-name:var(--font-caveat)] text-xl sm:text-2xl font-bold text-[#63A4D9] select-none">
                                Better People, Bigger Impact
                            </span>
                        </div>
                    </div>

                    {/* OUR MISSION CARD (Purple #7F5EA9 Theme) */}
                    <div className="group relative bg-white rounded-3xl border border-[#7F5EA9]/25 p-8 sm:p-10 shadow-[0_8px_30px_-6px_rgba(127,94,169,0.12)] hover:shadow-[0_16px_36px_-6px_rgba(127,94,169,0.22)] transition-all duration-300 flex flex-col justify-between">
                        <div>
                            {/* Card Top: Rocket Icon & Titles */}
                            <div className="flex items-center gap-5 mb-6">
                                {/* Rocket Icon with BSSC Purple */}
                                <div className="w-16 h-16 rounded-2xl bg-[#7F5EA9] text-white shadow-md shadow-[#7F5EA9]/30 flex items-center justify-center shrink-0">
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
                                        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
                                        <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
                                        <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
                                    </svg>
                                </div>

                                <div>
                                    <span className="text-[0.75rem] font-extrabold tracking-[0.25em] text-[#7F5EA9] uppercase block mb-1">
                                        OUR MISSION
                                    </span>
                                    <h3 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight leading-tight">
                                        Build, Support, Create Change
                                    </h3>
                                </div>
                            </div>

                            {/* Mission Numbered Points */}
                            <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                                <div className="flex items-start gap-3.5">
                                    <span className="w-7 h-7 rounded-full bg-[#7F5EA9]/15 text-[#7F5EA9] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                                        1
                                    </span>
                                    <p>Foster an encouraging community where members feel valued and connected to one another.</p>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <span className="w-7 h-7 rounded-full bg-[#7F5EA9]/15 text-[#7F5EA9] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                                        2
                                    </span>
                                    <p>Support each member&apos;s development by providing space for learning, exploration, and growth.</p>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <span className="w-7 h-7 rounded-full bg-[#7F5EA9]/15 text-[#7F5EA9] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                                        3
                                    </span>
                                    <p>Live out BSSC&apos;s core values by turning them into real actions that make a meaningful impact on the community.</p>
                                </div>
                            </div>
                        </div>

                        {/* Subtle quote slogan on bottom right */}
                        <div className="mt-8 pt-4 border-t border-[#7F5EA9]/15 flex justify-end">
                            <span className="font-[family-name:var(--font-caveat)] text-xl sm:text-2xl font-bold text-[#7F5EA9] select-none">
                                Better Together
                            </span>
                        </div>
                    </div>

                </div>

            </div>
        </section>
    );
}