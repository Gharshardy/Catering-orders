import React from "react";
import {
  Sparkles,
  ShoppingBag,
  PlusCircle,
  Share2,
  Printer,
  Download,
  Upload,
  MessageSquare,
  CheckCircle2,
  Layers,
  ChevronDown,
  Mic
} from "lucide-react";
import { PartyPlan } from "../types";

interface NavbarProps {
  currentPlan: PartyPlan;
  savedPlans: PartyPlan[];
  onSelectPlan: (planId: string) => void;
  onOpenWizard: () => void;
  onToggleChat: () => void;
  isChatOpen: boolean;
  onToggleVoice?: () => void;
  isVoiceOpen?: boolean;
  onExportJSON: () => void;
  onExportCSV: () => void;
  onCopyText: () => void;
  onPrint: () => void;
  onImportJSON: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPlan,
  savedPlans,
  onSelectPlan,
  onOpenWizard,
  onToggleChat,
  isChatOpen,
  onToggleVoice,
  isVoiceOpen,
  onExportJSON,
  onExportCSV,
  onCopyText,
  onPrint,
  onImportJSON,
}) => {
  const [showShareMenu, setShowShareMenu] = React.useState(false);
  const [showPlanMenu, setShowPlanMenu] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const totalItems = currentPlan.items.length;
  const purchasedItems = currentPlan.items.filter((i) => i.purchased).length;
  const progressPercent = totalItems > 0 ? Math.round((purchasedItems / totalItems) * 100) : 0;

  return (
    <header className="sticky top-0 z-30 bg-slate-900 border-b border-slate-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Active Party Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-emerald-500 flex items-center justify-center shadow-inner shadow-black/20">
              <ShoppingBag className="w-5 h-5 text-slate-950" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold tracking-wider uppercase text-amber-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" /> CymbalMart Party Agent
                </span>
                <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-500/30 font-semibold hidden sm:inline">
                  Smart Shopping
                </span>
              </div>
              <div className="relative">
                <button
                  onClick={() => setShowPlanMenu(!showPlanMenu)}
                  className="flex items-center gap-1.5 text-sm sm:text-base font-bold text-slate-100 hover:text-white hover:underline transition-all text-left"
                >
                  <span className="truncate max-w-[180px] sm:max-w-[260px] md:max-w-[340px]">
                    {currentPlan.summary.title}
                  </span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {/* Plan dropdown switcher */}
                {showPlanMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowPlanMenu(false)}
                    />
                    <div className="absolute left-0 mt-2 w-72 rounded-xl bg-slate-800 border border-slate-700 shadow-2xl z-50 p-2 text-slate-200">
                      <div className="text-xs font-semibold text-slate-400 px-3 py-1.5 uppercase tracking-wider">
                        Saved Party Plans ({savedPlans.length})
                      </div>
                      <div className="max-h-60 overflow-y-auto divide-y divide-slate-700/50">
                        {savedPlans.map((p) => (
                          <button
                            key={p.id}
                            onClick={() => {
                              onSelectPlan(p.id);
                              setShowPlanMenu(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between hover:bg-slate-700 transition ${
                              p.id === currentPlan.id
                                ? "bg-amber-500/20 text-amber-300 font-medium"
                                : "text-slate-300"
                            }`}
                          >
                            <span className="truncate">{p.summary.title}</span>
                            <span className="text-xs text-slate-400 ml-2">
                              {p.summary.headcount}p
                            </span>
                          </button>
                        ))}
                      </div>
                      <div className="pt-2 border-t border-slate-700 mt-1">
                        <button
                          onClick={() => {
                            setShowPlanMenu(false);
                            onOpenWizard();
                          }}
                          className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 hover:bg-slate-700/60 rounded-lg transition"
                        >
                          <PlusCircle className="w-3.5 h-3.5" /> Plan New Party
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Center Shopping Progress (Desktop) */}
          <div className="hidden lg:flex items-center gap-4 bg-slate-800/80 px-4 py-1.5 rounded-full border border-slate-700">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>
                Shopping Progress:{" "}
                <strong className="text-white">
                  {purchasedItems} / {totalItems}
                </strong>{" "}
                items ({progressPercent}%)
              </span>
            </div>
            <div className="w-24 bg-slate-700 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {/* New Party Plan Button */}
            <button
              onClick={onOpenWizard}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 font-semibold text-xs sm:text-sm rounded-lg shadow-sm transition active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">New Party</span>
            </button>

            {/* Share / Export Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowShareMenu(!showShareMenu)}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-medium rounded-lg border border-slate-700 transition"
                title="Export & Share"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden md:inline">Export</span>
              </button>

              {showShareMenu && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowShareMenu(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-slate-800 border border-slate-700 shadow-2xl z-50 p-2 text-slate-200 divide-y divide-slate-700/60">
                    <div className="py-1">
                      <button
                        onClick={() => {
                          onCopyText();
                          setShowShareMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-slate-700 rounded-lg flex items-center gap-2"
                      >
                        <Layers className="w-4 h-4 text-amber-400" />
                        <span>Copy Text (Notes / SMS)</span>
                      </button>
                      <button
                        onClick={() => {
                          onPrint();
                          setShowShareMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-slate-700 rounded-lg flex items-center gap-2"
                      >
                        <Printer className="w-4 h-4 text-sky-400" />
                        <span>Print Shopping Sheet</span>
                      </button>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          onExportCSV();
                          setShowShareMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-slate-700 rounded-lg flex items-center gap-2"
                      >
                        <Download className="w-4 h-4 text-emerald-400" />
                        <span>Export CSV (Excel)</span>
                      </button>
                      <button
                        onClick={() => {
                          onExportJSON();
                          setShowShareMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-slate-700 rounded-lg flex items-center gap-2"
                      >
                        <Download className="w-4 h-4 text-indigo-400" />
                        <span>Backup Plan (JSON)</span>
                      </button>
                      <button
                        onClick={() => {
                          fileInputRef.current?.click();
                          setShowShareMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-slate-700 rounded-lg flex items-center gap-2"
                      >
                        <Upload className="w-4 h-4 text-purple-400" />
                        <span>Import Plan (JSON)</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Hidden JSON file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={onImportJSON}
              accept=".json"
              className="hidden"
            />

            {/* Hands-Free Voice Control Button */}
            {onToggleVoice && (
              <button
                onClick={onToggleVoice}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition shadow-sm ${
                  isVoiceOpen
                    ? "bg-gradient-to-r from-emerald-500 to-amber-500 text-slate-950 ring-2 ring-emerald-400"
                    : "bg-slate-800 hover:bg-slate-750 text-emerald-300 border border-emerald-500/30 hover:border-emerald-400"
                }`}
                title="Toggle Hands-Free Voice Control"
              >
                <div className="relative">
                  <Mic className="w-4 h-4" />
                  {isVoiceOpen && (
                    <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-slate-950 animate-ping" />
                  )}
                </div>
                <span className="hidden md:inline">Voice Control</span>
              </button>
            )}

            {/* CymbalMart Assistant Chat Toggle */}
            <button
              onClick={onToggleChat}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition shadow-sm ${
                isChatOpen
                  ? "bg-amber-400 text-slate-950 ring-2 ring-amber-400/50"
                  : "bg-slate-800 hover:bg-slate-750 text-amber-300 border border-amber-500/30 hover:border-amber-400"
              }`}
            >
              <div className="relative">
                <MessageSquare className="w-4 h-4" />
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400" />
              </div>
              <span className="hidden sm:inline">CymbalMart Assistant</span>
              <span className="sm:hidden">Assistant</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
