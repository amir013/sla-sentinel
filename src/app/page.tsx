"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import InvestigationPanel from "@/components/InvestigationPanel";
import { InvestigationResult } from "@/lib/types";

const COMPANIES = [
  { id: "acme", name: "Acme Logistics SA", emoji: "🏢", tickets: [
    { id: "INC-4827", title: "Complete Cooling System Failure", vendor: "CoolTech Industries GmbH", severity: "S1", status: "resolved", created: "Jul 3, 08:12", incidentText: "Warehouse cooling system was completely down yesterday. Ticket INC-4827 opened at 08:12, vendor CoolTech arrived at 11:40, system restored at 15:18." },
    { id: "INC-5012", title: "All Access Control Doors Failed Locked", vendor: "SecureNet Facility Services SAS", severity: "S1", status: "resolved", created: "Jul 1, 06:18", incidentText: "All access control doors in Warehouse A failed locked this morning. Ticket INC-5012 opened at 06:18, vendor SecureNet arrived at 07:45, system restored at 09:10." },
    { id: "INC-7011", title: "Total MPLS WAN Outage — All Sites Offline", vendor: "DataStream Networks SAS", severity: "S1", status: "resolved", created: "Jul 2, 10:05", incidentText: "Total MPLS WAN outage at Lyon DC. Ticket INC-7011, vendor DataStream Networks, opened 10:05, restored 14:20. All warehouse sites offline." },
    { id: "INC-4819", title: "AHU-2 Intermittent Cycling — No Breach", vendor: "CoolTech Industries GmbH", severity: "S2", status: "resolved", created: "Jul 2, 14:05", isControl: true, incidentText: "Air handling unit AHU-2 had intermittent start-stop cycles in Warehouse B. Ticket INC-4819 opened at 14:05, vendor CoolTech arrived at 14:25, system restored at 15:30." },
  ]},
  { id: "hopital", name: "Hôpital Saint-Exupéry", emoji: "🏥", tickets: [
    { id: "INC-6015", title: "MRI Scanner Magnet Quench — Cardiac Scan", vendor: "MediTech Imaging Solutions SARL", severity: "S1", status: "resolved", created: "Jul 3, 09:20", incidentText: "MRI Scanner 2 suffered a magnet quench during a cardiac scan this morning. Ticket INC-6015 opened at 09:20, vendor MediTech arrived at 11:45, system restored at 16:30." },
    { id: "INC-8015", title: "Three Autoclaves Simultaneous Failure", vendor: "SteriClave Systems GmbH", severity: "S1", status: "resolved", created: "Jul 3, 11:30", incidentText: "Three sterilizers failed during peak surgical day. Ticket INC-8015, vendor SteriClave, opened 11:30, arrived 13:55, restored 18:20." },
    { id: "INC-8023", title: "ICU Central Monitoring Station Crash", vendor: "VitalSync Medical Systems SARL", severity: "S1", status: "resolved", created: "Jun 15, 03:15", incidentText: "ICU central monitoring crashed at 03:15. Ticket INC-8023, vendor VitalSync, opened 03:15, arrived 04:10, restored 05:45." },
  ]},
];

const JUDGE_DEMO_TICKET = COMPANIES[0].tickets[0];

interface TicketData { id: string; title: string; vendor: string; severity: string; status: string; created: string; incidentText: string; isControl?: boolean; }

