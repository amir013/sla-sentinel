import {
  IncidentExtracted,
  IncidentTicket,
  SLARetrievalResult,
  ThresholdResult,
  PenaltyResult,
  EvidenceItem,
  MemoResult,
  MemoSection,
} from "../types";
import { generateText } from "../vultr";

/**
 * Generates an escalation memo using Vultr Nemotron LLM.
 * Falls back to templates if Vultr is unavailable.
 */
export async function generateMemo(
  incident: IncidentExtracted,
  ticket: IncidentTicket,
  sla: SLARetrievalResult,
  threshold: ThresholdResult,
  penalty: PenaltyResult,
  evidence: EvidenceItem[]
): Promise<MemoResult> {
  const status = threshold.breached
    ? "BREACH_CONFIRMED"
    : "NO_BREACH";

  try {
    const systemPrompt = `You are an enterprise SLA operations manager. Write professional, factual escalation memos.
Use formal business English. Include specific clause references, amounts, dates, and next steps.
Be concise. No fluff. Each section should be directly usable by an operations team.`;

    const findingsText = `
Vendor: ${sla.vendor}
Contract: ${sla.contract_id}
Ticket: ${ticket.ticket_id} — ${ticket.title}
Facility: ${ticket.facility}
System: ${ticket.affected_system}
Severity: ${ticket.severity}
Created: ${new Date(ticket.created_at).toLocaleString("en-GB")}
Resolved: ${ticket.resolved_at ? new Date(ticket.resolved_at).toLocaleString("en-GB") : "N/A"}
Description: ${ticket.description}

SLA Analysis:
${threshold.reason}
Breach Status: ${status}
Severity: ${threshold.severity_label}

Financial Impact:
Service Credit Due: €${penalty.total_penalty_eur.toLocaleString("de-DE")}
Rate: €${penalty.rate_per_hour_eur}/hour × ${penalty.chargeable_hours} chargeable hours
${penalty.breakdown_detail}

Evidence:
${evidence.map((e) => `[${e.id}] ${e.type.toUpperCase()}: ${e.label} — Source: ${e.source}`).join("\n")}
`;

    const prompt = `Based on the following SLA investigation findings, write an escalation memo with these sections:
1. Incident Summary — key facts
2. SLA Analysis — which clauses apply, whether breached
3. Financial Impact — service credit due, calculation
4. Evidence Chain — cited sources
5. Recommendation — what action to take
6. Next Steps — concrete actions

${findingsText}`;

    const memoText = await generateText(prompt, systemPrompt);

    // Parse the LLM response into sections
    const sections = parseLLMMemo(memoText);
    const summary = extractSummary(sections);

    const recommendation =
      status === "BREACH_CONFIRMED"
        ? sections.find((s) =>
            s.heading.toLowerCase().includes("recommendation")
          )?.content ||
          `Escalate to ${sla.vendor} Account Manager. Claim €${penalty.total_penalty_eur.toLocaleString("de-DE")} service credit.`
        : "No action required. Incident was within SLA limits. File for audit record.";

    const nextSteps =
      status === "BREACH_CONFIRMED"
        ? [
            `Send escalation memo to ${sla.vendor} account manager within 48 hours`,
            `Apply €${penalty.total_penalty_eur.toLocaleString("de-DE")} credit to next invoice`,
            "Log breach in vendor performance tracker",
            "Review at next quarterly business review if repeat pattern emerges",
          ]
        : [
            "File investigation report for audit trail",
            "Close investigation in ITSM system",
            "No financial recovery action required",
          ];

    return {
      subject: `${status === "BREACH_CONFIRMED" ? "SLA Breach" : "SLA Review"}: ${ticket.ticket_id} — ${ticket.title}`,
      status,
      summary,
      sections,
      recommendation,
      next_steps: nextSteps,
    };
  } catch (error) {
    console.warn("Vultr memo generation failed, using fallback:", error);
    return fallbackMemo(incident, ticket, sla, threshold, penalty, evidence);
  }
}

