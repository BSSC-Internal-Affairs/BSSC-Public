"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Heart,
  MessageCircle,
  Search,
  Share2,
  Check,
} from "lucide-react";
import DotField from "@/components/ui/dot-field";

const RELATED_POSTS = [
  {
    category: "Training Program",
    accent: "#ADD24B",
    title: "BSSC MC Training Program 2026",
    author: "BSSC",
    date: "Feb 21, 2026",
    href: "/bssc/article",
  },
  {
    category: "Sports Weekend",
    accent: "#F4B344",
    title: "BSSC Sports Weekend 2026: Compete, Conquer, Collect",
    author: "BSSC",
    date: "Mar 7, 2026",
    href: "/bssc/article",
  },
  {
    category: "BSSC Shine",
    accent: "#7F5EA9",
    title: "BSSC SHINE 2026: Think Smart, Stay Consistent, Rise as a Champion",
    author: "BSSC",
    date: "May 16 - 31, 2026",
    href: "/bssc/article",
  },
];

const COMMENTS = [
  {
    id: 1,
    author: "John Doe",
    authorImage: "/images/article/avatar-red-bg.jpg",
    time: "58 minutes ago",
    message:
      "Curabitur elementum luctus turpis, efficitur consequat metus cursus pellentesque. Vivamus efficitur, turpis sit amet fermentum imperdiet, mauris mauris tristique sapien, id fermentum nibh felis malesuada nunc.",
  },
  {
    id: 2,
    author: "Jane Smith",
    authorImage: "/images/article/avatar-purple-bg.jpg",
    time: "2 hours ago",
    message:
      "Great initiative by HRD! The hands-on poster challenge and evaluation session looked super helpful for activists learning BSSC visual guidelines.",
  },
  {
    id: 3,
    author: "Alex Pratama",
    authorImage: "/images/article/avatar-orange-bg.jpg",
    time: "5 hours ago",
    message:
      "Congratulations to all the award winners! Looking forward to more creative workshops from BSSC 16th Presidency.",
  },
];

function ArticleFigure({ src, alt }: { src: string; alt: string }) {
  return (
    <figure className="my-8">
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 shadow-md bg-slate-100">
        <img src={src} alt={alt} className="block h-auto w-full object-cover" />
      </div>
      <figcaption className="text-center text-xs font-medium text-slate-400 mt-2.5">
        Source: Drive
      </figcaption>
    </figure>
  );
}

