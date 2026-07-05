import {
  IncidentInput,
  InvestigationStep,
  InvestigationResult,
} from "./types";
import {
  extractIncident,
  retrieveSLA,
  retrieveTicket,
  retrieveVendorTickets,
  calculateDowntime,
  checkThreshold,
  calculatePenalty,
  extractPenaltyTerms,
  collectEvidence,
  generateMemo,
  TOOL_METADATA,
} from "./tools";

/**
 * SLA Sentinel Agent Orchestrator
 *
 * Runs the investigation pipeline step by step.
 * Fixed sequence for demo reliability — the LLM is used for NL tasks
 * (extraction, memo generation) while math & logic stay deterministic.
 *
 * Returns all steps with timing metadata for the animated timeline.
 */
export async function investigate(
  input: IncidentInput
): Promise<InvestigationResult> {
  const steps: InvestigationStep[] = [];
  const startTime = Date.now();

  // ---- Step 1: Extract incident ----
  let step = createStep("extract_incident", 1);
  steps.push(step);
  const stepStart = Date.now();
  try {
    const incident = await extractIncident(input);
    step.status = "complete";
    step.result = incident;
    step.completed_at = new Date().toISOString();
    step.duration_ms = Date.now() - stepStart;

    // ---- Step 2: Retrieve SLA ----
    step = createStep("retrieve_sla", 2);
    steps.push(step);
    const step2Start = Date.now();
    const sla = retrieveSLA(incident.vendor, incident.contract_ref);
    step.status = "complete";
    step.result = sla;
    step.completed_at = new Date().toISOString();
    step.duration_ms = Date.now() - step2Start;

    // ---- Step 3: Retrieve ticket ----
    step = createStep("retrieve_tickets", 3);
    steps.push(step);
    const step3Start = Date.now();
    const ticket = retrieveTicket(incident.incident_id);
    step.status = "complete";
    step.result = ticket;
    step.completed_at = new Date().toISOString();
    step.duration_ms = Date.now() - step3Start;

    // ---- Step 4: Calculate downtime ----
    step = createStep("calculate_downtime", 4);
    steps.push(step);
    const step4Start = Date.now();
    // Find clauses by field presence first, then keyword fallback
    const downtimeClause = sla.relevant_clauses.find(
      (c) => c.max_downtime_hours_per_month !== undefined
    ) || sla.relevant_clauses.find(
      (c) => c.title.toLowerCase().includes("downtime")
    );
    const responseClause = sla.relevant_clauses.find(
      (c) => c.response_time_minutes !== undefined
    ) || sla.relevant_clauses.find(
      (c) => c.title.toLowerCase().includes("response")
    );
    const maxDowntime = downtimeClause?.max_downtime_hours_per_month || 4;
    const responseTime =
      responseClause?.response_time_minutes || 30;
    const downtime = calculateDowntime(
      incident,
      ticket,
      maxDowntime,
      responseTime
    );
    step.status = "complete";
    step.result = downtime;
    step.completed_at = new Date().toISOString();
    step.duration_ms = Date.now() - step4Start;

    // ---- Step 5: Check threshold ----
    step = createStep("check_threshold", 5);
    steps.push(step);
    const step5Start = Date.now();
    const threshold = checkThreshold(downtime);
    step.status = "complete";
    step.result = threshold;
    step.completed_at = new Date().toISOString();
    step.duration_ms = Date.now() - step5Start;

    // ---- Step 6: Calculate penalty ----
    step = createStep("calculate_penalty", 6);
    steps.push(step);
    const step6Start = Date.now();
    const penaltyClause = sla.relevant_clauses.find(
      (c) =>
        c.title.toLowerCase().includes("service credit") ||
        c.title.toLowerCase().includes("downtime breach") ||
        c.title.toLowerCase().includes("penalty")
    );
    const terms = extractPenaltyTerms(
      penaltyClause as unknown as Record<string, unknown> | undefined,
      sla.relevant_clauses as unknown as Record<string, unknown>[]
    );
    // Count response breaches from this vendor in the current period
    const vendorTickets = retrieveVendorTickets(incident.vendor);
    const thisMonth = new Date(ticket.created_at).getMonth();
    const responseBreachCount = vendorTickets.filter((t) => {
      const tMonth = new Date(t.created_at).getMonth();
      if (tMonth !== thisMonth) return false;
      // A response breach occurs when vendor arrived > allowed response time
      if (!t.vendor_arrived_at) return false;
      const responseHrs =
        (new Date(t.vendor_arrived_at).getTime() -
          new Date(t.created_at).getTime()) /
        (1000 * 60 * 60);
      return responseHrs > responseTime / 60;
    }).length;

    const penalty = calculatePenalty(
      downtime.excess_hours,
      terms,
      downtime.response_breach,
      responseBreachCount
    );
    step.status = "complete";
    step.result = penalty;
    step.completed_at = new Date().toISOString();
    step.duration_ms = Date.now() - step6Start;

    // ---- Step 7: Collect evidence ----
    step = createStep("collect_evidence", 7);
    steps.push(step);
    const step7Start = Date.now();
    const evidence = collectEvidence(sla, ticket, downtime, penalty);
    step.status = "complete";
    step.result = evidence;
    step.completed_at = new Date().toISOString();
    step.duration_ms = Date.now() - step7Start;

    // ---- Step 8: Generate memo ----
    step = createStep("generate_memo", 8);
    steps.push(step);
    const step8Start = Date.now();
    const memo = await generateMemo(
      incident,
      ticket,
      sla,
      threshold,
      penalty,
      evidence
    );
    step.status = "complete";
    step.result = memo;
    step.completed_at = new Date().toISOString();
    step.duration_ms = Date.now() - step8Start;

    return {
      incident,
      steps,
      memo,
      evidence,
      downtime,
      threshold,
      penalty,
    };
  } catch (error) {
    // Mark current step as error
    step.status = "error";
    step.error =
      error instanceof Error ? error.message : "Unknown error";
    step.completed_at = new Date().toISOString();
    step.duration_ms = Date.now() - startTime;

    return {
      incident: {
        incident_id: "ERROR",
        title: "Investigation Failed",
        vendor: "Unknown",
        contract_ref: "Unknown",
        description: input.raw_text,
        ticket_opened_at: new Date().toISOString(),
        severity: "S3",
      },
      steps,
      error: step.error,
    };
  }
}

function createStep(
  toolName: string,
  order: number
): InvestigationStep {
  const meta = TOOL_METADATA[toolName];
  return {
    id: `step_${order}_${toolName}`,
    tool_name: toolName,
    status: "running",
    label: meta?.label || toolName,
    started_at: new Date().toISOString(),
  };
}
