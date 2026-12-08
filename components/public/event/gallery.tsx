"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type PhotoItem = {
    title: string;
    image: string;
    year: string;
    tag: string;
    rotation: string; // e.g. "-rotate-2", "rotate-3"
};

type CollageWrapper = {
    id: string;
    themeTitle: string;
    themeSubtitle: string;
    tagColor: string;
    photos: PhotoItem[];
};

const collageClusters: CollageWrapper[] = [
    {
        id: "welcoming-night",
        themeTitle: "BSSC WONDER 2026",
        themeSubtitle: "Uniting boarders through energy and warmth",
        tagColor: "#F4B344",
        photos: [
            {
                title: "Balance Tug of War",
                image: "/images/gallery/post3.JPG",
                year: "2026",
                tag: "Fun & Games",
                rotation: "-rotate-2",
            },
            {
                title: "Opening",
                image: "/images/gallery/kataSambutanPM.JPG",
                year: "2026",
                tag: "Opening",
                rotation: "rotate-3",
            },
            {
                title: "Opening",
                image: "/images/gallery/kataSambutanChairman.JPG",
                year: "2026",
                tag: "Opening",
                rotation: "-rotate-1",
            },
            {
                title: "Performance Battle",
                image: "/images/gallery/performance.JPG",
                year: "2026",
                tag: "Performance",
                rotation: "rotate-2",
            },
            {
                title: "Ice Breaking",
                image: "/images/gallery/iceBreaking.JPG",
                year: "2026",
                tag: "Fun & Games",
                rotation: "-rotate-3",
            },
        ],
    },
    {
        id: "design-training",
        themeTitle: "Basic Design Training Program 2026",
        themeSubtitle: "Beyond the Canvas, Expand Your Creativity",
        tagColor: "#63A4D9",
        photos: [
            { title: "BDTP'26 Opening", image: "/images/article/dokumentasi-bdtp-1.jpg", year: "2026", tag: "Training", rotation: "rotate-2" },
            { title: "BDTP'26 Session", image: "/images/article/dokumentasi-bdtp-3.jpg", year: "2026", tag: "Workshop", rotation: "-rotate-3" },
            { title: "BDTP'26 Practice", image: "/images/article/dokumentasi-bdtp-6.jpg", year: "2026", tag: "Poster Challenge", rotation: "rotate-1" },
            { title: "BDTP'26 Evaluation", image: "/images/article/dokumentasi-bdtp-9.jpg", year: "2026", tag: "Feedback", rotation: "-rotate-2" },
            { title: "BDTP'26 Group Photo", image: "/images/article/dokumentasi-bdtp-15.jpg", year: "2026", tag: "Memories", rotation: "rotate-3" },
        ],
    },
];

