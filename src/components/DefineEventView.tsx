import React from "react";
import {
  Sparkles,
  Users,
  Clock,
  DollarSign,
  Utensils,
  Wine,
  ShieldAlert,
  ArrowRight,
  Loader2,
  Check,
  Zap,
  BookmarkPlus
} from "lucide-react";
import { PartyFormInput, PartyPlan } from "../types";
import { PRESET_IDEAS } from "../data/presets";

interface DefineEventViewProps {
  currentPlan: PartyPlan;
  onSubmitPlan: (input: PartyFormInput) => Promise<void>;
  onLoadPreset: (presetInput: PartyFormInput) => void;
  isGenerating: boolean;
  onProceedToReview: () => void;
}

const DIETARY_OPTIONS = [
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "Nut-Free (Strict)",
  "Dairy-Free",
  "Halal",
  "Kosher",
  "Pescatarian",
  "Keto / Low-Carb",
];

const FOOD_STYLES = [
  "Self-Serve Taco / Burrito Bar",
  "Backyard BBQ & Grilled Mains",
  "Cocktail Tapas & Grazing Finger Foods",
  "Pizza, Wings & Casual Bites",
  "Plated Dinner / Gourmet Entrees",
  "Dessert & Charcuterie Spread",
  "Family-Style Pasta & Salads",
];

const BEVERAGE_STYLES = [
  "Batch Cocktails, Craft Beers & Seltzers",
  "Full Liquor Bar & Mixed Drinks",
  "Wine & Curated Craft Beer Flight",
  "Mocktails, Artisan Sodas & Punch (Non-Alc)",
  "BYOB with Mixers, Ice & Fruit Provided",
];

