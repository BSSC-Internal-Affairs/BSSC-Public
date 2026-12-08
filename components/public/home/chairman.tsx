import Image from "next/image";

export default function Chairman() {
    return (
        <section className="relative w-full overflow-hidden bg-white py-20 lg:py-28">
            {/* Ambient Background Glows */}
            <div className="absolute top-1/4 -left-20 w-80 h-80 rounded-full bg-lime-100/40 blur-3xl pointer-events-none" />
            <div className="absolute bottom-10 right-0 w-96 h-96 rounded-full bg-sky-100/35 blur-3xl pointer-events-none translate-x-1/3" />

            {/* Dotted Grid Accent (Top-Right) */}
            <div className="absolute top-10 right-8 sm:right-16 grid grid-cols-4 gap-2 opacity-30 pointer-events-none select-none">
                {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#ADD24B]" />
                ))}
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

                    {/* Left Column - Image with Organic Framing, Shadow, and Floating Accents */}
                    <div className="lg:col-span-5 relative max-w-md mx-auto lg:mx-0 w-full">

                        {/* Decorative Hand-drawn Doodles / Drops behind photo */}
                        <div className="absolute -top-6 -left-6 pointer-events-none select-none">
                            <svg className="w-12 h-12" viewBox="0 0 40 40" fill="none">
                                <ellipse cx="10" cy="12" rx="3" ry="7" transform="rotate(-25 10 12)" fill="#F4B344" />
                                <ellipse cx="24" cy="22" rx="2.5" ry="6" transform="rotate(35 24 22)" fill="#63A4D9" />
                            </svg>
                        </div>

                        {/* Backing Accent Frame Layer */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-[#ADD24B]/30 via-[#63A4D9]/20 to-[#F4B344]/25 rounded-3xl transform -rotate-3 scale-[1.02] transition-transform duration-500 group-hover:rotate-0" />

                        {/* Main Image Frame Container */}
                        <div className="relative z-10 w-full aspect-[4.2/5] md:aspect-[4/5] rounded-3xl overflow-hidden bg-white p-2.5 shadow-[0_20px_45px_-12px_rgba(0,0,0,0.14)] border border-slate-100">
                            <div className="relative w-full h-full rounded-2xl overflow-hidden bg-slate-100">
                                <Image
                                    src="/images/chairman.png"
                                    alt="Yonggara Halim Senata - Chairman of BSSC 16th Presidency"
                                    fill
                                    className="object-cover transition-transform duration-700 hover:scale-105"
                                    priority
                                />
                                {/* Soft gradient at image bottom for depth */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none opacity-60" />

                                {/* Name overlay pill on mobile */}
                                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-md border border-white/80 sm:hidden">
                                    <p className="font-extrabold text-slate-800 text-sm">Yonggara Halim Senata</p>
                                    <p className="text-xs font-semibold text-[#6E8F19]">Chairman, 16th Presidency</p>
                                </div>
                            </div>
                        </div>

                        {/* Signature Floating Quote Badge */}
                        <div className="absolute -bottom-5 -right-4 sm:-right-6 z-20 bg-gradient-to-br from-[#ADD24B] to-[#8EB32C] text-white w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl shadow-[0_12px_28px_-6px_rgba(173,210,75,0.5)] border-4 border-white flex items-center justify-center transform rotate-6 hover:rotate-0 hover:scale-110 transition-all duration-300">
                            <svg className="w-8 h-8 sm:w-10 sm:h-10 text-white" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M14.017 18L14.017 10.609C14.017 4.905 17.748 1.039 23 0L23.995 2.151C21.563 3.068 20 5.789 20 8H24V18H14.017ZM0 18V10.609C0 4.905 3.748 1.038 9 0L9.995 2.151C7.563 3.068 6 5.789 6 8H9.983L9.983 18L0 18Z" />
                            </svg>
                        </div>
                    </div>

                    {/* Right Column - Presidency Identity & Message Cards */}
                    <div className="lg:col-span-7 flex flex-col justify-center">

                        {/* Eyebrow / Category Tag */}
                        <div className="inline-flex items-center mb-3">
                            <span className="text-[0.78rem] font-black tracking-[0.3em] text-[#6E8F19] uppercase">
                                PRESIDENCY REMARKS
                            </span>
                        </div>

                        {/* Name & Title with BSSC Brand Stroke */}
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-2">
                            Yonggara Halim Senata
                        </h2>

                        <p className="text-slate-500 font-semibold text-base sm:text-lg mb-6 flex items-center gap-2">
                            <span>Chairman of BSSC 16th Presidency</span>
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-300" />
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">2025 / 2026</span>
                        </p>

                        {/* Mini BSSC 4-color stripe */}
                        <div className="flex h-1 w-32 rounded-full overflow-hidden mb-8">
                            <div className="w-1/4 bg-bssc-yellow" />
                            <div className="w-1/4 bg-bssc-blue" />
                            <div className="w-1/4 bg-bssc-green" />
                            <div className="w-1/4 bg-bssc-purple" />
                        </div>

                        {/* Dual Message Cards with Brand Nuances */}
                        <div className="space-y-5">

                            {/* Pesan Card - Highlighted with Quotation Style */}
                            <div className="relative bg-white rounded-3xl p-6 sm:p-7 border border-[#ADD24B]/30 shadow-[0_8px_30px_-6px_rgba(173,210,75,0.12)] hover:shadow-[0_12px_32px_-6px_rgba(173,210,75,0.2)] transition-all duration-300">
                                <div className="flex items-center mb-3">
                                    <h4 className="text-xs font-extrabold tracking-[0.2em] text-[#6E8F19] uppercase">
                                        PESAN CHAIRMAN
                                    </h4>
                                </div>
                                <p className="text-slate-700 italic text-[1.05rem] sm:text-[1.12rem] font-medium leading-relaxed">
                                    &ldquo;Integritas sebuah bangsa di masa depan ditentukan oleh seberapa baik kita menjaga kebenaran informasi di masa sekarang.&rdquo;
                                </p>
                            </div>

                            {/* Harapan Card - Clean Elevated Background with Icon Accent */}
                            <div className="relative bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.03)] hover:border-slate-300 transition-all duration-300">
                                <div className="flex items-center mb-3">
                                    <h4 className="text-xs font-extrabold tracking-[0.2em] text-[#367CB7] uppercase">
                                        HARAPAN BERSAMA
                                    </h4>
                                </div>
                                <p className="text-slate-600 text-[0.96rem] sm:text-[1.02rem] leading-relaxed font-normal">
                                    Harapan kami adalah membangun sebuah warisan digital yang tidak hanya masif secara data, namun memiliki makna yang mendalam bagi generasi mendatang. Kami mengundang seluruh elemen untuk berkolaborasi dalam menjaga marwah informasi.
                                </p>

                                {/* Handwritten slogan accent at bottom right */}
                                <div className="mt-4 pt-3 border-t border-slate-200/60 flex justify-end">
                                    <span className="font-[family-name:var(--font-caveat)] text-xl sm:text-2xl font-bold text-[#6E8F19] select-none">
                                        Together, Yes We Can!
                                    </span>
                                </div>
                            </div>

                        </div>

                    </div>

                </div>
            </div>
        </section>
    );
}