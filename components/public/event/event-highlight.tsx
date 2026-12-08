import Image from "next/image";
import EventTag, { type EventCategory } from "./event-tag";

type EventHighlightProps = {
    category: EventCategory;
    title: string;
    description: string;
    image?: string;
    reversed?: boolean;
    date?: string;
};

export default function EventHighlight({
    category,
    title,
    description,
    image,
    reversed = false,
    date = "September 15, 2024",
}: EventHighlightProps) {
    return (
        <article className="relative grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Text Column */}
            <div className={`lg:col-span-6 flex flex-col justify-center ${reversed ? "lg:order-2 lg:pl-4" : "lg:pr-4"}`}>
                <div className="flex items-center gap-3 mb-4">
                    <EventTag category={category} />
                    <span className="text-xs font-semibold text-slate-400">
                        {date}
                    </span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight mb-4">
                    {title}
                </h2>

                {/* Subtle Mini Stripe */}
                <div className="flex h-1 w-20 rounded-full overflow-hidden mb-5">
                    <div className="w-1/4 bg-[#F4B344]" />
                    <div className="w-1/4 bg-[#63A4D9]" />
                    <div className="w-1/4 bg-[#ADD24B]" />
                    <div className="w-1/4 bg-[#7F5EA9]" />
                </div>

                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-6">
                    {description}
                </p>

                <div className="pt-2">
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-bssc-blue select-none">
                        <span>Featured Event</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-bssc-blue" />
                        <span className="font-[family-name:var(--font-caveat)] capitalize text-base font-bold text-slate-600">
                            Unforgettable moments
                        </span>
                    </span>
                </div>
            </div>

            {/* Image Column */}
            <div className={`lg:col-span-6 relative flex justify-center ${reversed ? "lg:order-1" : ""}`}>
                {/* Backing decorative glow */}
                <div className="absolute inset-0 bg-gradient-to-tr from-[#63A4D9]/20 via-[#7F5EA9]/15 to-[#F4B344]/20 rounded-[32px] transform rotate-2 scale-[1.02] -z-10 blur-xs" />

                {/* Main Image Frame */}
                <div className="group relative w-full aspect-[16/10] sm:aspect-[16/10] rounded-[28px] sm:rounded-[32px] overflow-hidden bg-white p-2.5 shadow-[0_16px_40px_-10px_rgba(15,23,42,0.12)] border border-slate-100 transition-transform duration-500 hover:scale-[1.01]">
                    <div className="relative w-full h-full rounded-[22px] sm:rounded-[24px] overflow-hidden bg-slate-100">
                        {image ? (
                            <Image
                                src={image}
                                alt={title}
                                unoptimized={image.startsWith("http")}
                                fill
                                className="object-cover"
                                sizes="(min-width: 1024px) 50vw, 100vw"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#63A4D9]/20 via-[#7F5EA9]/15 to-[#F4B344]/25 px-8 text-center text-xl font-black text-slate-500">{title}</div>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}