function parseLLMMemo(text: string): MemoSection[] {
  const sections: MemoSection[] = [];
  // Split on numbered headings like "1. Incident Summary" or "### 1. Incident Summary"
  const parts = text.split(/(?:^|\n)(?:#{1,3}\s*)?(?:\d+\.)\s+/m);

  if (parts.length <= 1) {
    // No numbered sections found, treat entire text as one section
    return [
      { heading: "Escalation Memo", content: text.trim() },
    ];
  }

  // First part before any heading is discarded (intro text)
  for (let i = 1; i < parts.length; i++) {
    const lines = parts[i].trim().split("\n");
    const heading = lines[0].trim();
    const content = lines.slice(1).join("\n").trim();
    sections.push({ heading, content: content || heading });
  }

  return sections;
}

function extractSummary(sections: MemoSection[]): string {
  const incidentSection = sections.find((s) =>
    s.heading.toLowerCase().includes("incident")
  );
  if (incidentSection) {
    return incidentSection.content.split("\n")[0].slice(0, 200);
  }
  return sections[0]?.content.slice(0, 200) || "";
}

/**
 * Fallback template-based memo (no Vultr).
 */
function fallbackMemo(
  incident: IncidentExtracted,
  ticket: IncidentTicket,
  sla: SLARetrievalResult,
  threshold: ThresholdResult,
  penalty: PenaltyResult,
  evidence: EvidenceItem[]
): MemoResult {
  const status = threshold.breached ? "BREACH_CONFIRMED" : "NO_BREACH";
  const sections: MemoSection[] = [
    {
      heading: "1. Incident Summary",
      content: [
        `Vendor: ${sla.vendor}`,
        `Contract: ${sla.contract_id}`,
        `Ticket: ${ticket.ticket_id}`,
        `Facility: ${ticket.facility}`,
        `System: ${ticket.affected_system}`,
        `Severity: ${ticket.severity}`,
        `Created: ${new Date(ticket.created_at).toLocaleString("en-GB")}`,
        ticket.resolved_at
          ? `Resolved: ${new Date(ticket.resolved_at).toLocaleString("en-GB")}`
          : "",
        `Description: ${ticket.description.slice(0, 200)}`,
      ]
        .filter(Boolean)
        .join("\n"),
    },
    {
      heading: "2. SLA Analysis",
      content: `${threshold.reason}\n\nBreach Status: ${status}\nSeverity: ${threshold.severity_label}`,
    },
    {
      heading: "3. Financial Impact",
      content: `Service Credit Due: €${penalty.total_penalty_eur.toLocaleString("de-DE")}\n${penalty.breakdown_detail}`,
    },
    {
      heading: "4. Evidence Chain",
      content: evidence
        .map((e) => `[${e.id}] ${e.type.toUpperCase()}: ${e.label}\n    Source: ${e.source}`)
        .join("\n\n"),
    },
    {
      heading: "5. Recommendation",
      content:
        status === "BREACH_CONFIRMED"
          ? `Escalate to ${sla.vendor} Account Manager. Claim €${penalty.total_penalty_eur.toLocaleString("de-DE")} service credit.`
          : "No action required. Incident within SLA limits.",
    },
  ];

  return {
    subject: `${status === "BREACH_CONFIRMED" ? "SLA Breach" : "SLA Review"}: ${ticket.ticket_id} — ${ticket.title}`,
    status,
    summary: sections[0].content.split("\n")[0],
    sections,
    recommendation: sections[4].content,
    next_steps:
      status === "BREACH_CONFIRMED"
        ? [
            `Send escalation memo to ${sla.vendor} account manager within 48 hours`,
            `Apply €${penalty.total_penalty_eur.toLocaleString("de-DE")} credit to next invoice`,
            "Log breach in vendor performance tracker",
          ]
        : ["File for audit record"],
  };
}
