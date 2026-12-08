"use client"

import { getTicketById } from "@/service/ticket.service"
import { ArrowLeft, FileText } from "lucide-react"
import Link from "next/link"

export default function TicketDetailComponent({ ticketid }: {ticketid: string}) {

    const ticket = getTicketById(ticketid);

    return (
        <div className="grid grid-rows-[auto_1fr_1fr_auto] h-full">
            <div className="p-6 row-span-1">
                <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
                    <ArrowLeft className="w-4 h-4" />
                    <span className="text-sm">Back to main page</span>
                </button>

                <div className="flex items-start justify-between mb-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
                            {ticket.title}
                        </h1>
                        <p className="text-sm text-muted-foreground">Created by {ticket.username}</p>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground text-right">{ticket.createdAt}</p>
                </div>
            </div>

            <div className="px-4 sm:px-6">
                <p className="text-foreground/80 leading-relaxed text-sm whitespace-pre-wrap">
                    {ticket.description}
                </p>
            </div>

            <div className="px-6 sm:px-8 py-6 sm:py-8">
                <h2 className="text-lg sm:text-xl font-semibold text-foreground mb-6">Document</h2>
                <div className="space-y-3">
                {ticket.link.map((doc) => (
                    <Link
                    key={doc}
                    href={doc || '#'}
                    className="flex items-center gap-3 p-3 rounded-md hover:bg-secondary transition-colors group"
                    >
                    <FileText className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0" />
                    <span className="text-sm text-foreground/70 group-hover:text-foreground transition-colors">
                        {doc.length > 30 ? `${doc.substring(0, 30)}...` : doc}
                    </span>
                    </Link>
                ))}
                </div>
            </div>

            <div className="px-6 sm:px-8 py-6 sm:py-8 flex items-end justify-between">
                <div/>
                <p className="text-xs sm:text-sm text-muted-foreground">{ticket.ticketid}</p>
            </div>
        </div>
    )
}