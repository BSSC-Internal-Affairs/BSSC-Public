import { Skeleton } from "@/components/ui/skeleton";

// Fallback khusus /ticket.
//
// Folder ticket/ ngga punya layout.tsx sendiri, jadi boundary ini mbungkus
// seluruh isi ticket/page.tsx — Header-nya sekalian. Dia lebih dalem daripada
// (protected)/loading.tsx, jadi Suspense yang ini yang menang pas navigasi ke
// /ticket, dan yang keliatan bentuk ticket, bukan shell umum.
//
// FAB-nya ngga ikut di-skeleton: itu ikon statis, bukan konten yang dimuat.

const TICKET_ROWS = [
    { title: "w-40", desc: "w-3/4" },
    { title: "w-52", desc: "w-2/3" },
    { title: "w-36", desc: "w-4/5" },
    { title: "w-44", desc: "w-7/10" },
];

export default function Loading() {
    return (
        <div role="status" className="flex min-h-[60vh] w-full flex-col lg:h-screen">
            <span className="sr-only">Loading tickets</span>

            {/* Mirror components/ui/header.tsx */}
            <header className="border-b border-border bg-card">
                <div className="max-w-7xl px-6 py-6">
                    <div className="mb-4 flex h-9 items-center">
                        <Skeleton className="h-7 w-32" />
                    </div>
                    <div className="flex h-6 items-center">
                        <Skeleton className="h-4 w-64" />
                    </div>
                </div>
            </header>

            <div className="mx-auto flex w-95/100 flex-col">
                {/* Search + sort */}
                <div className="flex flex-row justify-between gap-4 p-6">
                    <Skeleton className="mb-4 h-12 w-6/10 rounded-md" />
                    <Skeleton className="h-12 w-40 rounded-md" />
                </div>

                {/* TicketCard list */}
                <div className="flex flex-col gap-4 p-6">
                    {TICKET_ROWS.map((row) => (
                        <div key={row.title} className="rounded-lg border border-border p-4">
                            {/* h2 text-lg => 28px line box */}
                            <div className="flex h-7 items-center">
                                <Skeleton className={`h-5 ${row.title}`} />
                            </div>
                            {/* p text-sm => 20px line box */}
                            <div className="flex h-5 items-center">
                                <Skeleton className={`h-3 ${row.desc}`} />
                            </div>
                            <div className="mt-2 flex h-5 flex-row items-center gap-4">
                                <Skeleton className="h-3 w-28" />
                                <Skeleton className="h-3 w-24" />
                                <Skeleton className="h-3 w-36" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
