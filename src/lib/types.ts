// SLA Sentinel — Type Definitions

// ---- Incident ----
export interface IncidentInput {
  raw_text: string;
}

export interface IncidentExtracted {
  incident_id: string;
  title: string;
  vendor: string;
  contract_ref?: string;
  description: string;
  ticket_opened_at?: string;
  vendor_arrived_at?: string;
  resolved_at?: string;
  severity: string; // e.g. "S1", "P1", "Critical" — contract-specific
}

// ---- SLA Contract ----
export interface SLAContract {
  contract_id: string;
  vendor: string;
  client: string;
  effective_date: string;
  expiry_date: string;
  service_description: string;
  clauses: SLAClause[];
  severity_definitions: Record<string, SeverityDefinition>;
}

export interface SLAClause {
  clause_id: string;
  section: string;
  title: string;
  text: string;
  // Machine-readable fields derived from clause text:
  response_time_minutes?: number;
  onsite_time_hours?: number;
  max_downtime_hours_per_month?: number;
  penalty_per_hour_eur?: number;
  penalty_cap_eur?: number;
  monthly_service_fee_eur?: number;
  exclusions?: string[];
  measurement?: string;
}

export interface SeverityDefinition {
  label: string;
  description: string;
  response_time_minutes: number;
  examples: string[];
}

// ---- Incident Ticket ----
export interface IncidentTicket {
  ticket_id: string;
  vendor: string;
  contract_ref: string;
  title: string;
  description: string;
  severity: string; // e.g. "S1", "P1", "Critical" — contract-specific
  status: "open" | "in_progress" | "resolved" | "closed";
  created_at: string;
  vendor_acknowledged_at?: string;
  vendor_arrived_at?: string;
  resolved_at?: string;
  closed_at?: string;
  facility: string;
  affected_system: string;
}

// Contract-aware penalty terms — extracted from the matched SLA clause.
// Supports vendor-specific fields without code changes per contract.
export interface PenaltyTerms {
  rate_per_hour_eur: number;
  cap_eur: number;
  cap_basis: string; // e.g. "50% of €12,000 monthly fee" or "€50,000 per incident"
  response_penalty_base_eur: number;
  response_penalty_escalated_eur: number;
  response_free_breaches_per_period: number;
}

// ---- Tool Results ----
export interface SLARetrievalResult {
  contract_id: string;
  vendor: string;
  relevant_clauses: SLAClause[];
  retrieval_source: string;
}

export interface DowntimeResult {
  actual_downtime_hours: number;
  allowed_downtime_hours: number;
  excess_hours: number;
  response_time_actual_hours: number;
  response_time_allowed_hours: number;
  response_breach: boolean;
  calculation_detail: string;
}

export interface ThresholdResult {
  breached: boolean;
  severity_label: "NONE" | "MINOR" | "MAJOR" | "CRITICAL";
  excess_hours: number;
  reason: string;
}

export interface PenaltyResult {
  total_penalty_eur: number;
  rate_per_hour_eur: number;
  chargeable_hours: number;
  breakdown_detail: string;
  cap_applied: boolean;
  cap_amount_eur: number;
}

export interface EvidenceItem {
  id: string;
  type: "clause" | "ticket" | "calculation" | "penalty_table" | "policy";
  label: string;
  value: string;
  source: string;
}

export interface MemoResult {
  subject: string;
  status: "BREACH_CONFIRMED" | "NO_BREACH" | "INSUFFICIENT_DATA";
  summary: string;
  sections: MemoSection[];
  recommendation: string;
  next_steps: string[];
}

export interface MemoSection {
  heading: string;
  content: string;
}

// ---- Investigation ----
export interface InvestigationStep {
  id: string;
  tool_name: string;
  status: "pending" | "running" | "complete" | "error";
  label: string;
  result?: unknown;
  error?: string;
  started_at?: string;
  completed_at?: string;
  duration_ms?: number;
}

export interface InvestigationResult {
  incident: IncidentExtracted;
  steps: InvestigationStep[];
  memo?: MemoResult;
  evidence?: EvidenceItem[];
  downtime?: DowntimeResult;
  threshold?: ThresholdResult;
  penalty?: PenaltyResult;
  error?: string;
}
