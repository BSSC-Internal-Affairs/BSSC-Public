"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  ArrowRight,
  Calendar,
  BookOpen,
  RotateCcw,
} from "lucide-react";
import DotField from "@/components/ui/dot-field";
import Pagination from "@/components/public/pagination";

interface ArticlePost {
  id: number;
  category: string;
  divisionTag: string;
  accent: string;
  badgeBg: string;
  badgeText: string;
  date: string;
  readTime: string;
  title: string;
  image?: string;
  excerpt: string;
  author: string;
  authorImage?: string;
  href: string;
}

const posts: ArticlePost[] = [
  {
    id: 1,
    category: "Squarelympic",
    divisionTag: "Self-Development Division",
    accent: "#63A4D9",
    badgeBg: "bg-sky-50 border-sky-200/70",
    badgeText: "text-[#367CB7]",
    date: "10 - 11 Oct, 2026",
    readTime: "4 min read",
    title: "BSSC Squarelympic 2026: Power Up! Crash the Quest",
    image: "/images/events/2026/squarelympic.webp",
    excerpt:
      "A two-day Pokémon-themed sports and e-sports event on 10-11 October 2026 with table tennis, 9-ball billiards, Mobile Legends and Fun Match games.",
    author: "BSSC",
    authorImage: "/images/Logo_BSSC-Puzzle_Transparent.png",
    href: "https://student-activity.binus.ac.id/bssc/2026/10/power-up-crash-the-quest/",
  },
  {
    id: 2,
    category: "Company Visit",
    divisionTag: "External Affairs Division",
    accent: "#7F5EA9",
    badgeBg: "bg-purple-50 border-purple-200/70",
    badgeText: "text-bssc-purple",
    date: "11 Sep, 2026",
    readTime: "4 min read",
    title: "BSSC Company Visit 2026: Echoes of Otsuka, Driven by Innovation",
    image: "/images/events/2026/comvis.webp",
    excerpt:
      "Twenty-five boarders visited PT Amerta Indah Otsuka to learn about FMCG branding, product development and automated production.",
    author: "BSSC",
    authorImage: "/images/Logo_BSSC-Puzzle_Transparent.png",
    href: "https://student-activity.binus.ac.id/bssc/2026/10/bssc-company-visit-2026-echoes-of-otsuka-driven-by-innovation/",
  },
  {
    id: 3,
    category: "BSSC Wonder",
    divisionTag: "Internal Affairs Division",
    accent: "#F4B344",
    badgeBg: "bg-amber-50 border-amber-200/70",
    badgeText: "text-[#C58112]",
    date: "5 - 6 Sep, 2026",
    readTime: "5 min read",
    title: "BSSC WONDER 2026: The Golden Quest, Surpassing Limits",
    image: "/images/events/2026/wonder.webp",
    excerpt:
      "A Fresher's Week for incoming boarders on 5-6 September 2026 at BINUS Square, themed after Camp Half-Blood with ten cabins, five game posts and a Performance Battle.",
    author: "BSSC",
    authorImage: "/images/Logo_BSSC-Puzzle_Transparent.png",
    href: "https://student-activity.binus.ac.id/bssc/2026/10/bssc-wonder-2026-the-golden-quest-surpassing-limits/",
  },
  {
    id: 4,
    category: "Senior Cadre",
    divisionTag: "Internal Affairs Division",
    accent: "#63A4D9",
    badgeBg: "bg-sky-50 border-sky-200/70",
    badgeText: "text-[#367CB7]",
    date: "13 - 14 Jun, 2026",
    readTime: "4 min read",
    title: "BSSC Senior Cadre Forming 2026: The Next Chapter Begins With Us",
    image: "/images/events/2026/senior-cadre.webp",
    excerpt:
      "A two-day leadership development event on 13-14 June 2026 covering personal branding, strategic management, regeneration and good organization governance.",
    author: "BSSC",
    authorImage: "/images/Logo_BSSC-Puzzle_Transparent.png",
    href: "https://student-activity.binus.ac.id/bssc/2026/06/bssc-senior-cadre-forming-2026-the-next-chapter-begins-with-us/",
  },
  {
    id: 5,
    category: "BSSC Shine",
    divisionTag: "External Affairs Division",
    accent: "#7F5EA9",
    badgeBg: "bg-purple-50 border-purple-200/70",
    badgeText: "text-bssc-purple",
    date: "16 - 31 May, 2026",
    readTime: "4 min read",
    title: "BSSC SHINE 2026: Think Smart, Stay Consistent, Rise as a Champion",
    image: "/images/events/2026/shine.webp",
    excerpt:
      "A five-session community service program at Pondok Kasih Agape orphanage covering literacy, numeracy and logical thinking through interactive learning.",
    author: "BSSC",
    authorImage: "/images/Logo_BSSC-Puzzle_Transparent.png",
    href: "https://student-activity.binus.ac.id/bssc/2026/06/bssc-shine-2026-think-smart-stay-consistent-rise-as-a-champion/",
  },
  {
    id: 6,
    category: "Training Program",
    divisionTag: "Internal Affairs Division",
    accent: "#63A4D9",
    badgeBg: "bg-sky-50 border-sky-200/70",
    badgeText: "text-[#367CB7]",
    date: "13 May, 2026",
    readTime: "5 min read",
    title: "Basic Design Training Program 2026",
    image: "/images/events/2026/basic-design.webp",
    excerpt:
      "This training program aims to enhance the fundamental design skills of BSSC activists by equipping them with essential knowledge of visual principles, design consistency, and organizational design standards.",
    author: "BSSC",
    authorImage: "/images/Logo_BSSC-Puzzle_Transparent.png",
    href: "/bssc/article/single-article",
  },
  {
    id: 7,
    category: "Gathering",
    divisionTag: "Internal Affairs Division",
    accent: "#ADD24B",
    badgeBg: "bg-lime-50 border-lime-200/70",
    badgeText: "text-[#6E8F19]",
    date: "3 May, 2026",
    readTime: "4 min read",
    title: "BSSC Gathering 16th Presidency: A Journey Back to You",
    image: "/images/events/2026/gathering.webp",
    excerpt:
      "A full day at Taman Mini Indonesia Indah on 3 May 2026 for activists to relax and reconnect through icebreakers, group cheers and games.",
    author: "BSSC",
    authorImage: "/images/Logo_BSSC-Puzzle_Transparent.png",
    href: "https://student-activity.binus.ac.id/bssc/2026/05/event-review-bssc-gathering-16th-presidency-a-journey-back-to-you/",
  },
  {
    id: 8,
    category: "Art Workshop",
    divisionTag: "Self-Development Division",
    accent: "#F4B344",
    badgeBg: "bg-amber-50 border-amber-200/70",
    badgeText: "text-[#C58112]",
    date: "25 Apr, 2026",
    readTime: "3 min read",
    title: "BSSC Art Workshop 2026: Terrarium, Create Your Own Garden",
    image: "/images/events/2026/art-workshop.webp",
    excerpt:
      "On 25 April 2026 participants learned terrarium basics, played nature-themed games and then built their own terrariums in the Oak Room.",
    author: "BSSC",
    authorImage: "/images/Logo_BSSC-Puzzle_Transparent.png",
    href: "https://student-activity.binus.ac.id/bssc/2026/05/bssc-art-workshop-2026-terrarium-create-your-own-garden/",
  },
  {
    id: 9,
    category: "Sports Weekend",
    divisionTag: "Self-Development Division",
    accent: "#ADD24B",
    badgeBg: "bg-lime-50 border-lime-200/70",
    badgeText: "text-[#6E8F19]",
    date: "7 Mar, 2026",
    readTime: "3 min read",
    title: "BSSC Sports Weekend 2026: Compete, Conquer, Collect",
    image: "/images/events/2026/sports-weekend.webp",
    excerpt:
      "On 7 March 2026 boarders gathered at the BINUS Square Lounge for Mobile Legends, Chess Dice, table soccer and darts, with a stamp collected after every game.",
    author: "BSSC",
    authorImage: "/images/Logo_BSSC-Puzzle_Transparent.png",
    href: "https://student-activity.binus.ac.id/bssc/2026/03/bssc-sports-weekend-2026/",
  },
  {
    id: 10,
    category: "Training Program",
    divisionTag: "Internal Affairs Division",
    accent: "#ADD24B",
    badgeBg: "bg-lime-50 border-lime-200/70",
    badgeText: "text-[#6E8F19]",
    date: "21 Feb, 2026",
    readTime: "4 min read",
    title: "BSSC MC Training Program 2026",
    image: "/images/events/2026/mc-training.webp",
    excerpt:
      "Held on Saturday, February 21, 2026, this training builds the confidence to take on the role of Master of Ceremony, with a demo performance and a group simulation.",
    author: "BSSC",
    authorImage: "/images/Logo_BSSC-Puzzle_Transparent.png",
    href: "https://student-activity.binus.ac.id/bssc/2026/02/bssc-master-of-ceremony-training-program-2026-get-to-know-the-mc-edition-lets-express-your-voice-and-act-here/",
  },
];

