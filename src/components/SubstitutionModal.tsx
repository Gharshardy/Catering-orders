import React from "react";
import { X, Sparkles, ArrowRight, DollarSign, Check, Loader2 } from "lucide-react";
import { ShoppingItem } from "../types";

interface SubstitutionModalProps {
  item: ShoppingItem | null;
  onClose: () => void;
  onApplySubstitution: (oldItemId: string, newSubstitute: { name: string; estimatedCost: number; notes?: string }) => void;
}

interface SubstituteOption {
  name: string;
  estimatedSavingsOrDifference: string;
  estimatedCost: number;
  rationale: string;
  dietaryBenefits?: string;
}

export const SubstitutionModal: React.FC<SubstitutionModalProps> = ({
  item,
  onClose,
  onApplySubstitution,
}) => {
  const [loading, setLoading] = React.useState(false);
  const [substitutions, setSubstitutions] = React.useState<SubstituteOption[]>([]);
  const [goal, setGoal] = React.useState<string>("Lower cost while keeping delicious crowd-pleasing flavor");
  const [dietaryTarget, setDietaryTarget] = React.useState<string>("None");
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!item) return;
    fetchSubstitutions();
  }, [item, goal, dietaryTarget]);

  const fetchSubstitutions = async () => {
    if (!item) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/party/substitutions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemName: item.name,
          currentCost: item.estimatedCost,
          goal,
          dietaryTarget,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to fetch smart substitutions from agent");
      }

      const data = await res.json();
      setSubstitutions(data);
    } catch (err: any) {
      console.error(err);
      // Fallback offline suggestions
      setSubstitutions([
        {
          name: `Store Brand / Wholesale ${item.name}`,
          estimatedSavingsOrDifference: "Save ~25-35%",
          estimatedCost: +(item.estimatedCost * 0.7).toFixed(2),
          rationale: "Buying Kirkland Signature or Great Value brand delivers identical quality for party volume.",
        },
        {
          name: `Seasonal / Bulk Alternative for ${item.name}`,
          estimatedSavingsOrDifference: "Save ~20%",
          estimatedCost: +(item.estimatedCost * 0.8).toFixed(2),
          rationale: "Swapping out-of-season cuts for versatile bulk staples reduces grocery bill without sacrificing taste.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl p-5 shadow-2xl text-white">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-100">Smart Substitutions & Dupe Finder</h3>
              <p className="text-xs text-slate-400">
                Finding alternatives for <strong className="text-amber-300">{item.name}</strong> (${item.estimatedCost.toFixed(2)})
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Goal Selector */}
        <div className="grid grid-cols-2 gap-2 my-3">
          <div>
            <label className="block text-[11px] text-slate-400 font-medium mb-1">Optimization Goal:</label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none"
            >
              <option value="Lower cost while keeping delicious flavor">💰 Budget / Save Money</option>
              <option value="Healthier / Lighter ingredients">🥗 Healthier / Lighter</option>
              <option value="Gourmet / High-end upgrade">✨ Gourmet Upgrade</option>
              <option value="Faster prep / Zero hassle">⚡ Pre-Made / Faster Prep</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 font-medium mb-1">Dietary Target:</label>
            <select
              value={dietaryTarget}
              onChange={(e) => setDietaryTarget(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none"
            >
              <option value="None">None</option>
              <option value="Vegan / Dairy-Free">🌱 Vegan / Dairy-Free</option>
              <option value="Gluten-Free">🌾 Gluten-Free</option>
              <option value="Nut-Free">🥜 Nut-Free</option>
              <option value="Kosher / Halal">⭐ Kosher / Halal</option>
            </select>
          </div>
        </div>

        {/* Results List */}
        <div className="space-y-2.5 my-4 max-h-72 overflow-y-auto pr-1">
          {loading ? (
            <div className="text-center py-8">
              <Loader2 className="w-6 h-6 text-amber-400 animate-spin mx-auto mb-2" />
              <p className="text-xs text-slate-400">Consulting culinary agent for intelligent substitutes...</p>
            </div>
          ) : (
            substitutions.map((sub, idx) => (
              <div
                key={idx}
                className="bg-slate-800/80 border border-slate-700 hover:border-amber-400/60 p-3 rounded-xl transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-100">{sub.name}</span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">
                      {sub.estimatedSavingsOrDifference}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{sub.rationale}</p>
                  {sub.dietaryBenefits && (
                    <span className="text-[10px] text-emerald-400 font-medium block mt-0.5">
                      ✓ {sub.dietaryBenefits}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">
                  <span className="text-sm font-bold text-amber-300">
                    ${sub.estimatedCost.toFixed(2)}
                  </span>
                  <button
                    onClick={() => {
                      onApplySubstitution(item.id, {
                        name: sub.name,
                        estimatedCost: sub.estimatedCost,
                        notes: `Swapped from ${item.name}: ${sub.rationale}`,
                      });
                      onClose();
                    }}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition flex items-center gap-1 shadow"
                  >
                    <span>Swap Item</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
