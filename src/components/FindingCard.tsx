"use client";

import { InvestigationResult } from "@/lib/types";
import { useState } from "react";
import PrintMemo from "./PrintMemo";
import { generateMarkdownReport, downloadMarkdown, printPDFFromMarkdown } from "@/lib/generate-report";

interface Props { result: InvestigationResult; }

export default function FindingCard({ result }: Props) {
  const [showEvidence, setShowEvidence] = useState(false);
  const [showMemo, setShowMemo] = useState(false);
  const [override, setOverride] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const { memo, penalty, threshold, evidence, downtime } = result;
  const isBreach = threshold?.breached ?? false;

  const handleCopy = async () => {
    if (!memo) return;
    await navigator.clipboard.writeText(memo.recommendation + "\n\n" + memo.next_steps.join("\n"));
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2 animate-fadeIn">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Verdict</div>

      <div className={`rounded-lg border p-4 ${override ? "border-stone-300 bg-stone-50" : isBreach ? "border-red-200 bg-red-50/50" : "border-emerald-200 bg-emerald-50/50"}`}>
        {/* Status + citation chips */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold uppercase ${override ? "bg-stone-200 text-stone-600" : isBreach ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${override ? "bg-stone-500" : isBreach ? "bg-red-500" : "bg-emerald-500"}`}/>
            {override ? "OVERRIDDEN" : isBreach ? "SLA BREACH CONFIRMED" : "NO BREACH"}
          </span>
          {evidence?.slice(0, 4).map(e => (
            <span key={e.id} className="text-xs font-medium text-slate-500 bg-white border border-stone-200 rounded px-1.5 py-0.5 font-mono">
              {e.type === "clause" ? "§" : e.type === "ticket" ? "#" : ""}{e.label.split(" ").slice(-1)[0]}
            </span>
          ))}
        </div>

        {/* Bold metrics */}
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-400">Service Credit</div>
            <div className={`text-2xl font-bold ${override ? "text-stone-400 line-through" : "text-amber-600"}`}>
              €{penalty?.total_penalty_eur?.toLocaleString("de-DE") || "0"}
            </div>
            {penalty && <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
              <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              LLM never touches money
            </div>}
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-400">Downtime</div>
            <div className={`text-2xl font-bold ${isBreach ? "text-red-600" : "text-emerald-600"}`}>{downtime?.actual_downtime_hours?.toFixed(1) || "—"}h</div>
            <div className="text-xs text-slate-400 mt-0.5">Allowed {downtime?.allowed_downtime_hours || "—"}h</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-400">Excess</div>
            <div className={`text-2xl font-bold ${(downtime?.excess_hours || 0) > 0 ? "text-red-600" : "text-emerald-600"}`}>{downtime?.excess_hours?.toFixed(1) || "0"}h</div>
            <div className="text-xs text-slate-400 mt-0.5">{threshold?.severity_label || "—"}</div>
          </div>
        </div>

        {/* Recommendation */}
        {memo && (
          <div className="border-t border-stone-200 pt-3">
            {override ? (
              <div className="space-y-1">
                <span className="text-xs font-bold text-stone-500">OVERRIDDEN by Maria Jensen</span>
                <p className="text-sm text-stone-400 line-through">{memo.recommendation}</p>
              </div>
            ) : (
              <p className="text-sm text-slate-700 leading-relaxed">{memo.recommendation}</p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-stone-200">
          <button onClick={() => setShowEvidence(!showEvidence)} className="text-xs font-medium text-slate-500 hover:text-slate-700 px-2 py-1 rounded hover:bg-stone-100 transition-colors">{showEvidence ? "Hide Evidence" : "Evidence"}</button>
          <button onClick={() => setShowMemo(!showMemo)} className="text-xs font-medium text-slate-500 hover:text-slate-700 px-2 py-1 rounded hover:bg-stone-100 transition-colors">{showMemo ? "Hide Memo" : "Memo"}</button>
          <button onClick={handleCopy} className="text-xs font-medium text-slate-500 hover:text-slate-700 px-2 py-1 rounded hover:bg-stone-100 transition-colors">{copied ? "Copied!" : "Copy"}</button>
          <button onClick={() => downloadMarkdown(generateMarkdownReport(result), result.incident.incident_id)} className="text-xs font-medium text-slate-500 hover:text-slate-700 px-2 py-1 rounded hover:bg-stone-100 transition-colors">.md</button>
          <button onClick={() => printPDFFromMarkdown(generateMarkdownReport(result))} className="text-xs font-medium text-slate-500 hover:text-slate-700 px-2 py-1 rounded hover:bg-stone-100 transition-colors">PDF</button>
          {!override && (
            <select onChange={(e) => { if (e.target.value) setOverride(e.target.value); }} value="" className="ml-auto text-xs font-medium text-slate-400 bg-transparent border border-stone-200 rounded px-1.5 py-0.5">
              <option value="" disabled>Override...</option>
              <option value="goodwill">Goodwill</option>
              <option value="waive">Waive</option>
              <option value="escalate_legal">Legal</option>
            </select>
          )}
          {override && <button onClick={() => setOverride(null)} className="ml-auto text-xs text-slate-400">Clear</button>}
        </div>

        {/* Evidence expand */}
        {showEvidence && evidence && (
          <div className="mt-3 pt-3 border-t border-stone-200 space-y-1.5">
            {evidence.map(item => (
              <div key={item.id} className="text-[13px] flex gap-2">
                <span className="font-mono font-bold text-slate-400 flex-shrink-0">[{item.id}]</span>
                <div>
                  <span className="font-medium text-slate-600">{item.label}</span>
                  <span className="text-slate-400 ml-1">{item.value.slice(0, 80)}</span>
                  <div className="text-xs text-slate-400 font-mono">Source: {item.source}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Memo expand */}
        {showMemo && memo && (
          <div className="mt-3 pt-3 border-t border-stone-200 space-y-2">
            {memo.sections.map((s, i) => <div key={i}><div className="text-[13px] font-bold text-slate-600">{s.heading}</div><pre className="text-[13px] text-slate-500 whitespace-pre-wrap font-sans leading-relaxed">{s.content.slice(0, 260)}</pre></div>)}
          </div>
        )}

        {/* Print memo */}
        {memo && evidence && penalty && (
          <PrintMemo memo={memo} evidence={evidence} downtime={result.downtime || null} threshold={result.threshold || null} penalty={penalty} incident={result.incident} vendorName={result.steps[1]?.result != null ? (result.steps[1].result as Record<string,unknown>).vendor as string || "" : ""} contractId={result.steps[1]?.result != null ? (result.steps[1].result as Record<string,unknown>).contract_id as string || "" : ""}/>
        )}
      </div>
    </div>
  );
}
