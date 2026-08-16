import React from "react";
import { AlertCircle, Check, Plus, ShieldCheck } from "lucide-react";
import { ForgottenItem, ShoppingItem } from "../types";

interface ForgottenItemsCardProps {
  items: ForgottenItem[];
  onToggleItem: (index: number) => void;
  onAddMissingToShoppingList: (item: ForgottenItem) => void;
}

export const ForgottenItemsCard: React.FC<ForgottenItemsCardProps> = ({
  items,
  onToggleItem,
  onAddMissingToShoppingList,
}) => {
  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 sm:p-5 text-white shadow-xl">
      <div className="flex items-center justify-between pb-3 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
            <AlertCircle className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">
              Host Lifesavers (Don't Forget!)
            </h3>
            <p className="text-[11px] text-slate-400">
              Often overlooked essentials that ruin parties if missing.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {items.map((item, idx) => (
          <div
            key={idx}
            className={`flex items-start justify-between gap-2 p-2.5 rounded-xl border text-xs transition ${
              item.checked
                ? "bg-slate-900/40 border-slate-800 text-slate-500 line-through"
                : "bg-slate-900/80 border-slate-700/80 text-slate-200"
            }`}
          >
            <button
              type="button"
              onClick={() => onToggleItem(idx)}
              className="flex items-start gap-2 text-left flex-1 min-w-0"
            >
              <span
                className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                  item.checked
                    ? "bg-emerald-500 text-slate-950 border-emerald-400"
                    : "border-slate-600 bg-slate-800"
                }`}
              >
                {item.checked && <Check className="w-3 h-3 stroke-[3]" />}
              </span>
              <div>
                <span className={`font-semibold ${item.checked ? "text-slate-500" : "text-slate-100"}`}>
                  {item.item}
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">{item.whyNeeded}</p>
              </div>
            </button>

            {!item.checked && (
              <button
                type="button"
                onClick={() => onAddMissingToShoppingList(item)}
                className="shrink-0 p-1 text-amber-300 hover:text-amber-200 hover:bg-slate-800 rounded-lg flex items-center gap-1 text-[11px] font-medium"
                title="Add directly to main grocery checklist"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Add to Cart</span>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
