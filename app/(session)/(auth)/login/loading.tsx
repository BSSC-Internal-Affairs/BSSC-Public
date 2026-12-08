import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading fallback for /login.
 *
 * This renders as a child of login/layout.tsx, so the aurora backdrop and the
 * ParticleField canvas are already on screen behind it — only the card itself
 * is missing. Nothing here re-declares a wrapper, a background, or the
 * centering flexbox; doing so would stack a second copy over the layout's.
 *
 * Every box below carries the same height as the element it stands in for, so
 * the swap to the real form costs zero layout shift. The two title bars sit
 * inside fixed-height flex rows rather than being sized directly: a text line
 * box is taller than the ink in it (text-2xl is 20px of glyph in a 32px line),
 * and matching the line box is what keeps the card from jumping.
 */
export default function Loading() {
    return (
        <div
            role="status"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-white/70 bg-white/70 backdrop-blur-xl"
            style={{
                boxShadow:
                    "0 20px 60px -20px rgba(128, 94, 169, 0.25), 0 8px 24px -12px rgba(94, 160, 204, 0.20)",
            }}
        >
            <span className="sr-only">Loading login form</span>

            <div className="h-1.5 w-full bg-gray-800" />

            <div className="px-6 pt-7 pb-6 sm:px-8">
                <div className="mb-6 flex flex-col items-center">
                    {/* h1, text-2xl => 32px line box */}
                    <div className="flex h-8 items-center">
                        <Skeleton className="h-5 w-40 bg-skeleton-glass" />
                    </div>
                    {/* p, mt-1 text-sm => 20px line box */}
                    <div className="mt-1 flex h-5 items-center">
                        <Skeleton className="h-3 w-56 bg-skeleton-glass" />
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    {/* Label is text-sm leading-none => 14px, not 20px */}
                    <div className="flex h-3.5 items-center">
                        <Skeleton className="h-2.5 w-10 bg-skeleton-glass" />
                    </div>
                    <Skeleton className="h-11 w-full rounded-xl bg-skeleton-glass" />
                </div>

                <div className="mt-4 flex flex-col gap-1.5">
                    <div className="flex h-3.5 items-center">
                        <Skeleton className="h-2.5 w-16 bg-skeleton-glass" />
                    </div>
                    <Skeleton className="h-11 w-full rounded-xl bg-skeleton-glass" />
                </div>

                <Skeleton className="mt-6 h-11 w-full rounded-xl bg-skeleton-glass" />
            </div>
        </div>
    );
}
