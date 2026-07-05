// SLA Sentinel — Tool Registry
// Maps tool names to their implementations for the agent orchestrator.

export { extractIncident } from "./extract-incident";
export { retrieveSLA } from "./retrieve-sla";
export { retrieveTicket, retrieveVendorTickets } from "./retrieve-tickets";
export { calculateDowntime } from "./downtime-calculator";
export { checkThreshold } from "./threshold-checker";
export { calculatePenalty, extractPenaltyTerms } from "./penalty-calculator";
export { collectEvidence } from "./evidence-collector";
export { generateMemo } from "./memo-generator";

// Tool metadata for the investigation timeline UI
export const TOOL_METADATA: Record<
  string,
  { label: string; description: string; engine: "vultr" | "deterministic" }
> = {
  extract_incident: {
    label: "Parse incident report",
    description: "Extract structured fields from free-text incident description",
    engine: "vultr",
  },
  retrieve_sla: {
    label: "Retrieve SLA contract",
    description: "Look up vendor SLA and extract relevant clauses",
    engine: "deterministic",
  },
  retrieve_tickets: {
    label: "Retrieve ticket logs",
    description: "Fetch incident ticket timestamps from ITSM system",
    engine: "deterministic",
  },
  calculate_downtime: {
    label: "Calculate downtime",
    description: "Compute actual vs allowed downtime from timestamps",
    engine: "deterministic",
  },
  check_threshold: {
    label: "Check SLA threshold",
    description: "Determine if breach occurred and classify severity",
    engine: "deterministic",
  },
  calculate_penalty: {
    label: "Calculate penalty",
    description: "Compute service credit per contract penalty schedule",
    engine: "deterministic",
  },
  collect_evidence: {
    label: "Collect evidence chain",
    description: "Assemble traceable audit trail with citations",
    engine: "deterministic",
  },
  generate_memo: {
    label: "Generate escalation memo",
    description: "Produce structured memo with findings and recommendations",
    engine: "vultr",
  },
};
