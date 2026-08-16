import React from "react";
import { Sparkles, ClipboardList, CheckCircle2, ShoppingCart, ArrowRight, Mic } from "lucide-react";

export type CUJStep = "define" | "review" | "checkout";

interface CUJStepperProps {
  currentStep: CUJStep;
  onSelectStep: (step: CUJStep) => void;
  isOverBudget: boolean;
  totalItems: number;
  purchasedCount: number;
  onToggleVoice?: () => void;
  isVoiceOpen?: boolean;
}

export const CUJStepper: React.FC<CUJStepperProps> = ({
  currentStep,
  onSelectStep,
  isOverBudget,
  totalItems,
  purchasedCount,
  onToggleVoice,
  isVoiceOpen,
}) => {
  const steps: Array<{
    id: CUJStep;
    num: number;
    title: string;
    description: string;
    badge?: string;
  }> = [
    {
      id: "define",
      num: 1,
      title: "1. Define Event",
      description: "Type, theme, budget & guests",
    },
    {
      id: "review",
      num: 2,
      title: "2. Review List",
      description: "Align items to budget & portions",
      badge: isOverBudget ? "Budget Alert" : "Aligned",
    },
    {
      id: "checkout",
      num: 3,
      title: "3. Refine & Checkout",
      description: "Swaps, lifesavers & 1-click cart",
      badge: `${purchasedCount}/${totalItems} ready`,
    },
  ];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2.5 sm:p-3 shadow-lg flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
      <div className="grid grid-cols-3 gap-2 flex-1">
        {steps.map((step) => {
          const isActive = currentStep === step.id;
          return (
            <button
              key={step.id}
              onClick={() => onSelectStep(step.id)}
              className={`flex flex-col text-left p-2.5 sm:p-3 rounded-xl transition-all border ${
                isActive
                  ? "bg-amber-500/15 border-amber-500/50 shadow-md shadow-amber-500/5"
                  : "bg-slate-800/40 border-slate-800 hover:bg-slate-800/80 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`text-xs font-bold ${
                    isActive ? "text-amber-300" : "text-slate-300"
                  }`}
                >
                  {step.title}
                </span>
                {step.badge && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                      step.badge === "Budget Alert"
                        ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                        : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    }`}
                  >
                    {step.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-400 truncate mt-0.5 hidden sm:block">
                {step.description}
              </span>
            </button>
          );
        })}
      </div>

      {onToggleVoice && (
        <button
          onClick={onToggleVoice}
          className={`flex items-center justify-center gap-1.5 px-3 py-2 sm:py-2.5 rounded-xl border text-xs font-bold transition shadow-sm shrink-0 active:scale-95 ${
            isVoiceOpen
              ? "bg-gradient-to-r from-emerald-500 to-amber-500 text-slate-950 border-emerald-400 ring-2 ring-emerald-400/40"
              : "bg-slate-800/80 hover:bg-slate-750 text-emerald-300 border-emerald-500/30 hover:border-emerald-400"
          }`}
          title="Toggle Hands-Free Voice Control"
        >
          <Mic className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="whitespace-nowrap">Hands-Free Voice</span>
        </button>
      )}
    </div>
  );
};