export const DefineEventView: React.FC<DefineEventViewProps> = ({
  currentPlan,
  onSubmitPlan,
  onLoadPreset,
  isGenerating,
  onProceedToReview,
}) => {
  const [title, setTitle] = React.useState(currentPlan.summary.title || "Birthday Celebration Party");
  const [partyType, setPartyType] = React.useState(currentPlan.summary.partyType || "Social Gathering");
  const [adultCount, setAdultCount] = React.useState(currentPlan.summary.adultCount || 16);
  const [kidCount, setKidCount] = React.useState(currentPlan.summary.kidCount || 4);
  const [durationHours, setDurationHours] = React.useState(currentPlan.summary.durationHours || 3.5);
  const [budget, setBudget] = React.useState(currentPlan.summary.targetBudget || 220);
  const [theme, setTheme] = React.useState(currentPlan.summary.theme || "Vibrant, festive atmosphere with ambient lighting");
  const [foodStyle, setFoodStyle] = React.useState(currentPlan.summary.foodStyle || FOOD_STYLES[0]);
  const [beverageStyle, setBeverageStyle] = React.useState(currentPlan.summary.beverageStyle || BEVERAGE_STYLES[0]);
  const [selectedDiets, setSelectedDiets] = React.useState<string[]>(
    currentPlan.summary.dietaryRestrictions || ["Gluten-Free option"]
  );
  const [customNotes, setCustomNotes] = React.useState("");

  const totalHeadcount = adultCount + kidCount;
  const costPerGuest = totalHeadcount > 0 ? (budget / totalHeadcount).toFixed(2) : "0.00";

  const toggleDiet = (diet: string) => {
    if (selectedDiets.includes(diet)) {
      setSelectedDiets(selectedDiets.filter((d) => d !== diet));
    } else {
      setSelectedDiets([...selectedDiets, diet]);
    }
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitPlan({
      partyTitle: title,
      partyType,
      headcount: totalHeadcount,
      adultCount,
      kidCount,
      durationHours,
      budget,
      theme,
      foodStyle,
      beverageStyle,
      dietaryRestrictions: selectedDiets,
      customNotes,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-500/15 via-slate-900 to-emerald-500/10 border border-amber-500/30 rounded-3xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-amber-500/20 text-amber-300">
                <Sparkles className="w-5 h-5" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                CUJ Task 1: Define Event
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-100">
              What kind of party are we hosting?
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Define your occasion, guest demographics, budget, and special dietary requests. Our CymbalMart Shopping Agent will curate an exact ingredient checklist with calculated portions.
            </p>
          </div>

          <button
            onClick={onProceedToReview}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs sm:text-sm rounded-2xl border border-slate-700 hover:border-amber-500/40 transition shrink-0"
          >
            <span>Skip to Current Plan</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid: 2 Columns (Left: Event Definition Form, Right: Quick Presets & Logistics preview) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Column (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <span>Event Details & Constraints</span>
            </h3>
            <span className="text-xs font-semibold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
              ~${costPerGuest}/guest target
            </span>
          </div>

          <form onSubmit={handleGenerate} className="space-y-4">
            {/* Title & Type */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Event Title / Occasion
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Cinco Fiesta & Taco Night"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Party Category
                </label>
                <input
                  type="text"
                  value={partyType}
                  onChange={(e) => setPartyType(e.target.value)}
                  placeholder="e.g., Casual Celebration"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            {/* Demographics & Budget Steppers */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-slate-850 p-3.5 rounded-2xl border border-slate-800">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-amber-400" /> Adults
                </label>
                <input
                  type="number"
                  min="1"
                  max="150"
                  value={adultCount}
                  onChange={(e) => setAdultCount(parseInt(e.target.value) || 1)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-sm text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-rose-400" /> Kids / Teens
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={kidCount}
                  onChange={(e) => setKidCount(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-sm text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-sky-400" /> Duration (hrs)
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  step="0.5"
                  value={durationHours}
                  onChange={(e) => setDurationHours(parseFloat(e.target.value) || 2)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-sm text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Target Budget
                </label>
                <input
                  type="number"
                  min="20"
                  step="10"
                  value={budget}
                  onChange={(e) => setBudget(parseFloat(e.target.value) || 100)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-sm text-amber-300 font-bold"
                />
              </div>
            </div>

            {/* Food Style & Beverage Style */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                  <Utensils className="w-3.5 h-3.5 text-amber-400" /> Food Service Style
                </label>
                <select
                  value={foodStyle}
                  onChange={(e) => setFoodStyle(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none"
                >
                  {FOOD_STYLES.map((fs) => (
                    <option key={fs} value={fs}>
                      {fs}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                  <Wine className="w-3.5 h-3.5 text-purple-400" /> Beverage Preference
                </label>
                <select
                  value={beverageStyle}
                  onChange={(e) => setBeverageStyle(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none"
                >
                  {BEVERAGE_STYLES.map((bs) => (
                    <option key={bs} value={bs}>
                      {bs}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dietary Accommodations */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" /> Dietary Accommodations & Allergies
              </label>
              <div className="flex flex-wrap gap-1.5">
                {DIETARY_OPTIONS.map((diet) => {
                  const isSelected = selectedDiets.includes(diet);
                  return (
                    <button
                      key={diet}
                      type="button"
                      onClick={() => toggleDiet(diet)}
                      className={`px-3 py-1 text-xs rounded-full font-medium transition flex items-center gap-1 ${
                        isSelected
                          ? "bg-emerald-500 text-slate-950 font-semibold shadow-sm"
                          : "bg-slate-800 text-slate-400 border border-slate-700 hover:text-white"
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      <span>{diet}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Theme & Custom Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Theme / Atmosphere / Vibe
                </label>
                <input
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="e.g., Festive Mexican Fiesta with Latin music"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Special Requests & Must-Haves
                </label>
                <input
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g., Fresh limes, plenty of ice, non-dairy dessert"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Submit CTA */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <div className="text-xs text-slate-400">
                Planning for <strong className="text-white">{totalHeadcount} guests</strong> • Budget <strong className="text-amber-300">${budget}</strong>
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="px-6 py-3 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-black text-xs sm:text-sm rounded-2xl shadow-xl shadow-amber-500/20 transition active:scale-95 flex items-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Curating CymbalMart List...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Curated Shopping List</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Presets Column (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" /> Quick-Start CymbalMart Presets
              </h3>
              <span className="text-[10px] text-slate-400">1-Click Load</span>
            </div>

            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
              {PRESET_IDEAS.map((preset) => (
                <div
                  key={preset.id}
                  onClick={() => onLoadPreset(preset.input)}
                  className="group bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-400/80 rounded-2xl p-3.5 cursor-pointer transition shadow-md flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl p-1 bg-slate-900 rounded-xl">{preset.emoji}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs sm:text-sm font-bold text-slate-100 group-hover:text-amber-300 transition">
                          {preset.name}
                        </h4>
                        <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-semibold">
                          {preset.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                        {preset.tagline}
                      </p>
                      <div className="text-[10px] text-slate-500 mt-1">
                        👥 {preset.input.headcount} Guests • ${preset.input.budget} Budget
                      </div>
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 group-hover:translate-x-1 transition shrink-0 mt-2" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
