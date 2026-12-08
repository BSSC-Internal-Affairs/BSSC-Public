"use client";

import { useState } from "react";
import { Award, Calendar, ExternalLink, Layers, Search, Trophy, RotateCcw, Sparkles } from "lucide-react";

import DotField from "@/components/ui/dot-field";
import Pagination from "@/components/public/pagination";

// Every record below comes from a public BSSC / BINUS Square post. `source` links to that post,
// so each result can be checked. Only results that the posts actually name are listed.
type Award = {
    label: string;
    // Podium order when there are three names (1st, 2nd, 3rd); otherwise the named winners.
    places: string[];
};

type Record = {
    id: number;
    title: string;
    program: string;
    type: "Competition" | "Training Award" | "Event Games" | "Boarder Recognition";
    year: number;
    date: string;
    accent: string;
    summary: string;
    awards: Award[];
    source: string;
};

const RECORDS: Record[] = [
    {
        id: 1,
        title: "BSSC Squarelympic 2026: Power Up! Crash the Quest",
        program: "Squarelympic",
        type: "Competition",
        year: 2026,
        date: "10 - 11 Oct 2026",
        accent: "#63A4D9",
        summary: "Two-day Pokémon-themed sports, e-sports and Fun Match event at BINUS Square. Ayam Esport won the Mobile Legends final 2-0 against Pekalongan Jaya BSQ Jaya.",
        awards: [
            { label: "9-ball billiards", places: ["Fernedes Lenz Kurniawan", "Richard Sentosa", "Dylan Anderson Tan"] },
            { label: "Table tennis", places: ["Cliffton Hans Setiabudi", "Hasan Kamil Fatahillah", "Vincent Jonathan"] },
            { label: "Mobile Legends", places: ["Ayam Esport", "Pekalongan Jaya BSQ Jaya", "Aurora ID"] },
        ],
        source: "https://student-activity.binus.ac.id/bssc/2026/10/power-up-crash-the-quest/",
    },
    {
        id: 2,
        title: "Basic Design Training Program 2026",
        program: "Training Program",
        type: "Training Award",
        year: 2026,
        date: "13 May 2026",
        accent: "#7F5EA9",
        summary: "Seven two-person groups designed a poster in 45 minutes. The speakers reviewed every poster and gave three awards.",
        awards: [
            { label: "Most Precise", places: ["Group 1: Marsya Growijaya and Verleen Velisia"] },
            { label: "Best Visual", places: ["Group 3: Beatrice Hanna Gunawan and Grissella Evelyn Yu"] },
            { label: "Best Delivery", places: ["Group 2: Angwen Cahyono and Elxinvy Caitlyn Gunawan"] },
        ],
        source: "https://student-activity.binus.ac.id/bssc/2026/05/basic-design-training-program-2026-beyond-the-canvas-expand-your-creativity/",
    },
    {
        id: 3,
        title: "BSSC Gathering 16th Presidency: A Journey Back to You",
        program: "Gathering",
        type: "Event Games",
        year: 2026,
        date: "3 May 2026",
        accent: "#ADD24B",
        summary: "A day at Taman Mini Indonesia Indah. Groups competed in the Time Bomb Puzzle, a Jeopardy quiz and the Bingo Blast challenge card.",
        awards: [
            { label: "Time Bomb Puzzle", places: ["Group 4"] },
            { label: "Jeopardy", places: ["Group 2"] },
            { label: "Bingo Blast (most challenges)", places: ["Group 2"] },
        ],
        source: "https://student-activity.binus.ac.id/bssc/2026/05/event-review-bssc-gathering-16th-presidency-a-journey-back-to-you/",
    },
    {
        id: 4,
        title: "BSSC MC Training Program 2026",
        program: "Training Program",
        type: "Training Award",
        year: 2026,
        date: "21 Feb 2026",
        accent: "#F4B344",
        summary: "The first event of the 16th Presidency. Groups performed MC simulations that trainer Michaela Vianca Pangaribuan judged for three awards.",
        awards: [
            { label: "Best Fluency", places: ["Group 3: Marsya Gowijaya and Jason Timothy Lie"] },
            { label: "Best Improvisation", places: ["Group 2: Angwen Cahyono and Syafadilla Anggraini"] },
            { label: "Best Confidence", places: ["Group 5: Abell Via Margaretha Rajagukguk H. and Adam Latif Gunawan"] },
        ],
        source: "https://student-activity.binus.ac.id/bssc/?p=6527",
    },
    {
        id: 5,
        title: "BSSC WONDER 2025",
        program: "Wonder",
        type: "Event Games",
        year: 2025,
        date: "2025",
        accent: "#F4B344",
        summary: "The annual welcoming event for new boarders. Groups wrote a Wonders Scroll narration, and the group with the most complete story won.",
        awards: [
            { label: "Favorite Winner (Day 1)", places: ["Group 6"] },
            { label: "Best Wonders Scroll (Day 1)", places: ["Group 5"] },
        ],
        source: "https://student-activity.binus.ac.id/bssc/?p=6454",
    },
    {
        id: 6,
        title: "Appreciation Night 2024",
        program: "BINUS Square",
        type: "Boarder Recognition",
        year: 2024,
        date: "6 Dec 2024",
        accent: "#7F5EA9",
        summary: "BINUS Square's annual night honoring its boarders. Six boarders won awards from BINUS Square, among them Kent Alber Fredson and Felicia Susanty, who chaired the BSSC 14th and 15th Presidency.",
        awards: [
            { label: "Boarders recognized", places: ["Felicia Susanty", "Kaywangi Savannah Jingga", "Kent Alber Fredson", "Hasan Kamil Fatahillah", "Adrian Marc Fedier Purnama", "Putri Lendy Kartika Sari"] },
        ],
        source: "https://binus.ac.id/binussquare/?p=5683",
    },
    {
        id: 7,
        title: "BSSC Squarelympic 2024: Super Weekend Sport and E-sport Showdown",
        program: "Squarelympic",
        type: "Competition",
        year: 2024,
        date: "14 - 19 Oct 2024",
        accent: "#63A4D9",
        summary: "E-sports and billiard competitions open to boarders and Binusians. The prizes were presented by Mr. Aditia Perdana, a representative of SSO BINUS Square.",
        awards: [{ label: "E-sports champion", places: ["Kitagrand master (beat Anomali)"] }],
        source: "https://student-activity.binus.ac.id/bssc/?p=6219",
    },
];

