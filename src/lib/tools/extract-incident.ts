import { IncidentInput, IncidentExtracted } from "../types";
import { extractJSON } from "../vultr";

const EXTRACTION_SCHEMA = `Extract these fields from the incident report:
- incident_id: the ticket ID (like "INC-4827")
- title: short summary of what happened (max 80 chars)
- vendor: the company name of the vendor/service provider
- contract_ref: SLA contract reference if mentioned (like "SLA-2025-0042"), otherwise null
- description: first 200 characters of the incident description
- ticket_opened_at: when the ticket was created, as ISO-8601 string (or null)
- vendor_arrived_at: when the vendor arrived on site, as ISO-8601 string (or null)
- resolved_at: when the issue was resolved, as ISO-8601 string (or null)
- severity: "S1" for critical/total failure, "S2" for major/partial, "S3" for minor

If a time is given as just HH:MM, assume today's date in ISO format.
If a field is not mentioned, set it to null.`;

/**
 * Uses Vultr Nemotron LLM to extract structured incident fields from free text.
 * Falls back to regex if Vultr is unavailable.
 */
export async function extractIncident(
  input: IncidentInput
): Promise<IncidentExtracted> {
  try {
    const result = await extractJSON(
      `Extract the structured fields from this incident report:\n\n${input.raw_text}`,
      EXTRACTION_SCHEMA
    );

    return {
      incident_id: String(result.incident_id || "UNKNOWN"),
      title: String(result.title || input.raw_text.slice(0, 80)),
      vendor: String(result.vendor || "Unknown Vendor"),
      contract_ref: result.contract_ref
        ? String(result.contract_ref)
        : undefined,
      description: String(
        result.description || input.raw_text.slice(0, 200)
      ),
      ticket_opened_at: result.ticket_opened_at
        ? String(result.ticket_opened_at)
        : undefined,
      vendor_arrived_at: result.vendor_arrived_at
        ? String(result.vendor_arrived_at)
        : undefined,
      resolved_at: result.resolved_at
        ? String(result.resolved_at)
        : undefined,
      severity: normalizeSeverity(result.severity),
    };
  } catch (error) {
    console.warn("Vultr extraction failed, using fallback:", error);
    return fallbackExtract(input);
  }
}

function normalizeSeverity(s: unknown): "S1" | "S2" | "S3" {
  const str = String(s || "").toUpperCase();
  if (str.includes("S1") || str.includes("CRITICAL")) return "S1";
  if (str.includes("S2") || str.includes("MAJOR")) return "S2";
  return "S3";
}

/**
 * Fallback regex extraction when Vultr is unavailable.
 */
function fallbackExtract(input: IncidentInput): IncidentExtracted {
  const text = input.raw_text;
  const ticketMatch = text.match(/INC-\d{4}/i);
  // Match vendor name — words after "vendor" until a stop word or comma
  const vendorMatch = text.match(
    /vendor\s+([A-Za-z]+(?:\s+[A-Za-z]+){0,4}?)\s*(?:,|\s+(?:arrived|was|at|opened|notified|created|restored|resolved))/i
  );
  const timeMatches = text.match(/(\d{1,2}:\d{2})/g) || [];

  const lower = text.toLowerCase();
  let severity: "S1" | "S2" | "S3" = "S3";
  if (
    lower.includes("complete") ||
    lower.includes("total") ||
    lower.includes("critical") ||
    lower.includes("spoilage")
  ) {
    severity = "S1";
  } else if (
    lower.includes("partial") ||
    lower.includes("intermittent") ||
    lower.includes("degradation")
  ) {
    severity = "S2";
  }

  return {
    incident_id: ticketMatch ? ticketMatch[0] : "UNKNOWN",
    title: text.split(/[.!]\s*/)[0].slice(0, 80),
    vendor: vendorMatch ? vendorMatch[1] : "Unknown Vendor",
    contract_ref: (text.match(/SLA-\d{4}-\d{4}/i) || [])[0],
    description: text.slice(0, 200),
    ticket_opened_at: buildISO(timeMatches[0]),
    vendor_arrived_at: buildISO(timeMatches[1]),
    resolved_at: buildISO(timeMatches[timeMatches.length - 1]),
    severity,
  };
}

function buildISO(timeStr?: string): string | undefined {
  if (!timeStr) return undefined;
  const today = new Date().toISOString().split("T")[0];
  const [h, m] = timeStr.split(":").map(Number);
  return new Date(
    `${today}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`
  ).toISOString();
}
