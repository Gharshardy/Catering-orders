import React from "react";
import { Bot, MessageSquare, Sparkles, X, Mic } from "lucide-react";

interface FloatingChatButtonProps {
  isOpen: boolean;
  onToggle: () => void;
  isVoiceOpen?: boolean;
  onToggleVoice?: () => void;
}

export const FloatingChatButton: React.FC<FloatingChatButtonProps> = ({
  isOpen,
  onToggle,
  isVoiceOpen,
  onToggleVoice,
}) => {
  return (
    <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2">
      {/* Voice Control Floating Trigger */}
      {onToggleVoice && !isOpen && (
        <button
          onClick={onToggleVoice}
          aria-label="Toggle Hands-Free Voice Control"
          title="Hands-Free Voice Control"
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl transition-all active:scale-95 ${
            isVoiceOpen
              ? "bg-gradient-to-tr from-emerald-400 to-amber-400 text-slate-950 ring-4 ring-emerald-500/30 scale-105"
              : "bg-slate-900/95 border border-emerald-500/40 hover:border-emerald-400 text-emerald-300 hover:text-white backdrop-blur"
          }`}
        >
          <Mic className="w-5 h-5" />
        </button>
      )}

      {!isOpen && (
        <button
          onClick={onToggle}
          className="hidden sm:flex items-center gap-2 bg-slate-900/95 border border-amber-500/40 hover:border-amber-400 text-slate-200 hover:text-white px-3 py-2 rounded-2xl shadow-xl shadow-black/40 backdrop-blur transition group cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold">
            Need help? Ask <strong className="text-amber-300">CymbalMart Assistant</strong>
          </span>
        </button>
      )}

      <button
        onClick={onToggle}
        aria-label="Toggle CymbalMart Assistant Chat"
        className={`w-13 h-13 rounded-2xl flex items-center justify-center shadow-2xl transition-all active:scale-95 ${
          isOpen
            ? "bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-750"
            : "bg-gradient-to-tr from-amber-500 via-emerald-500 to-amber-400 text-slate-950 shadow-emerald-500/30 hover:scale-105"
        }`}
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <div className="relative">
            <Bot className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-950 animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-950" />
          </div>
        )}
      </button>
    </div>
  );
};