export default function Home() {
  const [activeCompany, setActiveCompany] = useState("acme");
  const [activeTicket, setActiveTicket] = useState<TicketData | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<InvestigationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const traceRef = useRef<HTMLDivElement>(null);

  const company = COMPANIES.find(c => c.id === activeCompany)!;

  const handleInvestigate = useCallback(async (ticket: TicketData) => {
    if (isRunning) return;
    setActiveTicket(ticket); setIsRunning(true); setError(null); setResult(null);
    setTimeout(() => traceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    try {
      const res = await fetch("/api/investigate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ incident: ticket.incidentText }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Investigation failed");
      if (data.steps) {
        for (let i = 0; i < data.steps.length; i++) {
          setResult({ ...data, steps: data.steps.slice(0, i+1).map((s: Record<string,unknown>, j: number) => ({ ...s, status: j < i ? "complete" : "running" })), memo: i === data.steps.length-1 ? data.memo : undefined });
          await new Promise(r => setTimeout(r, 100));
        }
        setResult(data);
      } else setResult(data);
      setTimeout(() => traceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 200);
    } catch (err) { setError(err instanceof Error ? err.message : "Unexpected error"); }
    finally { setIsRunning(false); }
  }, [isRunning]);

  const runJudgeDemo = () => handleInvestigate(JUDGE_DEMO_TICKET);

  useEffect(() => {
    const all = [...COMPANIES[0].tickets, ...COMPANIES[1].tickets];
    const warm = async () => { for (const t of all) { try { await fetch("/api/investigate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ incident: t.incidentText }) }); } catch { break; } } };
    setTimeout(warm, 500);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-slate-800">
      {/* Top Demo Banner */}
      <header className="border-b border-stone-200 bg-white sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image src="/sla-sentinel-logo.png" alt="SLA Sentinel logo" width={32} height={32} className="rounded-lg shadow-sm" priority />
            <span className="font-bold text-base text-slate-900">SLA Sentinel</span>
            <span className="text-sm text-slate-500">Investigates vendor incidents against SLA contracts. <span className="text-violet-600 font-medium">Vultr LLM</span> extracts and drafts. Deterministic tools retrieve, calculate, and cite evidence.</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-slate-400">Vultr Serverless Inference · NVIDIA Nemotron Cascade 2</span>
            <button onClick={runJudgeDemo} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition-colors">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              Run Judge Demo
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl w-full px-6 py-6 space-y-4 flex-1">
        {/* Company tabs + ticket queue row */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Company</span>
          {COMPANIES.map(c => (
            <button key={c.id} onClick={() => { setActiveCompany(c.id); setActiveTicket(null); setResult(null); }}
              className={`text-sm font-medium transition-colors px-2 py-0.5 rounded ${c.id === activeCompany ? "text-slate-900 bg-stone-100" : "text-slate-400 hover:text-slate-600"}`}>
              {c.emoji} {c.name}
            </button>
          ))}
        </div>

        {/* Ticket queue */}
        <div className="rounded-lg border border-stone-200 bg-white overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-2.5 bg-stone-50 border-b border-stone-100 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span className="w-24 flex-shrink-0">Ticket</span>
            <span className="flex-1">Title</span>
            <span className="w-28 flex-shrink-0 hidden md:block">Vendor</span>
            <span className="w-10 flex-shrink-0 text-center">Sev</span>
            <span className="w-24 flex-shrink-0 text-right hidden sm:block">Created</span>
            <span className="w-24 flex-shrink-0"></span>
          </div>
          <div className="divide-y divide-stone-100">
            {company.tickets.map(ticket => {
              const isActive = activeTicket?.id === ticket.id;
              return (
                <div key={ticket.id} className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors ${isActive ? "bg-violet-50/60" : "hover:bg-stone-50"}`}>
                  <span className="w-24 flex-shrink-0 font-mono font-semibold text-slate-700">{ticket.id}</span>
                  <span className="flex-1 text-slate-800 truncate">
                    {ticket.title}
                    {ticket.isControl && <span className="ml-2 text-xs text-emerald-600 font-normal">· control case</span>}
                  </span>
                  <span className="w-28 flex-shrink-0 text-slate-500 truncate hidden md:block text-xs">{ticket.vendor.split(" ")[0]}</span>
                  <span className={`w-10 flex-shrink-0 text-center text-xs font-bold uppercase ${ticket.severity === "S1" ? "text-red-600" : "text-amber-600"}`}>{ticket.severity}</span>
                  <span className="w-24 flex-shrink-0 text-right text-xs text-slate-400 font-mono hidden sm:block">{ticket.created}</span>
                  <span className="w-24 flex-shrink-0">
                    <button onClick={() => handleInvestigate(ticket)} disabled={isActive && isRunning}
                      className={`w-full inline-flex items-center justify-center rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${isActive ? "bg-violet-100 text-violet-700" : "text-slate-500 hover:bg-stone-100 hover:text-slate-700 border border-stone-200 hover:border-stone-300"} disabled:opacity-50`}>
                      {isActive && isRunning ? "Running..." : isActive ? "Viewing" : "Check SLA"}
                    </button>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-[12px] text-red-600">{error}</div>}

        {/* Three-column investigation panel */}
        <div ref={traceRef}>
          <InvestigationPanel result={result} vendor={activeTicket?.vendor || ""} ticketId={activeTicket?.id || ""} isRunning={isRunning} />
        </div>
      </main>

      <footer className="border-t border-stone-200 bg-white mt-auto">
        <div className="mx-auto max-w-7xl px-6 h-8 flex items-center justify-between text-[10px] text-slate-400">
          <span>SLA Sentinel · RAISE Summit Hackathon 2026</span>
          <span>Vultr Serverless Inference · NVIDIA Nemotron Cascade 2</span>
        </div>
      </footer>
    </div>
  );
}