const POSTS_PER_PAGE = 6;

export default function ExploreStories() {
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(0);

  const filteredPosts = posts.filter((post) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.excerpt.toLowerCase().includes(q) ||
      post.author.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q) ||
      post.divisionTag.toLowerCase().includes(q);

    return matchesSearch;
  });

  const pages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const currentPage = Math.min(page, pages - 1);
  const pagedPosts = filteredPosts.slice(currentPage * POSTS_PER_PAGE, (currentPage + 1) * POSTS_PER_PAGE);

  const featuredPost = posts[0];

  const handleResetFilters = () => {
    setSearchQuery("");
    setPage(0);
  };

  return (
    <main className="bg-white">
      {/* HERO SECTION matching Home, Contact, and Achievement */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC]/40 to-white py-14 sm:py-20 lg:py-24">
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

        {/* Ambient Radial Glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-gradient-to-tr from-sky-100/40 via-purple-100/30 to-amber-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Corner Decorative Dot Matrices */}
        <div className="absolute top-8 left-8 sm:left-14 grid grid-cols-4 gap-2 opacity-30 pointer-events-none select-none">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className="w-1.5 h-1.5 rounded-full bg-bssc-blue" />
          ))}
        </div>
        <div className="absolute bottom-8 right-8 sm:right-14 grid grid-cols-4 gap-2 opacity-30 pointer-events-none select-none">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className="w-1.5 h-1.5 rounded-full bg-bssc-purple" />
          ))}
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center flex flex-col items-center">
          {/* Eyebrow */}
          <div className="inline-flex items-center mb-4">
            <span className="text-[0.78rem] font-bold tracking-[0.4em] text-[#6E8F19] uppercase">
              BSSC JOURNAL &amp; UPDATES
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#0F172A] tracking-tight leading-tight">
            Explore Our{" "}
            <span className="text-[#6E8F19]">
              Stories
            </span>
          </h1>

          {/* BSSC 4-Color Stripe */}
          <div className="flex h-1.5 w-full max-w-[280px] sm:max-w-[340px] rounded-full overflow-hidden shadow-xs my-5">
            <div className="w-1/4 bg-bssc-yellow" />
            <div className="w-1/4 bg-bssc-blue" />
            <div className="w-1/4 bg-bssc-green" />
            <div className="w-1/4 bg-bssc-purple" />
          </div>

          {/* Handwritten Tagline */}
          <div className="relative inline-block mb-3">
            <p className="font-[family-name:var(--font-caveat)] text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-700 italic select-none">
              Capturing moments, sharing knowledge, inspiring boarders!
            </p>
          </div>

          {/* Subtitle Description */}
          <p className="max-w-xl text-slate-500 text-sm sm:text-base lg:text-lg leading-relaxed">
            Welcome to our article hub, where you can find all our activities, programs, and exciting updates. Stay connected and never miss out on what we&apos;re doing next!
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 space-y-14 py-10 pb-24">
        {/* FEATURED ARTICLE SPOTLIGHT */}
        {featuredPost && (
          <section>
            <div className="group relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 shadow-[0_12px_40px_rgba(15,23,42,0.06)] hover:shadow-[0_20px_50px_rgba(15,23,42,0.1)] transition-all duration-300">
              {/* Top 4-color accent bar */}
              <div className="flex h-1.5 w-full">
                <div className="w-1/4 bg-bssc-yellow" />
                <div className="w-1/4 bg-bssc-blue" />
                <div className="w-1/4 bg-bssc-green" />
                <div className="w-1/4 bg-bssc-purple" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                {/* Cover Image */}
                <div className="lg:col-span-6 relative aspect-video lg:aspect-auto lg:min-h-[340px] overflow-hidden bg-slate-100">
                  {featuredPost.image ? (
                    <img
                      src={featuredPost.image}
                      alt={featuredPost.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <BookOpen className="w-10 h-10" />
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 mb-4">
                      <span
                        className={`inline-block rounded-full border px-3 py-1 text-xs font-bold ${featuredPost.badgeBg} ${featuredPost.badgeText}`}
                      >
                        {featuredPost.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                        <Calendar className="w-3.5 h-3.5" />
                        {featuredPost.date}
                      </span>
                      <span className="text-xs text-slate-300">•</span>
                      <span className="text-xs font-semibold text-slate-400">
                        {featuredPost.readTime}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight leading-snug mb-3 group-hover:text-bssc-blue transition-colors">
                      {featuredPost.title}
                    </h2>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed line-clamp-3">
                      {featuredPost.excerpt}
                    </p>
                  </div>

                  <div className="mt-7 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-bssc-blue/20 bg-slate-100">
                        {featuredPost.authorImage && (
                          <img
                            src={featuredPost.authorImage}
                            alt={featuredPost.author}
                            className="h-full w-full bg-white object-contain p-1"
                          />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">
                          {featuredPost.author}
                        </p>
                        <p className="text-xs text-slate-400">
                          BSSC 16th Presidency
                        </p>
                      </div>
                    </div>

                    <Link
                      href={featuredPost.href}
                      className="inline-flex items-center gap-2 rounded-full bg-bssc-blue px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-sky-200 transition-all duration-300 hover:brightness-105 hover:scale-105"
                    >
                      Read Article
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ARTICLE DIRECTORY SECTION */}
        <section className="space-y-6">
          {/* Header + Search Bar (matching Achievement Records) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-2 h-7 bg-bssc-blue rounded-full" />
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                Latest Articles
              </h2>
              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                {filteredPosts.length}
              </span>
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="Search title, keyword, or author..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-100/90 border border-slate-200/80 rounded-full text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-bssc-purple/30 transition shadow-xs"
              />
            </div>
          </div>

          {/* Articles Grid */}
          {filteredPosts.length === 0 ? (
            <div className="text-center py-16 px-6 bg-slate-50/80 border border-slate-200/80 rounded-3xl space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-bssc-purple/10 text-bssc-purple flex items-center justify-center mx-auto">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-slate-800 text-base">
                  No articles found
                </p>
                <p className="text-slate-500 text-xs sm:text-sm mt-1">
                  Try adjusting your search keyword.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 rounded-full bg-bssc-purple px-5 py-2 text-xs font-bold text-white shadow-sm hover:brightness-110 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear Search
              </button>
            </div>
          ) : (
            <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pagedPosts.map((post) => (
                <article
                  key={post.id}
                  className="group relative bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  {/* Top Accent Line */}
                  <div
                    className="h-1 w-full"
                    style={{ backgroundColor: post.accent }}
                  />

                  {/* Image */}
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                    {post.image ? (
                      <img
                        src={post.image}
                        alt={post.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className="absolute inset-0 flex flex-col items-center justify-center gap-2"
                        style={{ backgroundColor: `${post.accent}12` }}
                      >
                        <BookOpen
                          className="w-8 h-8 opacity-60"
                          style={{ color: post.accent }}
                        />
                        <span className="text-xs font-semibold text-slate-400">
                          BSSC Story Preview
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-6 flex flex-col flex-1">
                    {/* Meta: Category + Date */}
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span
                        className={`inline-block rounded-full border px-3 py-0.5 text-xs font-bold ${post.badgeBg} ${post.badgeText}`}
                      >
                        {post.category}
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
                        <Calendar className="w-3.5 h-3.5" />
                        {post.date}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="mb-2 text-lg font-black text-[#0F172A] tracking-tight leading-snug transition-colors group-hover:text-bssc-purple">
                      {post.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="mb-6 line-clamp-3 text-sm leading-relaxed text-slate-500">
                      {post.excerpt}
                    </p>

                    {/* Author + CTA */}
                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full ring-2 ring-slate-100 bg-slate-100">
                          {post.authorImage && (
                            <img
                              src={post.authorImage}
                              alt={post.author}
                              className="h-full w-full bg-white object-contain p-0.5"
                            />
                          )}
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-slate-700 truncate">
                          {post.author}
                        </span>
                      </div>

                      <Link
                        href={post.href}
                        className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white shadow-xs transition-all duration-300 hover:brightness-105 hover:scale-105 shrink-0"
                        style={{ backgroundColor: post.accent }}
                      >
                        Read Article
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <Pagination page={currentPage} pages={pages} onChange={setPage} label="Articles pagination" />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
