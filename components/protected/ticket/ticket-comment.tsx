"use client"
import { useUser } from "@/context/user.context";

export default function TicketComment({ ticketid }: {ticketid: string}) {

    //const userContext = useUser();

    return (
        <>
            <div className="mb-4">
                <h3 className="text-xl font-semibold">Comments for Ticket {ticketid}</h3>
            </div>
            <div className="flex justify-between items-center mb-4">
                <button>

                </button>
                <button>

                </button>
            </div>
        </>
    )

}