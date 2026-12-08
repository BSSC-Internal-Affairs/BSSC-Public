import DotField from "@/components/ui/dot-field";

export default function EventHero() {
    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC]/40 to-white py-16 sm:py-20 lg:py-24">
            {/* Interactive DotField Background */}
            <DotField
                className="z-0"
                dotSize={2.4}
                gap={28}
                hoverRadius={130}
                repelStrength={22}
                maxScale={2.5}
                glow={true}
                baseColor="rgba(203, 213, 225, 0.45)"
                accentColors={["#63A4D9", "#7F5EA9", "#F4B344", "#ADD24B"]}
                ambientWave={true}
            />

            {/* Ambient Pastel Glows */}
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-gradient-to-tr from-sky-100/40 via-purple-100/30 to-amber-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

            {/* Corner Decorative Dot Matrices */}
            <div className="absolute top-8 left-8 sm:left-14 grid grid-cols-4 gap-2 opacity-30 pointer-events-none select-none">
                {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#63A4D9]" />
                ))}
            </div>
            <div className="absolute bottom-8 right-8 sm:right-14 grid grid-cols-4 gap-2 opacity-30 pointer-events-none select-none">
                {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#7F5EA9]" />
                ))}
            </div>

            <div className="relative z-10 max-w-5xl mx-auto px-6 text-center flex flex-col items-center">
                {/* Eyebrow */}
                <div className="inline-flex items-center mb-4">
                    <span className="text-[0.78rem] font-bold tracking-[0.4em] text-bssc-blue uppercase">
                        EVENTS &amp; EXPERIENCES
                    </span>
                </div>

                {/* Main Heading */}
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#0F172A] tracking-tight leading-tight">
                    Past Events &amp;{" "}
                    <span className="text-bssc-blue">
                        Gallery
                    </span>
                </h1>

                {/* Clean BSSC 4-Color Stripe */}
                <div className="flex h-1.5 w-full max-w-[280px] sm:max-w-[340px] rounded-full overflow-hidden shadow-xs my-5">
                    <div className="w-1/4 bg-bssc-yellow" />
                    <div className="w-1/4 bg-bssc-blue" />
                    <div className="w-1/4 bg-bssc-green" />
                    <div className="w-1/4 bg-bssc-purple" />
                </div>

                {/* Tagline in Caveat font */}
                <div className="relative inline-block mb-3">
                    <p className="font-[family-name:var(--font-caveat)] text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-700 italic select-none">
                        Memories that last, connections that matter!
                    </p>
                </div>

                {/* Subtitle description */}
                <p className="max-w-xl text-slate-500 text-sm sm:text-base lg:text-lg leading-relaxed">
                    Relive the heartfelt journeys, vibrant activities, and unforgettable milestones of the BINUS Square Student Committee.
                </p>
            </div>
        </section>
    );
}

