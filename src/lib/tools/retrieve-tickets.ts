import { IncidentTicket } from "../types";
import ticketsData from "../../data/incident-tickets.json";

/**
 * Retrieves incident ticket details from the ticket database.
 * V1: Static JSON lookup. V2: Could integrate with ServiceNow/Jira API.
 */
export function retrieveTicket(ticketId: string): IncidentTicket {
  const tickets = (ticketsData as { tickets: IncidentTicket[] }).tickets;
  const ticket = tickets.find((t) => t.ticket_id === ticketId);

  if (!ticket) {
    throw new Error(`Ticket ${ticketId} not found in ITSM system`);
  }

  return ticket;
}

/**
 * Returns all tickets for a given vendor within a date range.
 * Used for portfolio view and repeat-breach detection.
 */
export function retrieveVendorTickets(
  vendor: string,
  since?: string
): IncidentTicket[] {
  const tickets = (ticketsData as { tickets: IncidentTicket[] }).tickets;
  return tickets
    .filter((t) => t.vendor === vendor)
    .filter((t) => {
      if (!since) return true;
      return new Date(t.created_at) >= new Date(since);
    });
}
