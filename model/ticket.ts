export type TicketType = 'design' | 'paperwork' | 'other';
export type TicketStatus = 'activist' | 'manager' | 'excom';
export type TicketDivision = 'event' | 'partnership' | 'danus' | 'pubdoc';

export type Ticket = {
    ticketid: string;
    userid: string;
    eventid: string;
    division: TicketDivision;
    username: string;
    eventname: string;
    title: string;
    description: string;
    link: string[];
    status: TicketStatus;
    createdAt: string;
    type: TicketType;
}

export type TicketComment = {
    commentid: string,
    ticketid: string,
    userid: string,
    username: string,
    content: string,
    timestamp: string


}