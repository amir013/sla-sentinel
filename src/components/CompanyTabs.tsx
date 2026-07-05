"use client";

interface Company {
  id: string;
  name: string;
  emoji: string;
  contractCount: number;
  breachCount: number;
}

interface Props {
  companies: Company[];
  activeId: string;
  onChange: (id: string) => void;
}

export default function CompanyTabs({ companies, activeId, onChange }: Props) {
  return (
    <div className="flex gap-0.5 border-b border-slate-200">
      {companies.map((c) => {
        const isActive = c.id === activeId;
        return (
          <button
            key={c.id}
            onClick={() => onChange(c.id)}
            className={`flex items-center gap-2.5 px-5 py-3.5 text-sm font-medium transition-all duration-150 border-b-2 -mb-[1px] rounded-t-lg ${
              isActive
                ? "border-amber-500 text-slate-900 bg-amber-50/30"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50 hover:border-slate-300"
            }`}
          >
            <span className="text-base">{c.emoji}</span>
            <span>{c.name}</span>
            <span className="text-xs text-slate-400 font-normal ml-0.5">
              {c.contractCount} contracts
            </span>
            {c.breachCount > 0 && (
              <span className="inline-flex items-center justify-center h-5 min-w-[20px] rounded-full bg-red-50 text-[11px] font-bold text-red-600 border border-red-200 px-1.5">
                {c.breachCount} breach{c.breachCount !== 1 ? "es" : ""}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
