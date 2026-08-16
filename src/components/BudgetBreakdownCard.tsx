import React from "react";
import { DollarSign, PieChart, TrendingUp, AlertTriangle, CheckCircle2, Sparkles, Wand2, ArrowDownRight } from "lucide-react";
import { ShoppingItem, CategoryType } from "../types";

interface BudgetBreakdownCardProps {
  items: ShoppingItem[];
  targetBudget: number;
  headcount: number;
  onBudgetChange: (newBudget: number) => void;
  onAskAgentToTrim: () => void;
  onAutoFitBudget?: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  "Meat & Seafood": "bg-rose-500 text-rose-300",
  "Alcohol & Mixers": "bg-purple-500 text-purple-300",
  "Produce": "bg-emerald-500 text-emerald-300",
  "Beverages (Non-Alc)": "bg-sky-500 text-sky-300",
  "Snacks & Appetizers": "bg-amber-500 text-amber-300",
  "Bakery & Breads": "bg-orange-500 text-orange-300",
  "Pantry & Sauces": "bg-yellow-500 text-yellow-300",
  "Dairy & Deli": "bg-indigo-500 text-indigo-300",
  "Paper Goods & Tableware": "bg-teal-500 text-teal-300",
  "Decor & Atmosphere": "bg-pink-500 text-pink-300",
  "Ice & Essentials": "bg-cyan-500 text-cyan-300",
  "Other": "bg-slate-500 text-slate-300",
};

