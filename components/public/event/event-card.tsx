import Image from "next/image";
import EventTag, { type EventCategory } from "./event-tag";

export type { EventCategory } from "./event-tag";

type EventCardProps = {
    title: string;
    category: EventCategory;
    image?: string;
    date?: string;
    description?: string;
};

export default function EventCard({
    title,
    category,
    image,
    date = "September 15, 2024",
    description = "An energetic night where new boarders gather, socialize, and officially become part of the BSSC family.",
}: EventCardProps) {
    return (
        <article className="group relative bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 flex flex-col justify-between shadow-[0_8px_24px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_36px_-6px_rgba(99,164,217,0.15)] transition-all duration-300 hover:-translate-y-1.5 overflow-hidden">
            <div>
                {/* Image Container with rounded inner border */}
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100 mb-4">
                    {image ? (
                        <Image
                            src={image}
                            alt={title}
                            unoptimized={image.startsWith("http")}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#63A4D9]/20 via-[#7F5EA9]/15 to-[#F4B344]/25 px-6 text-center text-sm font-bold text-slate-500">{title}</div>
                    )}
                </div>

                <div className="flex items-center justify-between gap-2 mb-2">
                    <EventTag category={category} />
                    <span className="text-[0.72rem] font-semibold text-slate-400">
                        {date}
                    </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight leading-snug group-hover:text-bssc-blue transition-colors">
                    {title}
                </h3>

                <p className="mt-2 line-clamp-2 text-sm text-slate-500 leading-relaxed">
                    {description}
                </p>
            </div>
        </article>
    );
}

