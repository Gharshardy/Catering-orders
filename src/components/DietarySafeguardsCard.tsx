import React from "react";
import { ShieldCheck, AlertCircle, Leaf } from "lucide-react";
import { DietarySafeguard } from "../types";

interface DietarySafeguardsCardProps {
  safeguards?: DietarySafeguard[];
}

export const DietarySafeguardsCard: React.FC<DietarySafeguardsCardProps> = ({ safeguards }) => {
  if (!safeguards || safeguards.length === 0) return null;

  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 sm:p-5 text-white shadow-xl">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-700">
        <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
          <ShieldCheck className="w-4 h-4" />
        </span>
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-100">
            Dietary Safeguards & Allergen Care
          </h3>
          <p className="text-[11px] text-slate-400">
            Host advice to prevent cross-contact and ensure every guest feels included.
          </p>
        </div>
      </div>

      <div className="mt-3 space-y-2.5">
        {safeguards.map((sg, idx) => (
          <div
            key={idx}
            className="bg-slate-900/80 border border-slate-700/60 rounded-xl p-3 text-xs space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-300 flex items-center gap-1">
                <Leaf className="w-3.5 h-3.5" /> {sg.diet}
              </span>
            </div>

            <p className="text-slate-300 leading-relaxed text-[11px]">
              {sg.advice}
            </p>

            {sg.dedicatedItems && sg.dedicatedItems.length > 0 && (
              <div className="pt-1 text-[11px] text-slate-400">
                <span className="text-slate-500">Dedicated Items: </span>
                <span className="text-slate-300 font-medium">{sg.dedicatedItems.join(", ")}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
