"use client";

interface Props {
  emoji: string;
  vendor: string;
  service: string;
  incidentTitle: string;
  incidentSummary: string;
  breachStatus: "BREACH" | "MINOR" | "OK";
  penalty: string;
  isActive: boolean;
  isRunning: boolean;
  onInvestigate: () => void;
}

export default function ContractCard({
  emoji,
  vendor,
  service,
  incidentTitle,
  incidentSummary,
  breachStatus,
  penalty,
  isActive,
  isRunning,
  onInvestigate,
}: Props) {
  return (
    <div
      className={`rounded-xl border p-4 transition-all ${
        isActive
          ? "border-amber-300 bg-amber-50/30 shadow-sm ring-1 ring-amber-500/10"
          : "border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-sm"
      }`}
    >
      {/* Vendor header */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">{emoji}</span>
        <div>
          <div className="text-sm font-semibold text-zinc-800">{vendor}</div>
          <div className="text-[11px] text-zinc-500">{service}</div>
        </div>
        {breachStatus !== "OK" && (
          <span
            className={`ml-auto inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
              breachStatus === "BREACH"
                ? "bg-red-100 text-red-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {breachStatus}
          </span>
        )}
      </div>

      {/* Incident preview */}
      <div className="rounded-lg bg-zinc-50 border border-zinc-100 p-2.5 mb-3">
        <div className="text-xs font-medium text-zinc-700">{incidentTitle}</div>
        <div className="text-[11px] text-zinc-500 mt-0.5">{incidentSummary}</div>
      </div>

      {/* Bottom row: penalty + action */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] text-zinc-400 uppercase tracking-wider">
            Service Credit
          </div>
          <div
            className={`text-base font-bold ${
              breachStatus === "OK" ? "text-zinc-400" : "text-amber-600"
            }`}
          >
            {penalty}
          </div>
        </div>
        <button
          onClick={onInvestigate}
          disabled={isRunning}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
            isActive
              ? "bg-amber-100 text-amber-700"
              : "bg-zinc-100 text-zinc-600 hover:bg-amber-100 hover:text-amber-700"
          } disabled:opacity-40`}
        >
          {isActive && isRunning ? (
            <>
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-amber-500" />
              Running...
            </>
          ) : isActive ? (
            "View Results"
          ) : (
            "Investigate"
          )}
        </button>
      </div>
    </div>
  );
}
