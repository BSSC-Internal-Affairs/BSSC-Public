import Image from "next/image";

export default function Introduction() {
    return (
        <section className="relative overflow-hidden bg-[#FAFCFF] w-full py-20 lg:py-28">
            {/* Background Decorative Blobs / Waves */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-purple-100/35 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-gradient-to-tl from-emerald-100/30 via-sky-100/30 to-purple-100/20 rounded-full blur-3xl pointer-events-none translate-x-1/4 translate-y-1/4" />

            {/* Floating Dotted Matrix Accent (Top Right) */}
            <div className="absolute top-10 right-8 lg:right-16 grid grid-cols-6 gap-2.5 opacity-30 pointer-events-none select-none">
                {Array.from({ length: 24 }).map((_, i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#63A4D9]" />
                ))}
            </div>

            {/* Organic Bottom Wave Shape Overlay */}
            <div className="absolute -bottom-10 left-0 w-full overflow-hidden leading-none pointer-events-none opacity-40 z-0">
                <svg viewBox="0 0 1440 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
                    <path
                        d="M0 90C180 140 360 170 540 140C720 110 900 30 1080 50C1260 70 1380 130 1440 160V220H0V90Z"
                        fill="url(#wave-grad)"
                    />
                    <defs>
                        <linearGradient id="wave-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#818CF8" stopOpacity="0.2" />
                            <stop offset="60%" stopColor="#6EE7B7" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.2" />
                        </linearGradient>
                    </defs>
                </svg>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
                {/* "ABOUT US" Top Badge */}
                <div className="inline-flex items-center mb-8 lg:mb-12">
                    <span className="text-[0.8rem] font-extrabold tracking-[0.45em] text-[#6366F1] uppercase">
                        ABOUT US
                    </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">

                    {/* Left Column - Playful Organic Cards Grid (7 cols on desktop) */}
                    <div className="lg:col-span-6 relative flex justify-center items-center">

                        {/* Floating Decorative Elements around card collage */}
                        {/* Purple Heart Badge on Top-Left */}
                        <div className="absolute -top-6 -left-3 sm:-left-6 z-20 bg-white/90 backdrop-blur-sm p-3 rounded-2xl shadow-[0_8px_20px_-4px_rgba(127,94,169,0.2)] border border-purple-100 flex items-center justify-center rotate-[-12deg] hover:scale-110 transition-transform">
                            <svg className="w-6 h-6 text-[#7F5EA9]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                            </svg>
                        </div>

                        {/* Colorful Confetti Drops (Top Right of collage) */}
                        <div className="absolute top-0 right-6 sm:right-10 z-10 pointer-events-none select-none">
                            <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none">
                                <ellipse cx="8" cy="12" rx="3" ry="7" transform="rotate(-30 8 12)" fill="#ADD24B" />
                                <ellipse cx="26" cy="18" rx="3.5" ry="7" transform="rotate(40 26 18)" fill="#63A4D9" />
                                <ellipse cx="28" cy="34" rx="2.5" ry="6" transform="rotate(70 28 34)" fill="#F4B344" />
                            </svg>
                        </div>

                        {/* Colorful Confetti Drops (Left of purple card) */}
                        <div className="absolute top-1/2 -left-4 z-10 pointer-events-none select-none">
                            <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none">
                                <ellipse cx="10" cy="8" rx="2.5" ry="6" transform="rotate(15 10 8)" fill="#63A4D9" />
                                <ellipse cx="8" cy="22" rx="3.5" ry="7" transform="rotate(-45 8 22)" fill="#F4B344" />
                                <ellipse cx="16" cy="32" rx="2.5" ry="6" transform="rotate(35 16 32)" fill="#ADD24B" />
                            </svg>
                        </div>

                        {/* Playful Spiral Doodles (Bottom-Left) */}
                        <div className="absolute -bottom-6 left-12 z-20 pointer-events-none select-none">
                            <svg className="w-8 h-8 text-[#7F5EA9]/80" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                                <path d="M6 16C6 11 10 7 15 7C20 7 24 11 24 16C24 20 20 23 16 23C12 23 10 20 10 17C10 14 13 12 16 12C18 12 20 14 20 16" />
                            </svg>
                        </div>

                        {/* Main Grid: 2 columns overlapping cards */}
                        <div className="grid grid-cols-2 gap-4 sm:gap-6 w-full max-w-[500px] relative z-10">

                            {/* Top Left: Lounge Image (Tilted slightly counter-clockwise with white border) */}
                            <div className="group relative rounded-3xl p-2.5 bg-white shadow-[0_12px_32px_-6px_rgba(0,0,0,0.12)] -rotate-3 hover:rotate-0 transition-transform duration-300">
                                <div className="relative w-full h-full rounded-2xl overflow-hidden">
                                    <Image
                                        src="/images/discussion.JPG"
                                        alt="BINUS Square Student Lounge"
                                        fill
                                        sizes="(max-width: 768px) 50vw, 250px"
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                </div>
                            </div>

                            {/* Top Right: Yellow Card "Learn Create Grow" */}
                            <div className="relative rounded-3xl bg-gradient-to-br from-[#FBBF24] to-[#F59E0B] p-6 text-white shadow-[0_14px_30px_-6px_rgba(245,158,11,0.4)] rotate-2 hover:rotate-0 transition-transform duration-300 flex flex-col items-center justify-center text-center">
                                {/* Subtle inner wave shine */}
                                <div className="absolute inset-0 bg-white/10 rounded-3xl [clip-path:polygon(0_0,100%_0,100%_45%,0_75%)] pointer-events-none" />

                                {/* Lightbulb Icon with playful rays */}
                                <div className="relative mb-3">
                                    <svg className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.9 1.2 1.5 1.5 2.5" />
                                        <path d="M9 18h6" />
                                        <path d="M10 22h4" />
                                    </svg>
                                </div>

                                {/* Caveat handwritten script for "Learn Create Grow" */}
                                <p className="font-[family-name:var(--font-caveat)] text-2xl sm:text-3xl font-bold leading-tight tracking-wide drop-shadow-xs select-none">
                                    Learn<br />Create<br />Grow
                                </p>
                            </div>

                            {/* Bottom Left: Purple Card "More Than Just a Campus" */}
                            <div className="relative rounded-3xl bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] p-6 text-white shadow-[0_14px_30px_-6px_rgba(124,58,237,0.38)] -rotate-2 hover:rotate-0 transition-transform duration-300 flex flex-col items-center justify-center text-center">
                                {/* Internal playful curved wave */}
                                <div className="absolute inset-0 bg-white/10 rounded-3xl [clip-path:polygon(0_30%,100%_15%,100%_100%,0_100%)] pointer-events-none" />

                                {/* Users/Community Icon */}
                                <div className="relative mb-3">
                                    <svg className="w-11 h-11 text-white" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                                    </svg>
                                </div>

                                {/* Caveat handwritten script */}
                                <p className="font-[family-name:var(--font-caveat)] text-xl sm:text-2xl font-bold leading-snug tracking-wide select-none">
                                    More<br />Than Just<br />a Campus
                                </p>
                            </div>

                            {/* Bottom Right: BINUS Square Building Image (Tilted with white framing) */}
                            <div className="group relative rounded-3xl p-2.5 bg-white shadow-[0_14px_34px_-6px_rgba(0,0,0,0.14)] rotate-3 hover:rotate-0 transition-transform duration-300">
                                <div className="relative w-full h-full rounded-2xl overflow-hidden">
                                    <Image
                                        src="/images/people.JPG"
                                        alt="BINUS Square Building Architecture"
                                        fill
                                        sizes="(max-width: 768px) 50vw, 250px"
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Right Column - Text Content & Handwritten Accents (6 cols) */}
                    <div className="lg:col-span-6 space-y-6 lg:pl-4">

                        {/* Header Section with Rainbow Top Bar */}
                        <div className="space-y-2">
                            {/* Rainbow Stripe */}
                            <div className="flex h-1.5 w-28 rounded-full overflow-hidden mb-3">
                                <div className="w-1/4 bg-[#F4B344]" />
                                <div className="w-1/4 bg-[#63A4D9]" />
                                <div className="w-1/4 bg-[#ADD24B]" />
                                <div className="w-1/4 bg-[#7F5EA9]" />
                            </div>

                            {/* Subtitle / Eyebrow */}
                            <p className="text-xs sm:text-sm font-bold tracking-[0.35em] text-[#64748B] uppercase">
                                INTRODUCTION TO
                            </p>

                            {/* Huge BSSC Title + "Small Steps Big Impact" Doodled Quote */}
                            <div className="flex flex-wrap items-baseline justify-between gap-4">
                                <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-none">
                                    <span className="text-[#F4B344]">B</span>
                                    <span className="text-[#63A4D9]">S</span>
                                    <span className="text-[#ADD24B]">S</span>
                                    <span className="text-[#7F5EA9]">C</span>
                                </h2>

                                {/* Handwritten "Small Steps Big Impact" with sparkle rays & swoosh */}
                                <div className="relative inline-block -rotate-6 select-none">
                                    <div className="flex items-center gap-1.5">
                                        <span className="font-[family-name:var(--font-caveat)] text-2xl sm:text-3xl font-bold text-[#63A4D9]">
                                            Small Steps<br />Big Impact
                                        </span>
                                        {/* Sparkle lines */}
                                        <svg className="w-5 h-5 text-[#63A4D9] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                                            <path d="M12 3v3M19 7l-2 2M21 14h-3M18 20l-2-2" />
                                        </svg>
                                    </div>
                                    {/* Curved Swoosh Underline */}
                                    <svg className="w-full h-3 text-[#63A4D9] -mt-1" viewBox="0 0 100 12" fill="none">
                                        <path d="M3 7C25 2 75 2 97 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Paragraph Descriptions */}
                        <div className="space-y-4 text-[#475569] text-base sm:text-lg leading-relaxed">
                            <p>
                                <span className="font-semibold text-slate-800">BSSC</span> is a student organization based on BINUS Square exclusive for the boarders. We aim to develop boarder&apos;s soft skills, in the areas of leadership, teamwork, planning & organization. We also provide opportunities for boarders to channel their ideas, interests, and talents.
                            </p>
                            <p className="text-[#64748B] text-sm sm:text-base">
                                Dedicated to building an enriching, warm, and active community where boarders grow together beyond the classroom, turning residential living into an unforgettable journey.
                            </p>
                        </div>

                        {/* Social Media Buttons with Playful Sparkle Accents */}
                        <div className="pt-2 flex items-center gap-4">
                            {/* LinkedIn */}
                            <a
                                href="https://www.linkedin.com/company/binus-square-student-committee"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="LinkedIn BSSC"
                                className="group w-14 h-14 rounded-2xl bg-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] border border-slate-100 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-[0_8px_25px_-4px_rgba(99,164,217,0.35)] hover:border-[#63A4D9]/40"
                            >
                                <svg className="w-6 h-6 text-[#0A66C2] transition-transform duration-300 group-hover:scale-110" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.16-3.66c-1.08 0-1.8.6-2.12 1.18v-1h-2.28v8.78h2.28v-4.88c0-.25.02-.5.1-.68.2-.5.67-1.03 1.46-1.03 1.03 0 1.44.8 1.44 1.96v4.63h2.28M6.88 8.56a1.32 1.32 0 1 0 0-2.64 1.32 1.32 0 0 0 0 2.64m1.14 9.94V9.72H5.74v8.78h2.28z" />
                                </svg>
                            </a>

                            {/* TikTok */}
                            <a
                                href="https://www.tiktok.com/@bs_stucom"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="TikTok BSSC"
                                className="group w-14 h-14 rounded-2xl bg-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] border border-slate-100 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-[0_8px_25px_-4px_rgba(0,0,0,0.18)] hover:border-slate-300"
                            >
                                <svg className="w-6 h-6 text-slate-900 transition-transform duration-300 group-hover:scale-110" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93v7.2c0 1.63-.3 3.28-1.13 4.7-.91 1.55-2.45 2.69-4.22 3.12-1.74.42-3.6.35-5.26-.37-1.66-.72-3.05-1.99-3.88-3.56-.84-1.57-1.1-3.41-.75-5.16.35-1.76 1.4-3.32 2.87-4.32 1.48-1.01 3.28-1.43 5.06-1.2v4.06c-.84-.1-1.7.07-2.42.5-.72.43-1.25 1.1-1.5 1.9-.24.8-.13 1.69.29 2.41.42.72 1.11 1.25 1.93 1.46.82.2 1.7.07 2.42-.35.73-.42 1.29-1.09 1.53-1.89.24-.8.15-1.68-.26-2.4-.18-.32-.42-.6-.7-.84V.02z" />
                                </svg>
                            </a>

                            {/* Instagram with Colorful Gradient Icon */}
                            <div className="relative inline-flex items-center">
                                <a
                                    href="https://www.instagram.com/bs.stucom/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Instagram BSSC"
                                    className="group w-14 h-14 rounded-2xl bg-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] border border-slate-100 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-[0_8px_25px_-4px_rgba(225,48,108,0.3)] hover:border-pink-200"
                                >
                                    <svg className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none">
                                        <defs>
                                            <radialGradient id="ig-grad" cx="20%" cy="100%" r="150%">
                                                <stop offset="0%" stopColor="#fdf497" />
                                                <stop offset="5%" stopColor="#fdf497" />
                                                <stop offset="45%" stopColor="#fd5949" />
                                                <stop offset="60%" stopColor="#d6249f" />
                                                <stop offset="90%" stopColor="#285AEB" />
                                            </radialGradient>
                                        </defs>
                                        <rect x="2" y="2" width="20" height="20" rx="5" stroke="url(#ig-grad)" strokeWidth="2.3" />
                                        <circle cx="12" cy="12" r="4.5" stroke="url(#ig-grad)" strokeWidth="2.3" />
                                        <circle cx="17.5" cy="6.5" r="1.3" fill="url(#ig-grad)" />
                                    </svg>
                                </a>
                            </div>

                            {/* YouTube with Colorful Gradient Icon */}
                            <div className="relative inline-flex items-center">
                                <a
                                    href="https://www.youtube.com/@BSSCofficial"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="YouTube BSSC"
                                    className="group w-14 h-14 rounded-2xl bg-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] border border-slate-100 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-[0_8px_25px_-4px_rgba(255,0,0,0.3)] hover:border-red-200"
                                >
                                    <svg
                                        className="w-6 h-6 transition-transform duration-300 group-hover:scale-110"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <defs>
                                            <linearGradient
                                                id="youtube-grad"
                                                x1="3"
                                                y1="21"
                                                x2="21"
                                                y2="3"
                                                gradientUnits="userSpaceOnUse"
                                            >
                                                <stop offset="0%" stopColor="#FFB800" />
                                                <stop offset="35%" stopColor="#FF4B2B" />
                                                <stop offset="65%" stopColor="#FF006E" />
                                                <stop offset="100%" stopColor="#8A2BE2" />
                                            </linearGradient>
                                        </defs>

                                        {/* YouTube rounded rectangle */}
                                        <path
                                            d="M21.58 7.19C21.35 6.33 20.67 5.65 19.81 5.42C18.25 5 12 5 12 5C12 5 5.75 5 4.19 5.42C3.33 5.65 2.65 6.33 2.42 7.19C2 8.75 2 12 2 12C2 12 2 15.25 2.42 16.81C2.65 17.67 3.33 18.35 4.19 18.58C5.75 19 12 19 12 19C12 19 18.25 19 19.81 18.58C20.67 18.35 21.35 17.67 21.58 16.81C22 15.25 22 12 22 12C22 12 22 8.75 21.58 7.19Z"
                                            fill="url(#youtube-grad)"
                                        />

                                        {/* Play button */}
                                        <path
                                            d="M10 15.5L15 12L10 8.5V15.5Z"
                                            fill="white"
                                        />
                                    </svg>
                                </a>

                                {/* Sparkle bursts beside YouTube */}
                                <div className="ml-2.5 flex flex-col gap-1 select-none pointer-events-none">
                                    <span className="w-3.5 h-0.5 bg-[#F4B344] rounded-full rotate-45" />
                                    <span className="w-4 h-0.5 bg-[#ADD24B] rounded-full" />
                                    <span className="w-3.5 h-0.5 bg-[#7F5EA9] rounded-full -rotate-45" />
                                </div>
                            </div>
                        </div>

                    </div>

                </div>
            </div>
        </section >
    );
}
