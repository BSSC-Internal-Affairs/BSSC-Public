import { Ticket } from "@/model/ticket";

export default function TicketCard({ticket} : {ticket: Ticket}) {
    return (
        <>
            <h2 className="text-lg font-semibold">{ticket.title}</h2>   
            <p className="text-sm text-muted-foreground">{ticket.description}</p>
            <div className="flex flex-row gap-4 mt-2 text-sm text-muted-foreground">
                <span>Status: {ticket.status}</span>
                <span>Event: {ticket.eventname}</span>
                <span>Date Created: {ticket.createdAt}</span>
            </div>
        </>
    )
}