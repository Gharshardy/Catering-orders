import React from "react";
import {
  Users,
  GlassWater,
  Flame,
  Snowflake,
  UtensilsCrossed,
  Info,
  Sliders,
  Sparkles
} from "lucide-react";
import { computePortionMetrics } from "../utils/portionCalculator";

interface PortionMathBarProps {
  headcount: number;
  adultCount: number;
  kidCount: number;
  durationHours: number;
  foodStyle?: string;
  beverageStyle?: string;
  onUpdateCounts: (headcount: number, adultCount: number, kidCount: number) => void;
}

export const PortionMathBar: React.FC<PortionMathBarProps> = ({
  headcount,
  adultCount,
  kidCount,
  durationHours,
  foodStyle = "Full meal & apps",
  beverageStyle = "Cocktails & Beer",
  onUpdateCounts,
}) => {
  const [showFormulaInfo, setShowFormulaInfo] = React.useState(false);

  const metrics = computePortionMetrics(adultCount, kidCount, durationHours, foodStyle, beverageStyle);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTotal = parseInt(e.target.value, 10);
    const ratioAdult = headcount > 0 ? adultCount / headcount : 0.8;
    const newAdults = Math.max(1, Math.round(newTotal * ratioAdult));
    const newKids = Math.max(0, newTotal - newAdults);
    onUpdateCounts(newTotal, newAdults, newKids);
  };

  const handleAdultChange = (delta: number) => {
    const newAdults = Math.max(1, adultCount + delta);
    onUpdateCounts(newAdults + kidCount, newAdults, kidCount);
  };

  const handleKidChange = (delta: number) => {
    const newKids = Math.max(0, kidCount + delta);
    onUpdateCounts(adultCount + newKids, adultCount, newKids);
  };

  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 sm:p-5 text-white shadow-xl backdrop-blur-sm">
      {/* Header & Headcount Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-700/60">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <Sliders className="w-4 h-4" />
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
              Live Catering & Portion Engine
              <button
                type="button"
                onClick={() => setShowFormulaInfo(!showFormulaInfo)}
                className="text-slate-400 hover:text-amber-400 transition"
                title="View catering calculation formulas"
              >
                <Info className="w-4 h-4" />
              </button>
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Portions adapt in real-time based on your guests ({adultCount} adults, {kidCount} kids) for a {durationHours}h party.
          </p>
        </div>

        {/* Dynamic Headcount Adjusters */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-900/80 p-2 rounded-xl border border-slate-700/80">
          <div className="flex items-center gap-2 px-2">
            <Users className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-semibold text-slate-300">Total Guests:</span>
            <span className="text-sm font-bold text-amber-300 bg-slate-800 px-2.5 py-0.5 rounded-lg border border-slate-700">
              {headcount}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <span>Adults:</span>
            <div className="flex items-center border border-slate-700 rounded-lg overflow-hidden bg-slate-800">
              <button
                onClick={() => handleAdultChange(-1)}
                className="px-2 py-0.5 hover:bg-slate-700 text-slate-300 font-bold"
              >
                -
              </button>
              <span className="px-2 font-semibold text-white">{adultCount}</span>
              <button
                onClick={() => handleAdultChange(1)}
                className="px-2 py-0.5 hover:bg-slate-700 text-slate-300 font-bold"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <span>Kids:</span>
            <div className="flex items-center border border-slate-700 rounded-lg overflow-hidden bg-slate-800">
              <button
                onClick={() => handleKidChange(-1)}
                className="px-2 py-0.5 hover:bg-slate-700 text-slate-300 font-bold"
              >
                -
              </button>
              <span className="px-2 font-semibold text-white">{kidCount}</span>
              <button
                onClick={() => handleKidChange(1)}
                className="px-2 py-0.5 hover:bg-slate-700 text-slate-300 font-bold"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Guest Count Range Slider */}
      <div className="pt-3 pb-4">
        <div className="flex justify-between text-xs text-slate-400 mb-1.5">
          <span>Scale Guest List (Slide to adjust all shopping items)</span>
          <span className="font-medium text-amber-400">{headcount} Guests</span>
        </div>
        <input
          type="range"
          min="4"
          max="80"
          value={headcount}
          onChange={handleSliderChange}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-400"
        />
        <div className="flex justify-between text-[10px] text-slate-500 mt-1">
          <span>4 (Intimate)</span>
          <span>20 (Casual)</span>
          <span>40 (Medium Bash)</span>
          <span>60 (Large Party)</span>
          <span>80 (Festival)</span>
        </div>
      </div>

      {/* Live Calculated Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
        {/* Drinks Metric */}
        <div className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-2.5 sm:p-3 flex items-start gap-2.5">
          <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 shrink-0">
            <GlassWater className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">Total Drinks</div>
            <div className="text-base sm:text-lg font-bold text-slate-100">
              {metrics.recommendedTotalDrinks} <span className="text-xs font-normal text-slate-400">servings</span>
            </div>
            <div className="text-[10px] text-slate-400">
              ~{metrics.recommendedCocktailBottles} spirit btls, {metrics.recommendedBeerWineUnits} beers/wine
            </div>
          </div>
        </div>

        {/* Food & Meat Metric */}
        <div className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-2.5 sm:p-3 flex items-start gap-2.5">
          <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">Meat / Protein</div>
            <div className="text-base sm:text-lg font-bold text-slate-100">
              {metrics.recommendedMeatLbs} <span className="text-xs font-normal text-slate-400">lbs raw</span>
            </div>
            <div className="text-[10px] text-slate-400">
              +{metrics.recommendedAppetizerPieces} finger food bites
            </div>
          </div>
        </div>

        {/* Ice Metric */}
        <div className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-2.5 sm:p-3 flex items-start gap-2.5">
          <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 shrink-0">
            <Snowflake className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">Party Ice</div>
            <div className="text-base sm:text-lg font-bold text-slate-100">
              {metrics.recommendedIceLbs} <span className="text-xs font-normal text-slate-400">lbs</span>
            </div>
            <div className="text-[10px] text-slate-400">
              ~{Math.ceil(metrics.recommendedIceLbs / 10)} bags (10-lb bags)
            </div>
          </div>
        </div>

        {/* Supplies Metric */}
        <div className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-2.5 sm:p-3 flex items-start gap-2.5">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
            <UtensilsCrossed className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">Tableware Buffer</div>
            <div className="text-base sm:text-lg font-bold text-slate-100">
              {metrics.recommendedPlates} <span className="text-xs font-normal text-slate-400">plates</span>
            </div>
            <div className="text-[10px] text-slate-400">
              {metrics.recommendedCups} cups, {metrics.recommendedNapkins} napkins
            </div>
          </div>
        </div>
      </div>

      {/* Formula Rationale Drawer */}
      {showFormulaInfo && (
        <div className="mt-3 p-3 bg-slate-900/90 border border-amber-500/30 rounded-xl text-xs text-slate-300 space-y-1.5 animate-fadeIn">
          <div className="font-semibold text-amber-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Professional Catering Logistics Rules
          </div>
          <ul className="list-disc pl-4 space-y-1 text-slate-400">
            <li><strong>Alcohol Rules:</strong> 1.5 drinks per guest for hour 1, plus 1 drink per guest for every hour following.</li>
            <li><strong>Main Protein:</strong> 0.45 lbs (approx 7 oz) per adult raw weight for full meal, or 0.25 lbs for kids.</li>
            <li><strong>Ice Formula:</strong> 1.5 lbs per person for standard indoor events, 2 lbs for outdoor summer parties.</li>
            <li><strong>Supply Multipliers:</strong> Plates x 1.4, Cups x 2.2 (sharpie markers on cups reduce waste by 30%), Napkins x 3.0.</li>
          </ul>
        </div>
      )}
    </div>
  );
};
