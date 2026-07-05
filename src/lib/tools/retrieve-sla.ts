import { SLAContract, SLARetrievalResult } from "../types";
import { ALL_CONTRACTS } from "../../data/sla-contracts/index";

/**
 * Searches ALL registered SLA contracts for a vendor match.
 * Not hardcoded — works across any contract in the registry.
 *
 * Matching strategy:
 * 1. Exact contract_ref match if provided
 * 2. Vendor name substring match (case-insensitive)
 * 3. First word of vendor name match (handles "CoolTech" vs "CoolTech Industries GmbH")
 */
export function retrieveSLA(
  vendor: string,
  contractRef?: string
): SLARetrievalResult {
  const vendorLower = vendor.toLowerCase().trim();
  const vendorFirstWord = vendorLower.split(/\s+/)[0];

  let contract: SLAContract | undefined;

  // Strategy 1: exact contract ref
  if (contractRef) {
    contract = ALL_CONTRACTS.find((c) => c.contract_id === contractRef);
  }

  // Strategy 2: vendor name contains search term or vice versa
  if (!contract) {
    contract = ALL_CONTRACTS.find(
      (c) =>
        c.vendor.toLowerCase().includes(vendorLower) ||
        vendorLower.includes(c.vendor.toLowerCase())
    );
  }

  // Strategy 3: match on first word (e.g. "CoolTech" matches "CoolTech Industries GmbH")
  if (!contract && vendorFirstWord.length >= 3) {
    contract = ALL_CONTRACTS.find((c) =>
      c.vendor.toLowerCase().startsWith(vendorFirstWord)
    );
  }

  if (!contract) {
    const available = ALL_CONTRACTS.map((c) => c.vendor).join(", ");
    throw new Error(
      `No SLA contract found for vendor "${vendor}". Available contracts: ${available}`
    );
  }

  // Collect clauses relevant to incident investigation.
  // Include any clause that has machine-readable penalty/downtime/response fields,
  // OR matches by title keyword.
  const investigationClauses = contract.clauses.filter((c) => {
    const title = c.title.toLowerCase();
    const hasMachineFields = !!(
      c.response_time_minutes ||
      c.max_downtime_hours_per_month ||
      c.penalty_per_hour_eur ||
      c.penalty_cap_eur
    );
    const hasKeyword =
      title.includes("response") ||
      title.includes("downtime") ||
      title.includes("service credit") ||
      title.includes("penalty") ||
      title.includes("availability") ||
      title.includes("uptime") ||
      title.includes("monitoring gap") ||
      title.includes("resolution");
    return hasMachineFields || hasKeyword;
  });

  return {
    contract_id: contract.contract_id,
    vendor: contract.vendor,
    relevant_clauses: investigationClauses,
    retrieval_source: `local_document_store (${ALL_CONTRACTS.length} contracts indexed)`,
  };
}
