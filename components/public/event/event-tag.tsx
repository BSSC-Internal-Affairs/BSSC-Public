export type EventCategory = "Social" | "Development" | "Sports" | "Culture";

const categoryStyles: Record<EventCategory, string> = {
    Social: "bg-bssc-yellow",
    Development: "bg-bssc-blue",
    Sports: "bg-bssc-purple",
    Culture: "bg-bssc-green",
};

export default function EventTag({ category }: { category: EventCategory }) {
    return (
        <span className={`inline-flex rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wide text-white ${categoryStyles[category]}`}>
            {category}
        </span>
    );
}