export default function ArticlePage() {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(36);
  const [copied, setCopied] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState("");

  const handleLike = () => {
    setLiked((prev) => {
      setLikeCount((c) => (prev ? c - 1 : c + 1));
      return !prev;
    });
  };

  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const filteredRelated = RELATED_POSTS.filter((item) => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q)
    );
  });

  return (
    <main className="bg-white">
      {/* HERO INTRO SECTION matching Home, Contact, Achievement */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC]/60 to-white py-12 sm:py-16 border-b border-slate-200/70">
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

        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-gradient-to-tr from-sky-100/40 via-purple-100/30 to-amber-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          {/* Breadcrumb + Back */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500"
            >
              <Link href="/bssc/home" className="hover:text-bssc-blue transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <Link href="/bssc/article" className="hover:text-bssc-blue transition-colors">
                Articles
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-bssc-blue">Training Program</span>
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href="/bssc/article"
                className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200/80 px-3.5 py-1.5 text-xs font-bold text-slate-600 shadow-xs hover:border-bssc-blue/40 hover:text-bssc-blue transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Stories
              </Link>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-full bg-bssc-blue/10 border border-bssc-blue/20 px-3.5 py-1.5 text-xs font-bold text-[#367CB7] hover:bg-bssc-blue hover:text-white transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                {copied ? "Link Copied" : "Share"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Title & Meta */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center">
                <span className="text-xs font-bold tracking-[0.28em] text-bssc-blue uppercase">
                  TRAINING PROGRAM
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-black text-[#0F172A] tracking-tight leading-[1.15]">
                Basic Design Training Program 2026{" "}
                <span className="text-bssc-blue">
                  &ldquo;Beyond the Canvas, Expand Your Creativity!&rdquo;
                </span>
              </h1>

              {/* BSSC 4-color stripe */}
              <div className="flex h-1.5 w-44 rounded-full overflow-hidden shadow-xs">
                <div className="w-1/4 bg-bssc-yellow" />
                <div className="w-1/4 bg-bssc-blue" />
                <div className="w-1/4 bg-bssc-green" />
                <div className="w-1/4 bg-bssc-purple" />
              </div>

              {/* Author + Date */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 overflow-hidden rounded-full ring-2 ring-bssc-blue/25 shadow-xs">
                    <img
                      src="/images/Logo_BSSC-Puzzle_Transparent.png"
                      alt="BSSC"
                      className="block h-full w-full bg-white object-contain p-1"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">BSSC</p>
                    <p className="text-xs font-medium text-slate-500">
                      BSSC 16th Presidency
                    </p>
                  </div>
                </div>

                <span className="hidden sm:inline-block h-6 w-px bg-slate-200" />

                <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-bssc-blue" />
                    May 13, 2026
                  </span>
                  <span>•</span>
                  <span>{likeCount} Likes</span>
                  <span>•</span>
                  <span>{COMMENTS.length} Comments</span>
                </div>
              </div>
            </div>

            {/* Cover Image */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border-4 border-white shadow-[0_20px_50px_rgba(15,23,42,0.12)] bg-slate-100">
                <img
                  src="/images/article/dokumentasi-bdtp-15-landscape.jpg"
                  alt="Dokumentasi Basic Design Training Program"
                  className="block h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ARTICLE BODY + SIDEBAR */}
      <section className="max-w-6xl mx-auto px-6 py-12 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-4 order-last lg:order-first space-y-6 lg:sticky lg:top-24">
            {/* Search Box */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-[#0F172A] tracking-tight">
                Search Stories
              </h3>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={sidebarSearch}
                  onChange={(e) => setSidebarSearch(e.target.value)}
                  placeholder="Search related articles..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-100/90 border border-slate-200/80 rounded-full text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-bssc-purple/30 transition"
                />
              </div>
            </div>

            {/* Related Posts */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-1.5 h-5 bg-bssc-purple rounded-full" />
                <h3 className="text-base font-black text-[#0F172A] tracking-tight">
                  Related Posts
                </h3>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredRelated.map((post, idx) => (
                  <Link
                    key={idx}
                    href={post.href}
                    className="group block py-3.5 first:pt-1 last:pb-0"
                  >
                    <span
                      className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1.5"
                      style={{
                        backgroundColor: `${post.accent}1A`,
                        color: "#1E293B",
                      }}
                    >
                      {post.category}
                    </span>
                    <h4 className="text-sm font-bold text-[#0F172A] leading-snug group-hover:text-bssc-blue transition-colors">
                      {post.title}
                    </h4>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-slate-400">
                      <span>By {post.author}</span>
                      <span>{post.date}</span>
                    </div>
                  </Link>
                ))}
                {filteredRelated.length === 0 && (
                  <p className="py-4 text-xs text-slate-400 text-center">
                    No related posts match your query.
                  </p>
                )}
              </div>
            </div>
          </aside>

          {/* Main Article Column */}
          <div className="lg:col-span-8 space-y-10">
            <article className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-xs">
              <div className="space-y-5 text-slate-700 text-base sm:text-[1.05rem] leading-relaxed text-justify">
                <p>
                  Basic Design Training Program 2026 (BDTP&rsquo;26) &ldquo;Beyond the Canvas, Expand Your Creativity&rdquo; is a work program initiated by the Human Resources Development Subdivision under the Internal Affairs Division of BSSC 16th Presidency. This training program aims to enhance the fundamental design skills of BSSC activists by equipping them with essential knowledge of visual principles, design consistency, and organizational design standards. Through this program, participants were expected to improve their ability to create visually appealing and professional design outputs aligned with BSSC&rsquo;s branding guidelines. BDTP&rsquo;26 was conducted on Wednesday, May 13th, 2026 at Oak Room, BINUS Square, and was attended by BSSC 16th presidency activists who were eager to develop their creativity competencies and contribute more effectively to the organization&rsquo;s visual communication needs.
                </p>

                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-1.jpg"
                  alt="Dokumentasi Basic Design Training Program 1"
                />

                <p>
                  Basic Design Training Program began with warming speeches from Irena Nur Diani as the PIC of Basic Design Training Program 2026, Yonggara Halim Senata as the Chairman of BSSC 16th Presidency, and Muhammad Raziva Ramza Aziz as the Student Organizator Advisor of BINUS Square Student Committee. The event was hosted by Maria Vania Datu Sadina as the Master of Ceremony, who guided participants throughout the training sessions. The program continued with interactive learning sessions focused on the fundamentals of design, including design principles, visual hierarchy, color theory, and creative thinking. Guided by experienced trainers, participants were encouraged to develop their creativity and improve their basic design skills through discussions and practical activities.
                </p>

                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-2.jpg"
                  alt="Dokumentasi Basic Design Training Program 2"
                />
                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-3.jpg"
                  alt="Dokumentasi Basic Design Training Program 3"
                />
                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-4.jpg"
                  alt="Dokumentasi Basic Design Training Program 4"
                />

                <p>
                  The main session began with the speakers, Angelina Patricia Halim and Sanny Carolius, officially introducing themselves to the participants before presenting the prepared materials in detail. During this session, both speakers explained the topics comprehensively, shared their insights and experiences, and interacted actively with the audience. In addition, they conducted a Q&amp;A session, allowing participants to ask questions, express their opinions, and gain a deeper understanding of the material discussed.
                </p>

                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-5.jpg"
                  alt="Dokumentasi Basic Design Training Program 5"
                />

                <p>
                  The second session was delivered by Christabel Suwarly, she introduced herself to the participants before presenting the material. Similar to the previous session, the presentation was conducted interactively, encouraging active participation and discussion among the audience. At the end of the session, a Q&amp;A session was held to provide participants with the opportunity to ask further questions and deepen their understanding of the topic discussed.
                </p>

                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-6.jpg"
                  alt="Dokumentasi Basic Design Training Program 6"
                />

                <p>
                  A practice session was conducted where participants were divided into seven groups, with each group consisting of two members. Each group gathered with their teammates and created a poster with the theme &ldquo;Gathering Movie Night with Special Guest: Chairman 16th Presidency&rdquo;. The participants worked on their designs for forty-five minutes with their respective groups. During the working session, the atmosphere was calm yet intense as participants focused on completing their posters. Background music was played throughout the session, creating a more engaging and comfortable environment. After completing the task, they submitted their work through the QR code provided by the committee.
                </p>

                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-7.jpg"
                  alt="Dokumentasi Basic Design Training Program 7"
                />

                <p>
                  An evaluation session was conducted where Angelina Patricia Halim, Christabel Suwarly, and Sanny Carolius came to the front to review each group&rsquo;s work. The participants also came forward with their respective groups while the design results were displayed. During this session, they provided comments, feedback, and corrections by explaining which aspects of the designs were appropriate and which areas could still be improved.
                </p>

                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-8.jpg"
                  alt="Dokumentasi Basic Design Training Program 8"
                />

                <p>
                  The event proceeded with the winner announcement session. Afterward, the Master of Ceremony came forward to officially announce the winners of each category. In addition to announcing the results, the Person In Charge (PIC), Irena Nur Diani, presented certificates and additional prizes in the form of snacks as an appreciation for the participant&rsquo;s hard work. The winners were divided into three award categories: Most Precise Award, Best Visual Award, and Best Delivery award. The Most Precise Award won by group 1, namely Marsya Growijaya and Verleen Velisia.
                </p>

                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-9.jpg"
                  alt="Dokumentasi Basic Design Training Program 9"
                />

                <p>
                  Then, the Best Visuals Award winner category was won by group 3, namely Beatrice Hanna Gunawan and Grissella Evelyn Yu.
                </p>

                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-10.jpg"
                  alt="Dokumentasi Basic Design Training Program 10"
                />

                <p>
                  And finally, the Best Delivery Award category was won by group 2, namely Angwen Cahyono and Elxinvy Caitlyn Gunawan.
                </p>

                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-11.jpg"
                  alt="Dokumentasi Basic Design Training Program 11"
                />

                <p>
                  In addition, certificates were awarded to the speaker as an expression of appreciation for their contribution to the program.
                </p>

                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-12.jpg"
                  alt="Dokumentasi Basic Design Training Program 12"
                />
                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-13.jpg"
                  alt="Dokumentasi Basic Design Training Program 13"
                />
                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-14.jpg"
                  alt="Dokumentasi Basic Design Training Program 14"
                />

                <p>
                  The event concluded with a group photo session, after the participants completed their evaluation form. This Basic Design Training Program 2026 was organized to help BINUS Square Student Committee (BSSC) activists develop and improve their fundamental design skills, creativity, and visual communication abilities. Through this program, participants were expected to gain a better understanding of basic design principles, such as layout, color composition, typography, and visual hierarchy. So they could create more attractive, effective, and professional design works for various organizational and promotional purposes.
                </p>

                <ArticleFigure
                  src="/images/article/dokumentasi-bdtp-15.jpg"
                  alt="Dokumentasi Basic Design Training Program 15"
                />
              </div>

              {/* Action Bar */}
              <div className="mt-10 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <span className="font-[family-name:var(--font-caveat)] text-xl font-bold text-slate-600 select-none">
                  Together, Yes We Can!
                </span>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleLike}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition cursor-pointer ${
                      liked
                        ? "bg-bssc-purple border-bssc-purple text-white shadow-sm"
                        : "bg-white border-slate-200 text-slate-700 hover:border-bssc-purple/40 hover:text-bssc-purple"
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`} />
                    Like ({likeCount})
                  </button>

                  <a
                    href="#comments"
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-bssc-blue/40 hover:text-bssc-blue transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Comments ({COMMENTS.length})
                  </a>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-bssc-green/60 hover:text-[#6E8F19] transition cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                    {copied ? "Copied!" : "Share"}
                  </button>
                </div>
              </div>
            </article>

            {/* Comments Card */}
            <section
              id="comments"
              className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-6 bg-bssc-blue rounded-full" />
                  <h3 className="text-xl font-black text-[#0F172A] tracking-tight">
                    Comments
                  </h3>
                  <span className="bg-bssc-blue text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                    {COMMENTS.length}
                  </span>
                </div>
              </div>

              <div className="space-y-5">
                {COMMENTS.map((comment) => (
                  <div
                    key={comment.id}
                    className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60"
                  >
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-white shadow-xs">
                      <img
                        src={comment.authorImage}
                        alt={comment.author}
                        className="block h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-bold text-sm text-[#0F172A]">
                          {comment.author}
                        </span>
                        <span className="text-xs text-slate-400">
                          • {comment.time}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {comment.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
