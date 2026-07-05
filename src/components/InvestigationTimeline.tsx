"use client";

import { InvestigationStep } from "@/lib/types";
import { TOOL_METADATA } from "@/lib/tools";

function EngineTag({ toolName }: { toolName: string }) {
  const meta = TOOL_METADATA[toolName];
  if (!meta) return null;
  const isVultr = meta.engine === "vultr";
  return (
    <span
      className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
        isVultr
          ? "bg-violet-100 text-violet-600 border border-violet-200"
          : "bg-zinc-100 text-zinc-400 border border-zinc-200"
      }`}
    >
      {isVultr ? "Vultr LLM" : "Engine"}
    </span>
  );
}

interface Props {
  steps: InvestigationStep[];
}

export default function InvestigationTimeline({ steps }: Props) {
  if (steps.length === 0) return null;

  return (
    <div className="space-y-0">
      {steps.map((step, i) => {
        const isLast = i === steps.length - 1;
        const isRunning = step.status === "running";
        const isComplete = step.status === "complete";
        const isError = step.status === "error";

        return (
          <div
            key={step.id}
            className={`relative flex items-start gap-3 px-3 py-2 rounded-md transition-all duration-300 ${
              isRunning ? "bg-amber-50 border border-amber-200" :
              isComplete ? "" :
              isError ? "bg-red-50 border border-red-200" : ""
            }`}
            style={{
              animationDelay: `${i * 80}ms`,
              animation: (isComplete || isRunning) ? "fadeSlideIn 0.4s ease-out forwards" : "none",
            }}
          >
            {/* Status icon */}
            <div className="flex-shrink-0 mt-0.5">
              {isRunning && (
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-100">
                  <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-amber-500" />
                </span>
              )}
              {isComplete && (
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100">
                  <svg className="h-3 w-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              )}
              {isError && (
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-100">
                  <svg className="h-3 w-3 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </span>
              )}
            </div>

            {/* Label + detail */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <span className={`text-sm ${isComplete ? "text-zinc-800" : isRunning ? "text-amber-600 font-medium" : "text-zinc-400"}`}>
                    {step.label}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">{step.tool_name}()</span>
                  <EngineTag toolName={step.tool_name} />
                </span>
                {step.duration_ms !== undefined && (
                  <span className="text-xs text-zinc-400 tabular-nums flex-shrink-0">
                    {step.duration_ms < 1000 ? `${step.duration_ms}ms` : `${(step.duration_ms / 1000).toFixed(1)}s`}
                  </span>
                )}
              </div>
              {isComplete && step.result != null && <StepResultPreview toolName={step.tool_name} result={step.result} />}
              {isError && step.error && <p className="text-xs text-red-500 mt-0.5">{step.error}</p>}
            </div>

            {!isLast && (
              <div className={`absolute left-[21px] top-8 bottom-0 w-px ${isComplete ? "bg-zinc-200" : "bg-transparent"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function StepResultPreview({ toolName, result }: { toolName: string; result: unknown }) {
  switch (toolName) {
    case "extract_incident": {
      const r = result as Record<string, unknown>;
      return <p className="text-xs text-zinc-500 mt-0.5 truncate">{String(r.vendor || "")} · Ticket {String(r.incident_id || "")} · Severity: {String(r.severity || "")}</p>;
    }
    case "retrieve_sla": {
      const r = result as Record<string, unknown>;
      const clauses = r.relevant_clauses as Array<{ clause_id: string }> | undefined;
      return <p className="text-xs text-zinc-500 mt-0.5 truncate">{String(r.contract_id || "")} · {clauses?.map((c) => `§${c.clause_id}`).join(", ")}</p>;
    }
    case "retrieve_tickets": {
      const r = result as Record<string, unknown>;
      return <p className="text-xs text-zinc-500 mt-0.5 truncate">Ticket {String(r.ticket_id || "")} · {String(r.facility || "")} · {String(r.affected_system || "")}</p>;
    }
    case "calculate_downtime": {
      const r = result as Record<string, unknown>;
      const excess = Number(r.excess_hours || 0);
      return <p className={`text-xs mt-0.5 truncate ${excess > 0 ? "text-amber-600" : "text-emerald-600"}`}>Actual: {Number(r.actual_downtime_hours).toFixed(1)}h · Allowed: {Number(r.allowed_downtime_hours)}h{excess > 0 ? ` · Excess: ${excess.toFixed(1)}h` : " · Within limit"}</p>;
    }
    case "check_threshold": {
      const r = result as Record<string, unknown>;
      return <p className={`text-xs mt-0.5 font-medium ${r.breached ? "text-red-600" : "text-emerald-600"}`}>{r.breached ? `BREACH — ${r.severity_label}` : "NO BREACH — Within SLA limits"}</p>;
    }
    case "calculate_penalty": {
      const r = result as Record<string, unknown>;
      return <p className="text-xs text-amber-600 mt-0.5 font-medium">€{Number(r.total_penalty_eur || 0).toLocaleString("de-DE")}{r.cap_applied ? " (cap applied)" : ""}</p>;
    }
    case "collect_evidence": {
      const items = result as Array<{ id: string }>;
      return <p className="text-xs text-zinc-500 mt-0.5">{items?.length || 0} evidence items collected</p>;
    }
    case "generate_memo": {
      const r = result as Record<string, unknown>;
      return <p className="text-xs text-zinc-500 mt-0.5 truncate">{String(r.subject || "").slice(0, 80)}</p>;
    }
    default:
      return null;
  }
}
