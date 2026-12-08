import { type EventCategory } from "./event-card";
import PastEvents from "./past-events";
import GallerySection from "./gallery";
import EventHighlight from "./event-highlight";
import EventHero from "./event-hero";

const pastEvents: Array<{
    title: string;
    category: EventCategory;
    image?: string;
    date: string;
    description: string;
}> = [
        {
            title: "BSSC Squarelympic 2026: Power Up! Crash the Quest",
            category: "Sports",
            image: "/images/events/2026/squarelympic.webp",
            date: "October 10 - 11, 2026",
            description: "A Pokémon-themed weekend of table tennis, 9-ball billiards, Mobile Legends and Fun Match games across the Exhibition Hall, Oak Room and Lounge.",
        },
        {
            title: "BSSC Senior Cadre Forming 2026",
            category: "Development",
            image: "/images/events/2026/senior-cadre.webp",
            date: "June 13 - 14, 2026",
            description: "\"The Next Chapter Begins With Us\": two days of leadership sessions on personal branding, strategic management, regeneration and good organization governance.",
        },
        {
            title: "BSSC Shine 2026",
            category: "Social",
            image: "/images/events/2026/shine.webp",
            date: "May 16 - 31, 2026",
            description: "A community service program at Pondok Kasih Agape orphanage that built literacy, numeracy and logical thinking through games and small-group mentoring.",
        },
        {
            title: "Basic Design Training Program 2026",
            category: "Development",
            image: "/images/events/2026/basic-design.webp",
            date: "May 13, 2026",
            description: "\"Beyond the Canvas, Expand Your Creativity!\": design principles, visual hierarchy and color theory, ending with a poster challenge in pairs.",
        },
        {
            title: "BSSC Gathering 16th Presidency",
            category: "Social",
            image: "/images/events/2026/gathering.webp",
            date: "May 3, 2026",
            description: "\"A Journey Back to You\": a full day at Taman Mini Indonesia Indah with icebreakers, group cheers, games and a closing reflection at the art gallery.",
        },
        {
            title: "BSSC Art Workshop 2026",
            category: "Development",
            image: "/images/events/2026/art-workshop.webp",
            date: "April 25, 2026",
            description: "\"Terrarium: Create Your Own Garden\": a hands-on workshop at the Oak Room where participants built their own terrariums after nature-themed games.",
        },
        {
            title: "BSSC Sports Weekend 2026",
            category: "Sports",
            image: "/images/events/2026/sports-weekend.webp",
            date: "March 7, 2026",
            description: "\"Compete, Conquer, Collect\": boarders played Mobile Legends, Chess Dice, table soccer and darts at the BINUS Square Lounge, collecting a stamp for every game.",
        },
        {
            title: "BSSC MC Training Program 2026",
            category: "Development",
            image: "/images/events/2026/mc-training.webp",
            date: "February 21, 2026",
            description: "A training evening for BSSC activists on confidence, intonation and improvisation as Master of Ceremony, with a demo and a group simulation.",
        },
    ];

export default function EventGallery() {
    return (
        <>
            <EventHero />

            {/* Featured Event 1 */}
            <section className="relative overflow-hidden bg-white py-16 sm:py-20 lg:py-24">
                {/* Subtle decorative background glow */}
                <div className="absolute top-1/2 -left-32 w-96 h-96 bg-amber-100/35 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
                <div className="mx-auto max-w-7xl px-6 lg:px-12 relative z-10">
                    <EventHighlight
                        category="Social"
                        title="BSSC WONDER 2026: The Golden Quest, Surpassing Limits"
                        description="A Fresher's Week for incoming boarders at the BINUS Square Hall of Residence, set in a &quot;Camp Half-Blood&quot; world. Ten cabins named after Greek gods took on five game posts, hunted hidden drachmas and closed with a Performance Battle."
                        image="/images/events/2026/wonder.webp"
                        date="September 5 - 6, 2026"
                    />
                </div>
            </section>

            {/* Featured Event 2 (Reversed) */}
            <section className="relative overflow-hidden bg-[#FAFCFF] py-16 sm:py-20 lg:py-24 border-y border-slate-100">
                {/* Subtle decorative background glow */}
                <div className="absolute top-1/2 -right-32 w-96 h-96 bg-sky-100/40 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
                <div className="mx-auto max-w-7xl px-6 lg:px-12 relative z-10">
                    <EventHighlight
                        reversed
                        category="Development"
                        title="BSSC Company Visit 2026: Echoes of Otsuka"
                        description="Boarders went behind the scenes of PT Amerta Indah Otsuka, an FMCG company, to see its branding, product development and automated bottling lines, then shared a Q&A and a merchandise exchange."
                        image="/images/events/2026/comvis.webp"
                        date="September 11, 2026"
                    />
                </div>
            </section>

            {/* Past Events Grid Section */}
            <section className="relative overflow-hidden bg-white py-20 lg:py-28">
                {/* Ambient backdrop glow */}
                <div className="absolute bottom-0 left-1/3 w-[500px] h-[300px] bg-purple-100/25 rounded-full blur-3xl pointer-events-none" />

                {/* Top Dotted Grid Accent */}
                <div className="absolute top-10 left-8 sm:left-14 grid grid-cols-4 gap-2 opacity-25 pointer-events-none select-none">
                    {Array.from({ length: 16 }).map((_, i) => (
                        <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#63A4D9]" />
                    ))}
                </div>

                <div className="mx-auto max-w-7xl px-6 lg:px-12 relative z-10">
                    {/* Section Header styled like Home Division/Vision */}
                    <div className="flex flex-col items-center justify-center text-center mb-14 sm:mb-16">
                        <div className="flex items-center justify-center gap-4 mb-3">
                            <span className="h-[2px] w-12 sm:w-16 bg-slate-300 rounded-full" />
                            <span className="text-xs sm:text-sm font-bold tracking-[0.35em] text-slate-500 uppercase">
                                ARCHIVE &amp; MEMORIES
                            </span>
                            <span className="h-[2px] w-12 sm:w-16 bg-slate-300 rounded-full" />
                        </div>

                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#0F172A]">
                            Past Events
                        </h2>

                        {/* Clean BSSC 4-Color Stripe */}
                        <div className="w-full max-w-[240px] sm:max-w-[300px] mx-auto mt-4 h-1.5 rounded-full overflow-hidden flex shadow-xs">
                            <div className="w-1/4 bg-[#F4B344]" />
                            <div className="w-1/4 bg-[#63A4D9]" />
                            <div className="w-1/4 bg-[#ADD24B]" />
                            <div className="w-1/4 bg-[#7F5EA9]" />
                        </div>

                        <p className="mt-4 text-slate-600 max-w-2xl text-sm sm:text-base">
                            Browse through our historic events, collaborative student initiatives, and unforgettable community milestones.
                        </p>
                    </div>

                    <PastEvents events={pastEvents} />
                </div>
            </section>

            {/* Gallery Section */}
            <GallerySection />
        </>
    );
}