export default function GallerySection() {
    // Lightbox modal state
    const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);

    // Track active collage index (for indicators and buttons)
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAutoPlay, setIsAutoPlay] = useState(true);

    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const isDraggingRef = useRef(false);
    const startXRef = useRef(0);
    const scrollLeftRef = useRef(0);

    const totalCollages = collageClusters.length;

    // Scroll to specific collage
    const scrollToCollage = useCallback((index: number, smooth = true) => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const collageWidth = container.clientWidth;
        const targetScroll = index * collageWidth;

        container.scrollTo({
            left: targetScroll,
            behavior: smooth ? "smooth" : "instant",
        });
        setCurrentIndex(index);
    }, []);

    // Next / Prev actions with infinite cycling
    const handleNext = useCallback(() => {
        const nextIndex = (currentIndex + 1) % totalCollages;
        scrollToCollage(nextIndex);
    }, [currentIndex, totalCollages, scrollToCollage]);

    const handlePrev = useCallback(() => {
        const prevIndex = (currentIndex - 1 + totalCollages) % totalCollages;
        scrollToCollage(prevIndex);
    }, [currentIndex, totalCollages, scrollToCollage]);

    // Handle touch & mouse dragging
    const handleMouseDown = (e: React.MouseEvent) => {
        const container = scrollContainerRef.current;
        if (!container) return;
        isDraggingRef.current = true;
        startXRef.current = e.pageX - container.offsetLeft;
        scrollLeftRef.current = container.scrollLeft;
        setIsAutoPlay(false);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDraggingRef.current) return;
        e.preventDefault();
        const container = scrollContainerRef.current;
        if (!container) return;
        const x = e.pageX - container.offsetLeft;
        const walk = (x - startXRef.current) * 1.3;
        container.scrollLeft = scrollLeftRef.current - walk;
    };

    const handleMouseUpOrLeave = () => {
        if (!isDraggingRef.current) return;
        isDraggingRef.current = false;
        const container = scrollContainerRef.current;
        if (!container) return;

        // Snap to nearest collage wrapper
        const collageWidth = container.clientWidth;
        const nearestIndex = Math.round(container.scrollLeft / collageWidth);
        const clampedIndex = Math.max(0, Math.min(totalCollages - 1, nearestIndex));
        scrollToCollage(clampedIndex);
    };

    // Auto-scroll timer
    useEffect(() => {
        if (!isAutoPlay) return;

        const timer = setInterval(() => {
            setCurrentIndex((prev) => {
                const next = (prev + 1) % totalCollages;
                scrollToCollage(next);
                return next;
            });
        }, 5500);

        return () => clearInterval(timer);
    }, [isAutoPlay, totalCollages, scrollToCollage]);

    // Sync active index with manual scroll (e.g. mobile swipe)
    const handleScroll = () => {
        const container = scrollContainerRef.current;
        if (!container) return;
        const collageWidth = container.clientWidth;
        if (collageWidth <= 0) return;
        const computedIndex = Math.round(container.scrollLeft / collageWidth);
        if (computedIndex !== currentIndex && computedIndex >= 0 && computedIndex < totalCollages) {
            setCurrentIndex(computedIndex);
        }
    };

    return (
        <section
            className="relative w-full overflow-hidden bg-[#FAFCFF] py-20 lg:py-28 border-t border-slate-100 select-none"
            aria-labelledby="gallery-heading"
        >
            {/* Background Ambient Glows */}
            <div className="absolute top-1/4 -right-20 w-96 h-96 bg-purple-100/35 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-10 -left-20 w-96 h-96 bg-sky-100/40 rounded-full blur-3xl pointer-events-none" />

            {/* Decorative Dot Matrix Accent */}
            <div className="absolute top-10 right-8 sm:right-16 grid grid-cols-4 gap-2 opacity-30 pointer-events-none select-none">
                {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#63A4D9]" />
                ))}
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
                {/* Section Header: Styled like Home Page Vision & Division */}
                <div className="flex flex-col items-center justify-center text-center mb-10 sm:mb-14">
                    {/* Eyebrow badge */}
                    <div className="flex items-center justify-center gap-4 mb-3">
                        <span className="h-[2px] w-12 sm:w-16 bg-slate-300 rounded-full" />
                        <span className="text-xs sm:text-sm font-bold tracking-[0.35em] text-slate-500 uppercase">
                            PHOTO ARCHIVES &amp; ALBUMS
                        </span>
                        <span className="h-[2px] w-12 sm:w-16 bg-slate-300 rounded-full" />
                    </div>

                    {/* Main Title */}
                    <h2
                        id="gallery-heading"
                        className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-[#0F172A]"
                    >
                        Gallery
                    </h2>

                    {/* Clean BSSC 4-Color Stripe */}
                    <div className="w-full max-w-[280px] sm:max-w-[340px] mx-auto mt-4 h-1.5 rounded-full overflow-hidden flex shadow-xs">
                        <div className="w-1/4 bg-[#F4B344]" />
                        <div className="w-1/4 bg-[#63A4D9]" />
                        <div className="w-1/4 bg-[#ADD24B]" />
                        <div className="w-1/4 bg-[#7F5EA9]" />
                    </div>

                    {/* Tagline in Caveat font */}
                    <p className="font-[family-name:var(--font-caveat)] text-2xl sm:text-3xl font-bold text-bssc-blue mt-3">
                        Swipe through random moments &amp; vibrant smiles!
                    </p>

                    <p className="mt-2 text-slate-500 max-w-xl text-sm sm:text-base">
                        Each collage captures spontaneous moments, collaboration, and the joy of the boarders at BINUS Square.                    </p>
                </div>

                {/* Carousel Container Wrapper with Prev/Next Navigation Overlay */}
                <div
                    className="relative group/slider"
                    onMouseEnter={() => setIsAutoPlay(false)}
                    onMouseLeave={() => {
                        handleMouseUpOrLeave();
                        setIsAutoPlay(true);
                    }}
                >
                    {/* Horizontal Scrollable Carousel (Collage Track) */}
                    <div
                        ref={scrollContainerRef}
                        onScroll={handleScroll}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUpOrLeave}
                        className="flex overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar cursor-grab active:cursor-grabbing pb-6 -mx-4 px-4 sm:mx-0 sm:px-0"
                        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                    >
                        {collageClusters.map((collage, collageIdx) => (
                            <div
                                key={collage.id}
                                className="min-w-full w-full shrink-0 snap-center px-2 sm:px-4"
                            >
                                {/* Collage Wrapper Card */}
                                <div className="relative rounded-[32px] sm:rounded-[40px] bg-white border border-slate-200/80 p-5 sm:p-8 lg:p-10 shadow-[0_16px_45px_-12px_rgba(15,23,42,0.08)] overflow-hidden">
                                    {/* Top Theme Banner inside Wrapper */}
                                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6 sm:mb-8 pb-4 border-b border-slate-100">
                                        <div>
                                            <span className="text-[0.72rem] sm:text-xs font-bold uppercase tracking-widest text-slate-400 block">
                                                COLLAGE {collageIdx + 1} OF {totalCollages}
                                            </span>
                                            <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-800 tracking-tight">
                                                {collage.themeTitle}
                                            </h3>
                                        </div>

                                        <p className="text-xs sm:text-sm text-slate-500 font-medium hidden md:block">
                                            {collage.themeSubtitle}
                                        </p>
                                    </div>

                                    {/* Auto Random-like Bento/Masonry Collage Grid */}
                                    <div className="grid grid-cols-2 md:grid-cols-12 gap-3.5 sm:gap-5 min-h-[380px] sm:min-h-[440px] lg:min-h-[480px]">
                                        {/* Photo 1: Big Hero Left Photo (5 cols on desktop) */}
                                        <div
                                            onClick={() => setSelectedPhoto(collage.photos[0])}
                                            className={`col-span-2 md:col-span-5 relative group cursor-pointer rounded-2xl sm:rounded-3xl bg-white p-2 sm:p-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.08)] border border-slate-100 transform ${collage.photos[0].rotation} hover:rotate-0 hover:scale-[1.02] hover:z-20 transition-all duration-300 flex flex-col`}
                                        >
                                            <div className="relative w-full h-full min-h-[260px] sm:min-h-[320px] md:min-h-full aspect-[4/3] md:aspect-auto rounded-xl sm:rounded-2xl overflow-hidden">
                                                <Image
                                                    src={collage.photos[0].image}
                                                    alt={collage.photos[0].title}
                                                    fill
                                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                                    sizes="(max-width: 768px) 100vw, 40vw"
                                                />
                                                {/* Tag badge */}
                                                {collage.photos[0].tag && (
                                                    <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[0.65rem] font-bold text-slate-700 shadow-xs z-10">
                                                        {collage.photos[0].tag}
                                                    </div>
                                                )}
                                                {/* Gradient Overlay with Title and Year */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent flex flex-col justify-end p-3.5 sm:p-4">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="font-bold text-white text-xs sm:text-sm drop-shadow-md truncate">
                                                            {collage.photos[0].title}
                                                        </span>
                                                        {collage.photos[0].year && (
                                                            <span className="text-[0.68rem] font-semibold text-white/80 shrink-0">
                                                                {collage.photos[0].year}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Photo 2: Medium Top-Center Photo (4 cols on desktop) */}
                                        <div
                                            onClick={() => setSelectedPhoto(collage.photos[1])}
                                            className={`col-span-1 md:col-span-4 relative group cursor-pointer rounded-2xl sm:rounded-3xl bg-white p-2 sm:p-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.07)] border border-slate-100 transform ${collage.photos[1].rotation} hover:rotate-0 hover:scale-[1.03] hover:z-20 transition-all duration-300 flex flex-col`}
                                        >
                                            <div className="relative w-full h-full min-h-[160px] sm:min-h-[200px] aspect-[1/1] sm:aspect-[4/3] md:aspect-[1/0.9] rounded-xl sm:rounded-2xl overflow-hidden">
                                                <Image
                                                    src={collage.photos[1].image}
                                                    alt={collage.photos[1].title}
                                                    fill
                                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                                    sizes="(max-width: 768px) 50vw, 30vw"
                                                />
                                                {/* Tag badge */}
                                                {collage.photos[1].tag && (
                                                    <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[0.65rem] font-bold text-slate-700 shadow-xs z-10">
                                                        {collage.photos[1].tag}
                                                    </div>
                                                )}
                                                {/* Gradient Overlay */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent flex flex-col justify-end p-3 sm:p-3.5">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="font-bold text-white text-xs drop-shadow-md truncate">
                                                            {collage.photos[1].title}
                                                        </span>
                                                        {collage.photos[1].year && (
                                                            <span className="text-[0.68rem] font-semibold text-white/80 shrink-0">
                                                                {collage.photos[1].year}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Photo 3: Tall Vertical Right Photo (3 cols on desktop) */}
                                        <div
                                            onClick={() => setSelectedPhoto(collage.photos[2])}
                                            className={`col-span-1 md:col-span-3 relative group cursor-pointer rounded-2xl sm:rounded-3xl bg-white p-2 sm:p-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.08)] border border-slate-100 transform ${collage.photos[2].rotation} hover:rotate-0 hover:scale-[1.03] hover:z-20 transition-all duration-300 flex flex-col`}
                                        >
                                            <div className="relative w-full h-full min-h-[160px] sm:min-h-[200px] aspect-[1/1] sm:aspect-[3/4] rounded-xl sm:rounded-2xl overflow-hidden">
                                                <Image
                                                    src={collage.photos[2].image}
                                                    alt={collage.photos[2].title}
                                                    fill
                                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                                    sizes="(max-width: 768px) 50vw, 25vw"
                                                />
                                                {/* Tag badge */}
                                                {collage.photos[2].tag && (
                                                    <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[0.65rem] font-bold text-slate-700 shadow-xs z-10">
                                                        {collage.photos[2].tag}
                                                    </div>
                                                )}
                                                {/* Gradient Overlay */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent flex flex-col justify-end p-3 sm:p-3.5">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="font-bold text-white text-xs drop-shadow-md truncate">
                                                            {collage.photos[2].title}
                                                        </span>
                                                        {collage.photos[2].year && (
                                                            <span className="text-[0.68rem] font-semibold text-white/80 shrink-0">
                                                                {collage.photos[2].year}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Photo 4: Wide Card Bottom-Center (4 cols on desktop) */}
                                        <div
                                            onClick={() => setSelectedPhoto(collage.photos[3])}
                                            className={`col-span-1 md:col-span-4 relative group cursor-pointer rounded-2xl sm:rounded-3xl bg-white p-2 sm:p-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.07)] border border-slate-100 transform ${collage.photos[3].rotation} hover:rotate-0 hover:scale-[1.03] hover:z-20 transition-all duration-300 flex flex-col`}
                                        >
                                            <div className="relative w-full h-full min-h-[150px] sm:min-h-[180px] aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden">
                                                <Image
                                                    src={collage.photos[3].image}
                                                    alt={collage.photos[3].title}
                                                    fill
                                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                                    sizes="(max-width: 768px) 50vw, 30vw"
                                                />
                                                {/* Tag badge */}
                                                {collage.photos[3].tag && (
                                                    <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[0.65rem] font-bold text-slate-700 shadow-xs z-10">
                                                        {collage.photos[3].tag}
                                                    </div>
                                                )}
                                                {/* Gradient Overlay */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent flex flex-col justify-end p-3 sm:p-3.5">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="font-bold text-white text-xs drop-shadow-md truncate">
                                                            {collage.photos[3].title}
                                                        </span>
                                                        {collage.photos[3].year && (
                                                            <span className="text-[0.68rem] font-semibold text-white/80 shrink-0">
                                                                {collage.photos[3].year}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Photo 5: Polaroid-style Right Card (5 cols on desktop) */}
                                        <div
                                            onClick={() => setSelectedPhoto(collage.photos[4])}
                                            className={`col-span-1 md:col-span-5 relative group cursor-pointer rounded-2xl sm:rounded-3xl bg-white p-2 sm:p-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.07)] border border-slate-100 transform ${collage.photos[4].rotation} hover:rotate-0 hover:scale-[1.03] hover:z-20 transition-all duration-300 flex flex-col`}
                                        >
                                            <div className="relative w-full h-full min-h-[150px] sm:min-h-[180px] aspect-[16/10] rounded-xl sm:rounded-2xl overflow-hidden">
                                                <Image
                                                    src={collage.photos[4].image}
                                                    alt={collage.photos[4].title}
                                                    fill
                                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                                    sizes="(max-width: 768px) 50vw, 40vw"
                                                />
                                                {/* Tag badge */}
                                                {collage.photos[4].tag && (
                                                    <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[0.65rem] font-bold text-slate-700 shadow-xs z-10">
                                                        {collage.photos[4].tag}
                                                    </div>
                                                )}
                                                {/* Gradient Overlay */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent flex flex-col justify-end p-3 sm:p-3.5">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="font-bold text-white text-xs drop-shadow-md truncate">
                                                            {collage.photos[4].title}
                                                        </span>
                                                        {collage.photos[4].year && (
                                                            <span className="text-[0.68rem] font-semibold text-white/80 shrink-0">
                                                                {collage.photos[4].year}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Interactive Slogan Card (3 cols on desktop) */}
                                        <div className="col-span-2 md:col-span-3 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-sky-50 via-indigo-50/50 to-purple-50 p-4 sm:p-5 flex flex-col justify-center items-center text-center border border-slate-100 shadow-xs">
                                            <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-bssc-blue mb-2">
                                                <svg
                                                    className="w-5 h-5"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                    strokeWidth="2"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z"
                                                    />
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z"
                                                    />
                                                </svg>
                                            </div>
                                            <p className="font-[family-name:var(--font-caveat)] text-xl sm:text-2xl font-bold text-slate-800 leading-tight">
                                                Live, Love &amp; Learn Together!
                                            </p>
                                            <span className="text-[0.68rem] text-slate-400 font-semibold mt-1">
                                                BINUS Square Moments
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Navigation Buttons (Desktop Floating & Mobile Accessible) */}
                    <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous collage"
                        className="absolute left-1 sm:-left-5 top-1/2 -translate-y-1/2 z-20 flex size-11 sm:size-13 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-[0_8px_25px_rgba(0,0,0,0.15)] border border-slate-200 transition-all duration-300 hover:scale-110 hover:bg-bssc-blue hover:text-white hover:border-bssc-blue focus:outline-none"
                    >
                        <svg
                            className="size-5 sm:size-6"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="m15 18-6-6 6-6" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next collage"
                        className="absolute right-1 sm:-right-5 top-1/2 -translate-y-1/2 z-20 flex size-11 sm:size-13 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-[0_8px_25px_rgba(0,0,0,0.15)] border border-slate-200 transition-all duration-300 hover:scale-110 hover:bg-bssc-blue hover:text-white hover:border-bssc-blue focus:outline-none"
                    >
                        <svg
                            className="size-5 sm:size-6"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="m9 18 6-6-6-6" />
                        </svg>
                    </button>
                </div>

                {/* Bottom Pagination Indicators */}
                <div className="mt-8 flex items-center justify-center">
                    {/* Dot indicators */}
                    <div className="flex items-center gap-2.5">
                        {collageClusters.map((_, dotIdx) => (
                            <button
                                key={dotIdx}
                                type="button"
                                onClick={() => scrollToCollage(dotIdx)}
                                aria-label={`Go to collage ${dotIdx + 1}`}
                                className={`transition-all duration-300 rounded-full ${currentIndex === dotIdx
                                    ? "w-8 h-2.5 bg-bssc-blue"
                                    : "w-2.5 h-2.5 bg-slate-300 hover:bg-slate-400"
                                    }`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Lightbox Modal / Full Photo Preview */}
            {selectedPhoto && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 sm:p-6 animate-in fade-in duration-300"
                    onClick={() => setSelectedPhoto(null)}
                >
                    <div
                        className="relative max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl p-4 sm:p-6 animate-in zoom-in-95 duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close button */}
                        <button
                            type="button"
                            onClick={() => setSelectedPhoto(null)}
                            aria-label="Close photo preview"
                            className="absolute top-4 right-4 z-20 flex size-10 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-md transition-transform hover:scale-110 hover:bg-slate-100"
                        >
                            <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Large Image */}
                        <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl overflow-hidden bg-slate-100 mb-4">
                            <Image
                                src={selectedPhoto.image}
                                alt={selectedPhoto.title}
                                fill
                                className="object-contain"
                                sizes="90vw"
                                priority
                            />
                        </div>

                        {/* Caption details */}
                        <div className="flex flex-wrap items-center justify-between gap-2 px-2">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-widest text-bssc-blue">
                                    {selectedPhoto.tag} · {selectedPhoto.year}
                                </span>
                                <h4 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
                                    {selectedPhoto.title}
                                </h4>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedPhoto(null)}
                                className="px-5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                            >
                                Tutup Preview
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

