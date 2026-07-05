import {
  EvidenceItem,
  SLARetrievalResult,
  IncidentTicket,
  DowntimeResult,
  PenaltyResult,
} from "../types";

/**
 * Assembles a chain of evidence linking each finding to its source.
 * Each item is individually traceable — this is the audit trail.
 */
export function collectEvidence(
  slaRetrieval: SLARetrievalResult,
  ticket: IncidentTicket,
  downtime: DowntimeResult,
  penalty: PenaltyResult
): EvidenceItem[] {
  const evidence: EvidenceItem[] = [];
  let id = 1;

  // 1. SLA clause evidence
  for (const clause of slaRetrieval.relevant_clauses) {
    evidence.push({
      id: `E${String(id++).padStart(2, "0")}`,
      type: "clause",
      label: `SLA Contract ${slaRetrieval.contract_id} §${clause.clause_id}`,
      value: clause.title,
      source: `${slaRetrieval.contract_id} — ${clause.section}`,
    });
  }

  // 2. Ticket evidence
  evidence.push({
    id: `E${String(id++).padStart(2, "0")}`,
    type: "ticket",
    label: `Incident Ticket ${ticket.ticket_id}`,
    value: [
      `Created: ${new Date(ticket.created_at).toLocaleString("en-GB")}`,
      ticket.vendor_arrived_at
        ? `Vendor arrived: ${new Date(ticket.vendor_arrived_at).toLocaleString("en-GB")}`
        : null,
      ticket.resolved_at
        ? `Resolved: ${new Date(ticket.resolved_at).toLocaleString("en-GB")}`
        : null,
    ]
      .filter(Boolean)
      .join(" | "),
    source: `ITSM System — Ticket ${ticket.ticket_id}`,
  });

  // 3. Calculation evidence
  evidence.push({
    id: `E${String(id++).padStart(2, "0")}`,
    type: "calculation",
    label: "Downtime Calculation",
    value: downtime.calculation_detail.replace(/\n/g, " — "),
    source: `Deterministic tool: downtime_calculator()`,
  });

  // 4. Penalty table evidence
  evidence.push({
    id: `E${String(id++).padStart(2, "0")}`,
    type: "penalty_table",
    label: `Penalty Calculation (§8.1)`,
    value: penalty.breakdown_detail.replace(/\n/g, " — "),
    source: `Contract ${slaRetrieval.contract_id} §8.1 & §8.2`,
  });

  return evidence;
}
