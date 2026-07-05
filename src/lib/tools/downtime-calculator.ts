import { IncidentExtracted, IncidentTicket, DowntimeResult } from "../types";

/**
 * Computes actual vs allowed downtime from ticket timestamps and SLA clause.
 * This is a deterministic calculation — no LLM involved.
 */
export function calculateDowntime(
  incident: IncidentExtracted,
  ticket: IncidentTicket,
  maxDowntimeHours: number,
  responseTimeMinutes: number
): DowntimeResult {
  // Parse timestamps
  const opened = new Date(ticket.created_at);
  const resolved = ticket.resolved_at ? new Date(ticket.resolved_at) : new Date();
  const arrived = ticket.vendor_arrived_at
    ? new Date(ticket.vendor_arrived_at)
    : undefined;

  // Calculate actual downtime in hours
  const actualDowntimeMs = resolved.getTime() - opened.getTime();
  const actualDowntimeHours = actualDowntimeMs / (1000 * 60 * 60);

  // Calculate response time.
  // For vendors without on-site arrival (e.g. network/remote), use acknowledgment time.
  const ack = ticket.vendor_acknowledged_at
    ? new Date(ticket.vendor_acknowledged_at)
    : undefined;
  const responseTimeMs = arrived
    ? arrived.getTime() - opened.getTime()
    : ack
    ? ack.getTime() - opened.getTime()
    : actualDowntimeMs;
  const responseTimeHours = responseTimeMs / (1000 * 60 * 60);
  const responseTimeAllowedHours = responseTimeMinutes / 60;

  // Calculate excess
  const excessHours = Math.max(0, actualDowntimeHours - maxDowntimeHours);
  const responseBreach = responseTimeHours > responseTimeAllowedHours;

  // Build human-readable calculation detail
  const openedStr = opened.toLocaleTimeString("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const resolvedStr = resolved.toLocaleTimeString("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const hours = Math.floor(actualDowntimeHours);
  const minutes = Math.round((actualDowntimeHours - hours) * 60);

  let detail = `Ticket ${ticket.ticket_id}: ${openedStr} → ${resolvedStr}\n`;
  detail += `Actual downtime: ${hours}h ${minutes}m (${actualDowntimeHours.toFixed(2)}h)\n`;
  detail += `Allowed downtime: ${maxDowntimeHours}h per Clause 4.2\n`;
  if (excessHours > 0) {
    const exh = Math.floor(excessHours);
    const exm = Math.round((excessHours - exh) * 60);
    detail += `Excess downtime: ${exh}h ${exm}m (${excessHours.toFixed(2)}h)`;
  } else {
    detail += `No excess downtime.`;
  }

  return {
    actual_downtime_hours: Math.round(actualDowntimeHours * 100) / 100,
    allowed_downtime_hours: maxDowntimeHours,
    excess_hours: Math.round(excessHours * 100) / 100,
    response_time_actual_hours: Math.round(responseTimeHours * 100) / 100,
    response_time_allowed_hours: responseTimeAllowedHours,
    response_breach: responseBreach,
    calculation_detail: detail,
  };
}
