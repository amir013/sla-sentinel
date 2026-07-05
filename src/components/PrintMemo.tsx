"use client";

import { MemoResult, EvidenceItem, DowntimeResult, ThresholdResult, PenaltyResult, IncidentExtracted } from "@/lib/types";

interface Props {
  memo: MemoResult;
  evidence: EvidenceItem[];
  downtime: DowntimeResult | null;
  threshold: ThresholdResult | null;
  penalty: PenaltyResult | null;
  incident: IncidentExtracted;
  vendorName: string;
  contractId: string;
}

export function triggerPDF() { window.print(); }

export default function PrintMemo({ memo, evidence, downtime, threshold, penalty, incident, vendorName, contractId }: Props) {
  const isBreach = threshold?.breached ?? false;
  const now = new Date().toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="hidden print:block p-8 font-sans text-black bg-white max-w-[210mm] mx-auto">
      {/* Header */}
      <div className="border-b-2 border-gray-800 pb-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight">SLA Breach Investigation Report</h1>
            <p className="text-sm text-gray-600 mt-1">SLA Sentinel · Generated {now}</p>
          </div>
          <div className="text-right text-xs text-gray-500">
            <div>Vultr Serverless Inference</div>
            <div>NVIDIA Nemotron Cascade 2</div>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className={`inline-block px-4 py-2 rounded-md text-sm font-bold uppercase mb-6 ${isBreach ? "bg-red-100 text-red-800 border border-red-300" : "bg-green-100 text-green-800 border border-green-300"}`}>
        {isBreach ? "⚠ SLA Breach Confirmed" : "✓ No Breach Detected"}
      </div>

      {/* Incident Summary */}
      <h2 className="text-sm font-bold uppercase tracking-wider text-gray-600 border-b border-gray-300 pb-1 mb-3">Incident</h2>
      <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-xs mb-6">
        <div><span className="text-gray-500">Ticket ID:</span> <span className="font-mono font-semibold">{incident.incident_id}</span></div>
        <div><span className="text-gray-500">Vendor:</span> <span className="font-semibold">{vendorName}</span></div>
        <div><span className="text-gray-500">Contract:</span> <span className="font-mono">{contractId}</span></div>
        <div><span className="text-gray-500">Severity:</span> <span className="font-bold">{incident.severity}</span></div>
        <div className="col-span-2"><span className="text-gray-500">Description:</span> <span>{incident.description}</span></div>
      </div>

      {/* SLA Analysis */}
      <h2 className="text-sm font-bold uppercase tracking-wider text-gray-600 border-b border-gray-300 pb-1 mb-3">SLA Analysis</h2>
      {downtime && threshold && (
        <div className="mb-6">
          <table className="w-full text-xs border border-gray-300 rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-gray-100">
                <th className="text-left p-2 border-b border-gray-300">Metric</th>
                <th className="text-right p-2 border-b border-gray-300">Allowed</th>
                <th className="text-right p-2 border-b border-gray-300">Actual</th>
                <th className="text-right p-2 border-b border-gray-300">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200">
                <td className="p-2 font-medium">Downtime</td>
                <td className="p-2 text-right font-mono">{downtime.allowed_downtime_hours}h/month</td>
                <td className="p-2 text-right font-mono font-bold">{downtime.actual_downtime_hours.toFixed(1)}h</td>
                <td className={`p-2 text-right font-bold ${downtime.excess_hours > 0 ? "text-red-700" : "text-green-700"}`}>
                  {downtime.excess_hours > 0 ? `+${downtime.excess_hours.toFixed(1)}h EXCESS` : "OK"}
                </td>
              </tr>
              <tr>
                <td className="p-2 font-medium">Response Time</td>
                <td className="p-2 text-right font-mono">{downtime.response_time_allowed_hours.toFixed(1)}h</td>
                <td className="p-2 text-right font-mono font-bold">{downtime.response_time_actual_hours.toFixed(1)}h</td>
                <td className={`p-2 text-right font-bold ${downtime.response_breach ? "text-red-700" : "text-green-700"}`}>
                  {downtime.response_breach ? "BREACH" : "OK"}
                </td>
              </tr>
            </tbody>
          </table>
          <p className="text-xs text-gray-600 mt-2 p-2 bg-gray-50 rounded">{threshold.reason}</p>
        </div>
      )}

      {/* Financial Impact */}
      {penalty && (
        <>
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-600 border-b border-gray-300 pb-1 mb-3">Financial Impact</h2>
          <div className="mb-6">
            <div className="text-3xl font-bold text-red-700 mb-2">€{penalty.total_penalty_eur.toLocaleString("de-DE")}</div>
            <div className="text-xs text-gray-600 space-y-1">
              <div>Rate: €{penalty.rate_per_hour_eur}/hour × {penalty.chargeable_hours} chargeable hours (ceiling rounding)</div>
              {penalty.cap_applied && <div className="text-red-600 font-medium">Contract cap applied: €{penalty.cap_amount_eur.toLocaleString("de-DE")}</div>}
              <div className="mt-1 p-2 bg-gray-50 rounded font-mono text-[10px] whitespace-pre-wrap">{penalty.breakdown_detail}</div>
            </div>
          </div>
        </>
      )}

      {/* Evidence */}
      <h2 className="text-sm font-bold uppercase tracking-wider text-gray-600 border-b border-gray-300 pb-1 mb-3">Evidence Chain</h2>
      <div className="mb-6 space-y-2">
        {evidence.map((item) => (
          <div key={item.id} className="border border-gray-300 rounded p-2.5 text-xs">
            <div className="flex gap-2 mb-1">
              <span className="font-mono font-bold text-gray-500">[{item.id}]</span>
              <span className="font-semibold text-gray-800">{item.label}</span>
              <span className="ml-auto text-[10px] uppercase text-gray-400">{item.type}</span>
            </div>
            <p className="text-gray-700 ml-8">{item.value}</p>
            <p className="text-gray-400 mt-1 ml-8 font-mono text-[9px]">Source: {item.source}</p>
          </div>
        ))}
      </div>

      {/* Memo */}
      <h2 className="text-sm font-bold uppercase tracking-wider text-gray-600 border-b border-gray-300 pb-1 mb-3">Escalation Memo</h2>
      <div className="mb-6">
        {memo.sections.map((section, i) => (
          <div key={i} className="mb-4">
            <h3 className="text-xs font-bold text-gray-700 mb-1">{section.heading}</h3>
            <pre className="text-[11px] text-gray-800 whitespace-pre-wrap font-sans leading-relaxed">{section.content}</pre>
          </div>
        ))}
      </div>

      {/* Recommendation */}
      <div className="border-t-2 border-gray-800 pt-4 mt-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-700 mb-2">Recommendation</h2>
        <p className="text-sm font-medium text-gray-900">{memo.recommendation}</p>
        <div className="mt-4">
          <h3 className="text-xs font-bold text-gray-600 mb-1">Next Steps</h3>
          <ol className="list-decimal list-inside text-xs text-gray-800 space-y-1">
            {memo.next_steps.map((step, i) => <li key={i}>{step}</li>)}
          </ol>
        </div>
      </div>

      {/* Footer */}
      <div className="text-[8px] text-gray-400 text-center mt-12 pt-4 border-t border-gray-300">
        <p>Generated by SLA Sentinel · RAISE Summit Hackathon 2026</p>
        <p>Vultr Serverless Inference (NVIDIA Nemotron Cascade 2) · All financial calculations are deterministic (not LLM inference)</p>
        <p>This report constitutes an automated investigation finding. Human review recommended before action.</p>
      </div>
    </div>
  );
}
