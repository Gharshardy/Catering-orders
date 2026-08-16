import React from "react";
import { Wine, Sparkles, Check, Plus, RefreshCw, GlassWater } from "lucide-react";
import { SignatureDrink, ShoppingItem } from "../types";

interface SignatureDrinkCardProps {
  signatureDrink?: SignatureDrink;
  onAddIngredientsToShoppingList: (ingredients: string[]) => void;
  onGenerateNewDrinkIdea: () => void;
}

export const SignatureDrinkCard: React.FC<SignatureDrinkCardProps> = ({
  signatureDrink,
  onAddIngredientsToShoppingList,
  onGenerateNewDrinkIdea,
}) => {
  const [servingsMultiplier, setServingsMultiplier] = React.useState(1);

  if (!signatureDrink) {
    return (
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-5 text-white shadow-xl text-center">
        <Wine className="w-8 h-8 text-amber-400 mx-auto mb-2 opacity-80" />
        <h3 className="text-sm font-bold text-slate-200">No Signature Cocktail Configured</h3>
        <p className="text-xs text-slate-400 mt-1 mb-3">
          Elevate your event with a customized batch cocktail and mocktail recipe.
        </p>
        <button
          onClick={onGenerateNewDrinkIdea}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Generate Signature Drink</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 sm:p-5 text-white shadow-xl">
      {/* Header */}
      <div className="flex items-start justify-between pb-3 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300">
            <Wine className="w-4 h-4" />
          </span>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
              {signatureDrink.isAlcoholic ? "Signature Batch Cocktail" : "Signature Party Mocktail"}
            </span>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">{signatureDrink.name}</h3>
          </div>
        </div>

        <button
          onClick={onGenerateNewDrinkIdea}
          className="text-xs text-slate-400 hover:text-amber-300 flex items-center gap-1 p-1 rounded-lg hover:bg-slate-700"
          title="Regenerate new drink idea"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Swap</span>
        </button>
      </div>

      <p className="text-xs text-slate-300 my-3 leading-relaxed">
        {signatureDrink.description}
      </p>

      {/* Batch Servings Info */}
      <div className="flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-700/60 mb-3 text-xs">
        <span className="text-slate-400">Batch Yield:</span>
        <span className="font-bold text-amber-300">
          ~{signatureDrink.batchServings * servingsMultiplier} glasses / servings
        </span>
      </div>

      {/* Recipe Ingredients */}
      <div className="space-y-1.5 mb-3">
        <div className="text-xs font-semibold text-slate-300">Batch Ingredients:</div>
        <ul className="space-y-1 text-xs text-slate-300 bg-slate-900/40 p-2.5 rounded-xl border border-slate-800">
          {signatureDrink.recipeIngredients.map((ing, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <span className="text-purple-400 mt-0.5">•</span>
              <span>{ing}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Instructions */}
      <div className="space-y-1 mb-3">
        <div className="text-xs font-semibold text-slate-300">Batch Preparation:</div>
        <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/40 p-2.5 rounded-xl border border-slate-800">
          {signatureDrink.instructions}
        </p>
      </div>

      {/* Mocktail Alternative */}
      {signatureDrink.mocktailAlternative && (
        <div className="p-2.5 rounded-xl bg-sky-950/30 border border-sky-500/30 text-xs text-sky-200 mb-3">
          <div className="font-semibold flex items-center gap-1.5 text-sky-300 mb-0.5">
            <GlassWater className="w-3.5 h-3.5" /> Non-Alcoholic / Mocktail Twist:
          </div>
          <p className="text-slate-300">{signatureDrink.mocktailAlternative}</p>
        </div>
      )}

      {/* Quick Action Button */}
      <button
        onClick={() => onAddIngredientsToShoppingList(signatureDrink.recipeIngredients)}
        className="w-full flex items-center justify-center gap-1.5 py-2 bg-slate-700 hover:bg-slate-650 text-slate-200 hover:text-white text-xs font-semibold rounded-xl border border-slate-600 transition"
      >
        <Plus className="w-3.5 h-3.5 text-purple-400" />
        <span>Ensure Recipe Ingredients in Shopping List</span>
      </button>
    </div>
  );
};