// Facts for the stat cards, from student-activity.binus.ac.id/bssc.
const STATS = [
    { label: "Established", value: "2010", subtext: "The year BINUS Square opened", icon: Calendar, color: "#63A4D9" },
    { label: "Current Presidency", value: "16th", subtext: "BSSC 2026", icon: Layers, color: "#7F5EA9" },
    { label: "Annual Flagship Events", value: "5", subtext: "Festival, Earth Hour, Squarelympic, EXPO, Wonder", icon: Sparkles, color: "#ADD24B" },
    { label: "Award Records", value: String(RECORDS.length), subtext: "Listed below with sources", icon: Trophy, color: "#F4B344" },
];

const YEARS = ["All", ...Array.from(new Set(RECORDS.map((r) => String(r.year))))];
const PER_PAGE = 6;
const PLACE = ["1st", "2nd", "3rd"];

// Placement colors come from the BSSC palette: 1st yellow, 2nd blue, 3rd green.
const MEDAL = ["var(--bssc-yellow)", "var(--bssc-blue)", "var(--bssc-green)"];

function Badge({ index, ranked }: { index: number; ranked: boolean }) {
    return (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ backgroundColor: MEDAL[index] }}>
            {ranked ? index + 1 : <Award className="h-3.5 w-3.5" />}
        </span>
    );
}