export const BudgetBreakdownCard: React.FC<BudgetBreakdownCardProps> = ({
  items,
  targetBudget,
  headcount,
  onBudgetChange,
  onAskAgentToTrim,
  onAutoFitBudget,
}) => {
  const [isEditingTarget, setIsEditingTarget] = React.useState(false);
  const [customBudgetInput, setCustomBudgetInput] = React.useState(targetBudget.toString());

  const totalCost = React.useMemo(() => {
    return +items.reduce((sum, item) => sum + item.estimatedCost, 0).toFixed(2);
  }, [items]);

  const costPerGuest = headcount > 0 ? +(totalCost / headcount).toFixed(2) : 0;
  const budgetDiff = +(targetBudget - totalCost).toFixed(2);
  const isOverBudget = budgetDiff < 0;
  const budgetUsagePercent = targetBudget > 0 ? Math.min(100, Math.round((totalCost / targetBudget) * 100)) : 0;
  const estimatedCymbalSavings = +(totalCost * 0.12).toFixed(2);

  // Breakdown by category
  const categoryBreakdown = React.useMemo(() => {
    const map = new Map<string, number>();
    items.forEach((item) => {
      const current = map.get(item.category) || 0;
      map.set(item.category, current + item.estimatedCost);
    });

    const list = Array.from(map.entries()).map(([category, amount]) => ({
      category,
      amount: +amount.toFixed(2),
      percent: totalCost > 0 ? Math.round((amount / totalCost) * 100) : 0,
      color: CATEGORY_COLORS[category] || "bg-slate-500 text-slate-300",
    }));

    return list.sort((a, b) => b.amount - a.amount);
  }, [items, totalCost]);

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(customBudgetInput);
    if (!isNaN(val) && val > 0) {
      onBudgetChange(val);
      setIsEditingTarget(false);
    }
  };

  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 sm:p-5 text-white shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
            <PieChart className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">Budget Alignment & Intelligence</h3>
            <span className="text-[10px] text-emerald-400 font-medium">CymbalMart Smart Pricing</span>
          </div>
        </div>

        {/* Target Budget Edit */}
        {isEditingTarget ? (
          <form onSubmit={handleSaveBudget} className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">$</span>
            <input
              type="number"
              value={customBudgetInput}
              onChange={(e) => setCustomBudgetInput(e.target.value)}
              className="w-20 bg-slate-900 border border-slate-600 rounded-lg px-2 py-0.5 text-xs text-white"
              autoFocus
            />
            <button
              type="submit"
              className="px-2 py-0.5 bg-amber-500 text-slate-950 font-bold text-xs rounded-lg"
            >
              Set
            </button>
          </form>
        ) : (
          <button
            onClick={() => {
              setCustomBudgetInput(targetBudget.toString());
              setIsEditingTarget(true);
            }}
            className="text-xs text-slate-400 hover:text-amber-300 underline"
          >
            Target: ${targetBudget} (edit)
          </button>
        )}
      </div>

      {/* Main Budget Health Metrics */}
      <div className="grid grid-cols-2 gap-3 my-4">
        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-700/60">
          <div className="text-xs text-slate-400">Estimated Total</div>
          <div className="text-xl sm:text-2xl font-bold text-amber-300">
            ${totalCost.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            ~<strong className="text-slate-200">${costPerGuest}</strong> / guest
          </div>
        </div>

        <div className={`p-3 rounded-xl border ${
          isOverBudget
            ? "bg-rose-950/30 border-rose-500/40 text-rose-300"
            : "bg-emerald-950/30 border-emerald-500/40 text-emerald-300"
        }`}>
          <div className="text-xs flex items-center gap-1">
            {isOverBudget ? (
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>{isOverBudget ? "Over Target" : "Aligned to Budget"}</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold">
            {isOverBudget ? `+$${Math.abs(budgetDiff).toFixed(2)}` : `-$${budgetDiff.toFixed(2)}`}
          </div>
          <div className="text-[11px] opacity-90 mt-0.5">
            {isOverBudget ? "Needs alignment" : "Surplus buffer available"}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5 mb-4">
        <div className="flex justify-between text-xs text-slate-400">
          <span>Budget Utilization</span>
          <span className={isOverBudget ? "text-rose-400 font-bold" : "text-emerald-400 font-bold"}>
            {budgetUsagePercent}% of ${targetBudget}
          </span>
        </div>
        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-700">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isOverBudget ? "bg-rose-500" : budgetUsagePercent > 85 ? "bg-amber-400" : "bg-emerald-500"
            }`}
            style={{ width: `${Math.min(100, budgetUsagePercent)}%` }}
          />
        </div>
      </div>

      {/* CymbalMart Brand Savings Highlight */}
      <div className="mb-4 bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-2.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-300">Cymbal Brand Savings:</span>
        </div>
        <span className="text-emerald-300 font-bold">-${estimatedCymbalSavings.toFixed(2)}</span>
      </div>

      {/* Top Spending Categories List */}
      <div className="space-y-2 pt-2 border-t border-slate-700">
        <div className="text-xs font-semibold text-slate-300">Category Allocation:</div>
        <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
          {categoryBreakdown.map((c) => (
            <div key={c.category} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${c.color.split(" ")[0]}`} />
                <span className="text-slate-300">{c.category}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">{c.percent}%</span>
                <span className="font-semibold text-slate-100 min-w-[3rem] text-right">
                  ${c.amount.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Budget Alignment Action Buttons */}
      {isOverBudget ? (
        <div className="space-y-2 mt-4">
          {onAutoFitBudget && (
            <button
              onClick={onAutoFitBudget}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition active:scale-95"
            >
              <Wand2 className="w-4 h-4" />
              <span>1-Click Auto-Align to ${targetBudget} (Swap Cymbal Value)</span>
            </button>
          )}

          <button
            onClick={onAskAgentToTrim}
            className="w-full flex items-center justify-center gap-2 py-2 bg-slate-900 hover:bg-slate-750 border border-slate-700 text-amber-300 text-xs font-semibold rounded-xl transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Chat with CymbalMart Assistant to Trim ${Math.abs(budgetDiff).toFixed(2)}</span>
          </button>
        </div>
      ) : (
        <button
          onClick={onAskAgentToTrim}
          className="w-full mt-4 flex items-center justify-center gap-1.5 py-2 bg-slate-900 hover:bg-slate-750 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Ask CymbalMart Assistant for Cost-Saving Swaps</span>
        </button>
      )}
    </div>
  );
};
