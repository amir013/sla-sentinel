"use client";

interface Ticket {
  id: string; title: string; vendor: string; facility: string;
  severity: string; status: string; created: string; incidentText: string;
}

interface Props {
  tickets: Ticket[];
  activeTicketId: string | null;
  isRunning: boolean;
  onInvestigate: (ticket: Ticket) => void;
}

export default function TicketQueue({ tickets, activeTicketId, isRunning, onInvestigate }: Props) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="divide-y divide-slate-100">
        {tickets.map((ticket) => {
          const isActive = activeTicketId === ticket.id;
          return (
            <div key={ticket.id}
              className={`group flex items-center gap-6 px-6 py-4 transition-all duration-200 ${isActive ? "bg-gradient-to-r from-teal-50/80 to-white border-l-[3px] border-l-teal-500" : "border-l-[3px] border-l-transparent hover:bg-slate-50/60"}`}>

              {/* Severity indicator */}
              <div className="flex-shrink-0">
                <span className={`inline-flex items-center justify-center w-8 h-8 rounded-xl text-[11px] font-bold uppercase tracking-wider ${ticket.severity === "S1" ? "bg-red-50 text-red-600 border border-red-200" : "bg-amber-50 text-amber-600 border border-amber-200"}`}>
                  {ticket.severity}
                </span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-0.5">
                  <span className="font-mono text-[12px] font-semibold text-slate-500 tabular-nums">{ticket.id}</span>
                  <span className="text-[14px] font-medium text-slate-800 truncate">{ticket.title}</span>
                  {ticket.id === "INC-4819" && (
                    <span className="inline-flex items-center rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold uppercase">Control case — no breach</span>
                  )}
                </div>
                <div className="flex items-center gap-4 text-[12px] text-slate-400">
                  <span className="flex items-center gap-1"><svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>{ticket.vendor}</span>
                  <span className="text-slate-300">·</span>
                  <span className="flex items-center gap-1"><svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>{ticket.facility}</span>
                  <span className="text-slate-300">·</span>
                  <span>{ticket.created}</span>
                </div>
              </div>

              {/* Action */}
              <div className="flex-shrink-0">
                <button onClick={() => onInvestigate(ticket)} disabled={isRunning && isActive}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition-all duration-200 ${isActive ? "bg-slate-900 text-white shadow-md shadow-slate-900/10" : "text-slate-600 bg-white border border-slate-200 group-hover:border-slate-300 hover:bg-slate-50 hover:border-slate-400"} disabled:opacity-50`}>
                  {isActive && isRunning ? <><span className="h-2 w-2 animate-pulse rounded-full bg-white/60"/>Investigating</> :
                   isActive ? "View Results" :
                   "Check SLA"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