function AwardRows({ awards }: { awards: Award[] }) {
    return (
        <div className="divide-y divide-slate-100">
            {awards.map((a) => {
                const ranked = a.places.length === 3;
                return (
                    <div key={a.label} className="py-3.5 first:pt-0 last:pb-0">
                        <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">{a.label}</p>
                        <ul className="space-y-2">
                            {a.places.map((p, i) => (
                                <li key={p} className="flex items-center gap-3">
                                    <Badge index={ranked ? i : 0} ranked={ranked} />
                                    <span className="text-sm font-semibold leading-snug text-slate-700">{p}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                );
            })}
        </div>
    );
}

export default function AchivementPage() {
    const [year, setYear] = useState("All");
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(0);

        const q = query.trim().toLowerCase();
    const filtered = RECORDS.filter((r) => {
        const matchesYear = year === "All" || String(r.year) === year;
        const text = [r.title, r.program, r.type, r.summary, ...r.awards.flatMap((a) => [a.label, ...a.places])].join(" ").toLowerCase();
        return matchesYear && (!q || text.includes(q));
    });
    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const current = Math.min(page, pages - 1);
    const shown = filtered.slice(current * PER_PAGE, (current + 1) * PER_PAGE);
    const reset = () => {
        setYear("All");
        setQuery("");
        setPage(0);
    };

    return (
        <main className="bg-white">
            {/* HERO */}
            <section className="relative overflow-hidden bg-white py-14 sm:py-20 lg:py-24">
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
                <div className="relative z-10 max-w-5xl mx-auto px-6 text-center flex flex-col items-center">
                    <span className="mb-4 text-[0.78rem] font-bold tracking-[0.4em] text-bssc-yellow uppercase">HONORS &amp; RECOGNITION</span>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#0F172A] tracking-tight leading-tight">
                        Our Proud <span className="text-bssc-purple">Achievements</span>
                    </h1>
                    <div className="flex h-1.5 w-full max-w-[280px] sm:max-w-[340px] rounded-full overflow-hidden shadow-xs my-5">
                        <div className="w-1/4 bg-bssc-yellow" />
                        <div className="w-1/4 bg-bssc-blue" />
                        <div className="w-1/4 bg-bssc-green" />
                        <div className="w-1/4 bg-bssc-purple" />
                    </div>
                    <p className="max-w-xl text-slate-500 text-sm sm:text-base lg:text-lg leading-relaxed">
                        Winners and award recipients from BSSC competitions, trainings and events, taken from the official BINUS Square posts. Every record links to its source.
                    </p>
                </div>
            </section>

            <div className="max-w-6xl mx-auto px-6 space-y-14 py-10 pb-24">
                {/* STATS */}
                <section className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
                    {STATS.map((s) => {
                        const Icon = s.icon;
                        return (
                            <div key={s.label} className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: `${s.color}1F`, color: s.color }}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <div className="text-3xl font-black text-[#0F172A] tracking-tight">{s.value}</div>
                                <div className="text-xs font-bold text-slate-700 mt-1">{s.label}</div>
                                <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{s.subtext}</div>
                            </div>
                        );
                    })}
                </section>

                {/* RECORDS */}
                <section className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-7 bg-bssc-green rounded-full" />
                            <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">Award Records</h2>
                            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">{filtered.length}</span>
                        </div>
                        <div className="relative w-full sm:w-80">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => { setQuery(e.target.value); setPage(0); }}
                                placeholder="Search event, award, or winner..."
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-100/90 border border-slate-200/80 rounded-full text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-bssc-purple/30 transition shadow-xs"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                        {YEARS.map((y) => (
                            <button
                                key={y}
                                type="button"
                                onClick={() => { setYear(y); setPage(0); }}
                                className={`px-4 py-1.5 rounded-full font-bold transition cursor-pointer ${year === y ? "bg-bssc-purple text-white shadow-md shadow-purple-200" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                            >
                                {y}
                            </button>
                        ))}
                    </div>

                    {filtered.length === 0 ? (
                        <div className="text-center py-16 px-6 bg-slate-50/80 border border-slate-200/80 rounded-3xl space-y-4">
                            <Award className="w-8 h-8 mx-auto text-bssc-purple" />
                            <p className="font-bold text-slate-800">No records found</p>
                            <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-full bg-bssc-purple px-5 py-2 text-xs font-bold text-white hover:brightness-110 transition cursor-pointer">
                                <RotateCcw className="w-3.5 h-3.5" /> Clear filters
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {shown.map((r) => (
                                    <article key={r.id} className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                                        <div className="h-1.5 w-full" style={{ backgroundColor: r.accent }} />
                                        <div className="flex flex-1 flex-col p-6">
                                            <p className="text-xs font-semibold text-slate-400">
                                                <span className="font-bold text-slate-600">{r.type}</span> · {r.date}
                                            </p>
                                            <h3 className="mt-2 text-lg font-black leading-snug tracking-tight text-[#0F172A]">{r.title}</h3>
                                            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-500">{r.summary}</p>
                                            <div className="my-5 h-px bg-slate-100" />
                                            <AwardRows awards={r.awards} />
                                            <a href={r.source} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1.5 pt-6 text-xs font-bold text-bssc-blue hover:underline">
                                                View original post <ExternalLink className="h-3.5 w-3.5" />
                                            </a>
                                        </div>
                                    </article>
                                ))}
                            </div>
                            <Pagination page={current} pages={pages} onChange={setPage} label="Achievement records pagination" />
                        </>
                    )}
                </section>
            </div>
        </main>
    );
}
