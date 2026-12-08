import Image from "next/image";
import Link from "next/link";

interface PartnerItem {
    id: number;
    name: string;
    category: string;
    logoUrl?: string;
    color: string;
}

export default function Partner() {
    // Partner items using images from public/images
    const partners: PartnerItem[] = [
        {
            id: 1,
            name: "HIMPAR (Pariwisata)",
            category: "Media Partner",
            logoUrl: "/images/himpar.png",
            color: "#63A4D9",
        },
        {
            id: 2,
            name: "KBMK",
            category: "Media Partner",
            logoUrl: "/images/kbmk.png",
            color: "#ADD24B",
        },
        {
            id: 3,
            name: "HIMFOODTECH",
            category: "Media Partner",
            logoUrl: "/images/himfoodtech.png",
            color: "#F4B344",
        }
    ];

    return (
        <section className="relative w-full overflow-hidden bg-white py-20 lg:py-28 border-t border-slate-100">
            {/* Ambient Background Glows */}
            <div className="absolute top-1/2 -left-24 w-80 h-80 rounded-full bg-amber-100/35 blur-3xl pointer-events-none -translate-y-1/2" />
            <div className="absolute top-1/2 -right-24 w-80 h-80 rounded-full bg-sky-100/40 blur-3xl pointer-events-none -translate-y-1/2" />

            {/* Dotted Matrix Accents */}
            <div className="absolute top-10 left-8 sm:left-14 grid grid-cols-4 gap-2 opacity-25 pointer-events-none select-none">
                {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#63A4D9]" />
                ))}
            </div>
            <div className="absolute bottom-10 right-8 sm:right-14 grid grid-cols-4 gap-2 opacity-25 pointer-events-none select-none">
                {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#7F5EA9]" />
                ))}
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">

                {/* Section Header */}
                <div className="flex flex-col items-center justify-center text-center mb-16 sm:mb-20">
                    {/* Eyebrow badge */}
                    <div className="flex items-center justify-center gap-4 mb-3">
                        <span className="h-[2px] w-12 sm:w-16 bg-slate-300 rounded-full" />
                        <span className="text-xs sm:text-sm font-bold tracking-[0.35em] text-slate-500 uppercase">
                            COLLABORATIONS & SPONSORS
                        </span>
                        <span className="h-[2px] w-12 sm:w-16 bg-slate-300 rounded-full" />
                    </div>

                    {/* Main Title */}
                    <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-[#0F172A]">
                        Our Partners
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
                        Valued organizations, media channels, and institutions partnering with BSSC to empower boarders and ignite meaningful experiences.
                    </p>
                </div>

                {/* Partners Interactive Grid */}
                <div className="flex flex-wrap justify-center gap-5 sm:gap-6 mb-16">
                    {partners.map((partner) => (
                        <div
                            key={partner.id}
                            className="group relative w-[calc(50%-0.625rem)] sm:w-[calc(50%-0.75rem)] md:w-[calc(33.333%-1rem)] lg:w-[calc(20%-1.2rem)] bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 flex flex-col items-center justify-between text-center aspect-[1/1.12] shadow-[0_8px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_16px_36px_-6px_rgba(0,0,0,0.1)] transition-all duration-300 hover:-translate-y-1.5 cursor-pointer overflow-hidden"
                        >
                            {/* Subtle top indicator bar */}
                            <div
                                className="absolute top-0 left-6 right-6 h-1 rounded-b-full transition-all duration-300 group-hover:h-1.5"
                                style={{ backgroundColor: partner.color }}
                            />

                            {/* Center Logo Image Container */}
                            <div className="w-full flex-1 flex items-center justify-center p-2 my-1">
                                <div className="relative w-20 h-20 sm:w-24 sm:h-24 transition-transform duration-300 group-hover:scale-110">
                                    {partner.logoUrl ? (
                                        <Image
                                            src={partner.logoUrl}
                                            alt={`${partner.name} logo`}
                                            fill
                                            className="object-contain"
                                        />
                                    ) : (
                                        <div className="w-full h-full rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 font-bold text-xs">
                                            LOGO
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Partner Info */}
                            <div className="w-full pt-2 border-t border-slate-100/80">
                                <h3 className="font-extrabold text-slate-800 text-xs sm:text-sm leading-snug mb-1 px-1 group-hover:text-[#63A4D9] transition-colors truncate">
                                    {partner.name}
                                </h3>

                                <span className="text-[0.68rem] font-semibold tracking-wider uppercase text-slate-400 block truncate">
                                    {partner.category}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Partnership Callout Banner */}
                <div className="relative rounded-3xl bg-white border border-slate-200/80 p-8 sm:p-10 shadow-[0_10px_35px_-10px_rgba(0,0,0,0.05)] flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
                    {/* Background gradient splash */}
                    <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-sky-50/70 via-indigo-50/30 to-transparent pointer-events-none" />

                    <div className="relative z-10 text-center md:text-left">
                        <span className="text-xs font-black tracking-[0.25em] text-[#63A4D9] uppercase block mb-1">
                            BECOME OUR PARTNER
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
                            Want to collaborate with BSSC?
                        </h3>
                        <p className="text-slate-600 text-sm sm:text-base max-w-xl">
                            We welcome sponsorships, media collaborations, and strategic initiatives to create remarkable programs together.
                        </p>
                    </div>

                    <div className="relative z-10 shrink-0">
                        <Link
                            href="/bssc/contact"
                            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#63A4D9] to-[#4588C0] text-white font-bold text-sm shadow-md shadow-[#63A4D9]/25 hover:shadow-lg hover:shadow-[#63A4D9]/40 hover:-translate-y-0.5 transition-all duration-300"
                        >
                            <span>Contact Us</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                            </svg>
                        </Link>
                    </div>
                </div>

            </div>
        </section>
    );
}