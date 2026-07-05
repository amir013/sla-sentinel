import { PenaltyResult, PenaltyTerms } from "../types";

/**
 * Calculates service credit / penalty from excess downtime and contract terms.
 * All math is deterministic — no LLM involved.
 *
 * Uses PenaltyTerms extracted from the matched SLA contract,
 * so breakdown text reflects actual contract values, not hardcoded defaults.
 */
export function calculatePenalty(
  excessHours: number,
  terms: PenaltyTerms,
  responseBreach: boolean,
  responseBreachCountThisPeriod: number
): PenaltyResult {
  // Ceiling rounding — "each hour or portion thereof"
  const chargeableHours = Math.ceil(excessHours);
  const downtimePenalty = chargeableHours * terms.rate_per_hour_eur;

  // Response time penalty
  let responsePenalty = 0;
  if (responseBreach) {
    if (
      responseBreachCountThisPeriod >= terms.response_free_breaches_per_period
    ) {
      responsePenalty = terms.response_penalty_escalated_eur;
    } else {
      responsePenalty = terms.response_penalty_base_eur;
    }
  }

  const totalBeforeCap = downtimePenalty + responsePenalty;
  const capApplied = totalBeforeCap > terms.cap_eur;
  const totalPenalty = Math.min(totalBeforeCap, terms.cap_eur);

  // Contract-aware breakdown text
  let breakdown = "";

  if (excessHours > 0) {
    breakdown += `Downtime penalty: €${terms.rate_per_hour_eur.toLocaleString("de-DE")}/h × ${chargeableHours}h `;
    breakdown += `(${excessHours.toFixed(2)}h excess, ceiling rounding) = €${downtimePenalty.toLocaleString("de-DE")}\n`;
  }

  if (responseBreach) {
    breakdown += `Response time penalty: €${responsePenalty.toLocaleString("de-DE")} `;
    if (responseBreachCountThisPeriod >= terms.response_free_breaches_per_period) {
      breakdown += `(escalated — ${responseBreachCountThisPeriod} breaches this period, exceeds ${terms.response_free_breaches_per_period} free)\n`;
    } else {
      breakdown += `(breach ${responseBreachCountThisPeriod} of ${terms.response_free_breaches_per_period} free this period)\n`;
    }
  }

  breakdown += `Subtotal: €${totalBeforeCap.toLocaleString("de-DE")}\n`;

  if (capApplied) {
    breakdown += `Cap applied (${terms.cap_basis}): €${terms.cap_eur.toLocaleString("de-DE")}\n`;
    breakdown += `Credit reduced from €${totalBeforeCap.toLocaleString("de-DE")} to €${totalPenalty.toLocaleString("de-DE")}`;
  } else {
    breakdown += `Cap not reached (${terms.cap_basis}: €${terms.cap_eur.toLocaleString("de-DE")})`;
  }

  return {
    total_penalty_eur: totalPenalty,
    rate_per_hour_eur: terms.rate_per_hour_eur,
    chargeable_hours: chargeableHours,
    breakdown_detail: breakdown,
    cap_applied: capApplied,
    cap_amount_eur: terms.cap_eur,
  };
}

/**
 * Extract PenaltyTerms from a matched SLA clause.
 * Handles vendor-specific field names through fallback chain.
 */
export function extractPenaltyTerms(
  clause: Record<string, unknown> | undefined,
  allClauses: Record<string, unknown>[]
): PenaltyTerms {
  const c = clause || {};
  const all = (key: string): number | undefined => {
    // Search the matched clause first, then all clauses
    const val = c[key] as number | undefined;
    if (val !== undefined) return val;
    for (const other of allClauses) {
      const v = other[key] as number | undefined;
      if (v !== undefined) return v;
    }
    return undefined;
  };

  // Rate: try severity-specific, time-specific, then generic
  const ratePerHour =
    all("penalty_per_hour_eur") ||
    all("penalty_per_hour_s1_eur") ||
    all("penalty_per_hour_business_hours_eur") ||
    800;

  // Cap
  const capEur = all("penalty_cap_eur") || 6000;
  const monthlyFee = all("monthly_service_fee_eur");
  const capBasisStr = (c["cap_basis"] as string) ||
    (monthlyFee ? `50% of €${monthlyFee.toLocaleString("de-DE")} monthly fee` : "€" + capEur.toLocaleString("de-DE"));

  // Response penalties
  const responseBase =
    all("penalty_per_incident_eur") ||
    all("penalty_per_p1_incident_eur") ||
    500;
  const responseEscalated =
    all("escalated_penalty_per_incident_eur") ||
    all("penalty_per_p1_incident_eur") ||
    1000;
  const freeBreaches =
    all("max_free_breaches_per_month") ||
    all("max_free_breaches_per_quarter") ||
    all("max_response_breaches_per_month") ||
    2;

  return {
    rate_per_hour_eur: ratePerHour,
    cap_eur: capEur,
    cap_basis: capBasisStr,
    response_penalty_base_eur: responseBase,
    response_penalty_escalated_eur: responseEscalated,
    response_free_breaches_per_period: freeBreaches,
  };
}
