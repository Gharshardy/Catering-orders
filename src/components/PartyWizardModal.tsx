import React from "react";
import {
  X,
  Sparkles,
  Users,
  Clock,
  DollarSign,
  Utensils,
  Wine,
  ShieldAlert,
  Layers,
  ArrowRight,
  Loader2,
  Check
} from "lucide-react";
import { PartyFormInput, PartyPlan } from "../types";
import { PRESET_IDEAS } from "../data/presets";

interface PartyWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitPlan: (input: PartyFormInput) => Promise<void>;
  onLoadPreset: (presetInput: PartyFormInput) => void;
  isGenerating: boolean;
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

export const PartyWizardModal: React.FC<PartyWizardModalProps> = ({
  isOpen,
  onClose,
  onSubmitPlan,
  onLoadPreset,
  isGenerating,
}) => {
  const [activeTab, setActiveTab] = React.useState<"custom" | "presets">("presets");

  // Form State
  const [title, setTitle] = React.useState("Birthday Celebration Party");
  const [partyType, setPartyType] = React.useState("Social Gathering");
  const [adultCount, setAdultCount] = React.useState(16);
  const [kidCount, setKidCount] = React.useState(4);
  const [durationHours, setDurationHours] = React.useState(3.5);
  const [budget, setBudget] = React.useState(250);
  const [theme, setTheme] = React.useState("Festive, fun, warm ambient lighting and good music");
  const [foodStyle, setFoodStyle] = React.useState(FOOD_STYLES[0]);
  const [beverageStyle, setBeverageStyle] = React.useState(BEVERAGE_STYLES[0]);
  const [selectedDiets, setSelectedDiets] = React.useState<string[]>(["Gluten-Free option"]);
  const [customNotes, setCustomNotes] = React.useState("");

  if (!isOpen) return null;

  const totalHeadcount = adultCount + kidCount;

  const toggleDiet = (diet: string) => {
    if (selectedDiets.includes(diet)) {
      setSelectedDiets(selectedDiets.filter((d) => d !== diet));
    } else {
      setSelectedDiets([...selectedDiets, diet]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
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

  const handleSelectPreset = (preset: typeof PRESET_IDEAS[0]) => {
    onLoadPreset(preset.input);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-750 w-full max-w-3xl rounded-3xl shadow-2xl text-white max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Sparkles className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">AI Party Planner & Shopping Generator</h2>
              <p className="text-xs text-slate-400">
                Precision portion logistics, multi-store shopping checklists, and tailored menus.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isGenerating}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher: Quick Presets vs Custom Wizard */}
        <div className="px-6 pt-3 pb-1 flex items-center gap-2 border-b border-slate-800 bg-slate-900/50">
          <button
            onClick={() => setActiveTab("presets")}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition flex items-center gap-2 ${
              activeTab === "presets"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Curated Party Presets</span>
          </button>
          <button
            onClick={() => setActiveTab("custom")}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition flex items-center gap-2 ${
              activeTab === "custom"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Custom Event Generator</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {isGenerating ? (
            <div className="py-16 text-center space-y-4">
              <Loader2 className="w-12 h-12 text-amber-400 animate-spin mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-100">
                  Agent is Planning Your Party & Shopping Route...
                </h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Computing beverage ratios, meat & produce portions, store categorizations, dietary substitutions, and host prep timeline.
                </p>
              </div>
            </div>
          ) : activeTab === "presets" ? (
            /* Presets Grid */
            <div className="space-y-3">
              <div className="text-xs text-slate-400 mb-2">
                Click any archetype to load a complete catering-tested shopping list instantly:
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {PRESET_IDEAS.map((preset) => (
                  <div
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className="group bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-amber-400/80 rounded-2xl p-4 cursor-pointer transition shadow-lg flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{preset.emoji}</span>
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                          {preset.badge}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-100 group-hover:text-amber-300 transition">
                        {preset.name}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {preset.tagline}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-300">
                      <span>
                        👥 {preset.input.headcount} Guests • ⏱️ {preset.input.durationHours}h
                      </span>
                      <span className="font-bold text-amber-300 flex items-center gap-1 group-hover:translate-x-1 transition">
                        Load Plan <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Custom Form */
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Event Title & Type */}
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
                    placeholder="e.g., Sarah's 30th Birthday Bash"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Party Type
                  </label>
                  <input
                    type="text"
                    value={partyType}
                    onChange={(e) => setPartyType(e.target.value)}
                    placeholder="e.g., Backyard Cookout"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Headcount, Duration & Budget */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-850 p-4 rounded-2xl border border-slate-800">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-amber-400" /> Adults
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="150"
                    value={adultCount}
                    onChange={(e) => setAdultCount(parseInt(e.target.value) || 1)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-sm text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-rose-400" /> Kids / Teens
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={kidCount}
                    onChange={(e) => setKidCount(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-sm text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-sky-400" /> Duration (hrs)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    step="0.5"
                    value={durationHours}
                    onChange={(e) => setDurationHours(parseFloat(e.target.value) || 2)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-sm text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Target Budget ($)
                  </label>
                  <input
                    type="number"
                    min="20"
                    step="10"
                    value={budget}
                    onChange={(e) => setBudget(parseFloat(e.target.value) || 100)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-sm text-amber-300 font-bold"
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

              {/* Dietary Restrictions Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" /> Dietary Accommodations (Select all that apply)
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
                    Vibe / Atmosphere Theme
                  </label>
                  <input
                    type="text"
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    placeholder="e.g., Tropical Tiki Bar with string lights"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Special Requests / Must-Haves
                  </label>
                  <input
                    type="text"
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="e.g., Signature mango cocktail, no spicy jalapeños"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <div className="text-xs text-slate-400">
                  Target: <strong>{totalHeadcount} guests</strong> • Budget: <strong>${budget}</strong>
                </div>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-500/20 transition active:scale-95 flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Complete Plan</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
