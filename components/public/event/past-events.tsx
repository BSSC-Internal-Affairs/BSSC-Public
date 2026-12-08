"use client";

import { useState } from "react";
import Pagination from "../pagination";
import EventCard, { type EventCategory } from "./event-card";

export type PastEvent = {
    title: string;
    category: EventCategory;
    image?: string;
    date: string;
    description: string;
};

const PER_PAGE = 6;

// Past events, six per page, with numbered pagination below the grid (shown only when there are more than six).
export default function PastEvents({ events }: { events: PastEvent[] }) {
    const pages = Math.max(1, Math.ceil(events.length / PER_PAGE));
    const [page, setPage] = useState(0);
    const shown = events.slice(page * PER_PAGE, (page + 1) * PER_PAGE);

    return (
        <div>
            <div id="past-events" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((event) => (
                    <EventCard key={event.title} {...event} />
                ))}
            </div>

            <Pagination page={page} pages={pages} onChange={setPage} label="Past events pagination" />
        </div>
    );
}
