import { DowntimeResult, ThresholdResult } from "../types";

/**
 * Determines whether an SLA breach occurred and its severity.
 * Pure deterministic logic — no LLM.
 */
export function checkThreshold(downtime: DowntimeResult): ThresholdResult {
  const { excess_hours, response_breach } = downtime;

  // Determine breach severity based on excess hours
  let severityLabel: ThresholdResult["severity_label"];
  let reason: string;

  if (excess_hours <= 0 && !response_breach) {
    severityLabel = "NONE";
    reason = `Downtime of ${downtime.actual_downtime_hours}h is within the ${downtime.allowed_downtime_hours}h monthly allowance. Response time of ${downtime.response_time_actual_hours}h is within the ${downtime.response_time_allowed_hours}h target. No breach detected.`;
  } else if (excess_hours <= 0 && response_breach) {
    severityLabel = "MINOR";
    reason = `Downtime is within ${downtime.allowed_downtime_hours}h allowance, but response time of ${downtime.response_time_actual_hours}h exceeds the ${downtime.response_time_allowed_hours}h target. Minor breach — response time penalty only.`;
  } else if (excess_hours <= 2) {
    severityLabel = "MINOR";
    reason = `Excess downtime of ${excess_hours.toFixed(1)}h represents a minor breach. Service credit applies at standard rate.`;
  } else if (excess_hours <= 6) {
    severityLabel = "MAJOR";
    reason = `Excess downtime of ${excess_hours.toFixed(1)}h represents a major breach. This is ${excess_hours.toFixed(1)}h beyond the ${downtime.allowed_downtime_hours}h contractual allowance. Service credit applies at standard rate.`;
  } else {
    severityLabel = "CRITICAL";
    reason = `Excess downtime of ${excess_hours.toFixed(1)}h represents a critical breach — more than double the ${downtime.allowed_downtime_hours}h allowance. Immediate escalation recommended. Service credit applies at standard rate; review cap applicability.`;
  }

  return {
    breached: excess_hours > 0 || response_breach,
    severity_label: severityLabel,
    excess_hours: Math.round(excess_hours * 100) / 100,
    reason,
  };
}
