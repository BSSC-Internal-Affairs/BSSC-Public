import { Skeleton } from "@/components/ui/skeleton";

// Fallback for every route under (protected). Mirrors the demo layout:
// 40px side padding, 32px top, 24px gap, title + description, then cards.
export default function Loading() {
    return (
        <div role="status" className="flex w-full flex-col gap-6 px-10 pt-8 pb-10">
            <span className="sr-only">Loading page</span>
            <div className="flex flex-col gap-1">
                <Skeleton className="h-8 w-52" />
                <Skeleton className="h-4 w-96 max-w-full" />
            </div>
            <div className="grid grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[133px] rounded-xl" />)}
            </div>
            <Skeleton className="h-96 rounded-xl" />
        </div>
    );
}
