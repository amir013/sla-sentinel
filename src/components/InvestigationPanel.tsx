"use client";

import { InvestigationResult } from "@/lib/types";
import FindingCard from "./FindingCard";

interface Props {
  result: InvestigationResult | null; vendor: string; ticketId: string; isRunning: boolean;
}


export default function InvestigationPanel({ result, vendor, ticketId, isRunning }: Props) {
  if (!result && !isRunning) return null;

  const totalS = result ? (result.steps.reduce((t, s) => t + (s.duration_ms || 0), 0) / 1000).toFixed(1) : "—";

  return (
    <section className="animate-fadeIn space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Agent Investigation</span>
          <span className="text-sm text-slate-400 ml-2">{vendor} · {ticketId}</span>
        </div>
        <span className={`text-sm ${isRunning ? "text-violet-600 font-medium" : "text-slate-400"}`}>
          {isRunning ? "Running..." : `Completed in ${totalS}s`}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT: Agent Trace — 5 cols */}
        <div className="lg:col-span-5 rounded-lg border border-stone-200 bg-white p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Agent Trace</div>
          {result?.steps?.length ? (
            <div className="space-y-0.5">
              {result.steps.map((step, i) => {
                const isComplete = step.status === "complete";
                const isRunning = step.status === "running";
                const isVultr = step.tool_name === "extract_incident" || step.tool_name === "generate_memo";
                
                return (
                  <div key={step.id} className={`flex items-start gap-2 px-2 py-1.5 rounded text-sm ${isRunning ? "bg-violet-50" : ""}`}>
                    <span className="flex-shrink-0 mt-0.5">
                      {isComplete ? <span className="text-emerald-500 font-bold">{i+1}</span> :
                       isRunning ? <span className="inline-block h-3 w-3 rounded-full bg-violet-500 animate-pulse"/> :
                       <span className="text-slate-300">{i+1}</span>}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[13px] font-semibold text-slate-600">{step.tool_name}()</span>
                        <span className={`text-[12px] uppercase font-medium rounded px-1 py-0.5 ${isVultr ? "bg-violet-50 text-violet-600 border border-violet-200" : "bg-slate-100 text-slate-500 border border-slate-200"}`}>{isVultr ? "Vultr LLM" : "Engine"}</span>
                      </div>
                      {isComplete && <StepSummary step={step} />}
                    </div>
                    {step.duration_ms !== undefined && (
                      <span className="text-[13px] text-slate-400 flex-shrink-0">{step.duration_ms}ms</span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-1.5">
              {Array.from({length:8}).map((_,i) => (
                <div key={i} className="flex items-center gap-2 px-2 py-1.5"><span className="h-3 w-3 rounded-full bg-slate-100"/><div className="h-3 bg-slate-100 rounded w-40 animate-pulse"/></div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Verdict + Evidence — 7 cols */}
        <div className="lg:col-span-7">
          {result?.memo ? <FindingCard result={result} /> :
           <div className="rounded-lg border border-stone-200 bg-white p-4">
             <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Verdict</div>
             <div className="space-y-2">
               <div className="h-6 bg-slate-100 rounded w-32 animate-pulse"/>
               <div className="grid grid-cols-2 gap-3"><div className="h-14 bg-slate-50 rounded animate-pulse"/><div className="h-14 bg-slate-50 rounded animate-pulse"/></div>
             </div>
           </div>
          }
        </div>
      </div>
    </section>
  );
}

function StepSummary({ step }: { step: { tool_name: string; result?: unknown } }) {
  const r = step.result as Record<string, unknown> | undefined;
  if (!r) return null;

  switch (step.tool_name) {
    case "extract_incident":
      return <div className="text-[13px] text-slate-500 mt-0.5">→ {String(r.vendor || "")} · {String(r.incident_id || "")} · {String(r.severity || "")}</div>;
    case "retrieve_sla":
      return <div className="text-[13px] text-slate-500 mt-0.5">→ {String(r.contract_id || "")} {(r.relevant_clauses as Array<{clause_id:string}> | undefined)?.map(c => `§${c.clause_id}`).join(", ")}</div>;
    case "retrieve_tickets":
      return <div className="text-[13px] text-slate-500 mt-0.5">→ {String(r.ticket_id || "")} · {String((r as Record<string,unknown>).facility || "")}</div>;
    case "calculate_downtime": {
      const excess = Number(r.excess_hours || 0);
      return <div className={`text-[13px] mt-0.5 font-medium ${excess > 0 ? "text-red-600" : "text-emerald-600"}`}>→ {Number(r.actual_downtime_hours).toFixed(1)}h actual / {Number(r.allowed_downtime_hours)}h allowed{excess > 0 ? ` (${excess.toFixed(1)}h excess)` : ""}</div>;
    }
    case "check_threshold":
      return <div className={`text-[13px] mt-0.5 font-bold ${r.breached ? "text-red-600" : "text-emerald-600"}`}>→ {r.breached ? `BREACH — ${r.severity_label}` : "NO BREACH"}</div>;
    case "calculate_penalty":
      return <div className="text-[13px] text-amber-600 mt-0.5 font-bold">→ €{Number(r.total_penalty_eur || 0).toLocaleString("de-DE")}</div>;
    case "collect_evidence":
      return <div className="text-[13px] text-slate-500 mt-0.5">→ {(r as unknown as unknown[] || []).length} items collected</div>;
    case "generate_memo":
      return <div className="text-[13px] text-slate-500 mt-0.5">→ {String(r.subject || "").slice(0, 60)}</div>;
    default: return null;
  }
}
