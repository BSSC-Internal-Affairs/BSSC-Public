// Buat Ticket
// Reject Ticket
// Approve Ticket

import { api } from "@/lib/utils";
import { Ticket } from "@/model/ticket";

// Get Ticket by ID
export function getTicketById(ticketId: string): Ticket {
  // Implementasi untuk mengambil data ticket berdasarkan ID
  const ticket: Ticket = {
    ticketid: ticketId,
    userid: "user123",
    eventid: "event456",
    division: "event",
    eventname: "Sample Event",
    username: "John Doe",
    title: "Sample Ticket",
    description: "This is a sample ticket description.",
    link: ["https://example.com"],
    status: "activist",
    createdAt: "2024-06-10T12:00:00Z",
    type: "design",
  };
  return ticket;
}

// Get All Tickets
export async function getAllTickets(): Promise<Ticket[]> {
  const res = await api.get("/api/get-all-tickets");
  const tickets: Ticket[] = res.data;
  return tickets;
}
// Get Tickets by User ID
export async function getTicketsByUserId(userId: string): Promise<Ticket[]> {
  const res = await api.get(`/api/get-tickets-by-user-id?user_id=${userId}`);
  const tickets: Ticket[] = res.data;
  return tickets;
}

// Get Tickets by Event ID
export async function getTicketsByEventId(eventId: string): Promise<Ticket[]> {
  const res = await api.get(`/api/get-tickets-by-event-id?event_id=${eventId}`);
  const tickets: Ticket[] = res.data;
  return tickets;
}

// Update Ticket (e.g. change status, update details)
