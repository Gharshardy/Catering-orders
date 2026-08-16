import React from "react";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  Command,
  HelpCircle,
  X,
  CheckCircle2,
  AlertCircle,
  Radio,
  ShoppingBag,
  Zap,
  ChevronUp,
  ChevronDown
} from "lucide-react";
import { PartyPlan, ShoppingItem } from "../types";
import { parseVoiceCommand, speakVoiceFeedback, VoiceActionResult } from "../utils/voiceCommandParser";

interface VoiceControlHUDProps {
  currentPlan: PartyPlan;
  onExecuteAction: (action: VoiceActionResult) => void;
  isOpen: boolean;
  onClose: () => void;
}

const SAMPLE_VOICE_COMMANDS = [
  { label: '🛒 "Add 3 bags of tortilla chips"', cmd: "Add 3 bags of tortilla chips" },
  { label: '⚡ "Auto-fit budget to target"', cmd: "Auto fit budget with store brands" },
  { label: '👥 "Set guests to 25"', cmd: "Set guests to 25" },
  { label: '💰 "Set budget to 300 dollars"', cmd: "Set budget to 300 dollars" },
  { label: '🌮 "Load Taco Bar preset"', cmd: "Load taco preset" },
  { label: '🛍️ "Checkout at CymbalMart"', cmd: "Checkout" },
  { label: '💬 "Ask CymbalMart Assistant"', cmd: "Open assistant" },
];

export const VoiceControlHUD: React.FC<VoiceControlHUDProps> = ({
  currentPlan,
  onExecuteAction,
  isOpen,
  onClose,
}) => {
  const [isListening, setIsListening] = React.useState(false);
  const [isVoiceFeedbackEnabled, setIsVoiceFeedbackEnabled] = React.useState(true);
  const [transcript, setTranscript] = React.useState("");
  const [lastFeedback, setLastFeedback] = React.useState<string>(
    "Say a command like 'Add 5 lbs ice', 'Set guests to 20', 'Auto-fit budget', or 'Checkout'."
  );
  const [isMinimized, setIsMinimized] = React.useState(false);
  const [isSupported, setIsSupported] = React.useState(true);

  const recognitionRef = React.useRef<any>(null);

  // Initialize Web Speech Recognition
  React.useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let currentTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const item = event.results[i];
        if (item.isFinal) {
          const finalUtterance = item[0].transcript.trim();
          setTranscript(finalUtterance);
          handleProcessUtterance(finalUtterance);
        } else {
          currentTranscript += item[0].transcript;
          setTranscript(currentTranscript);
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.warn("Speech recognition error:", event.error);
      if (event.error === "not-allowed") {
        setLastFeedback("Microphone access blocked. Please enable microphone permissions in your browser.");
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      // If hands-free mode is on and modal is open, auto-restart
      if (isListening && isOpen) {
        try {
          recognition.start();
        } catch (e) {
          // ignore
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch (e) {}
    };
  }, [isListening, isOpen]);

  // Start / Stop listening
  const toggleListening = () => {
    if (!isSupported) {
      setLastFeedback("Speech Recognition is not supported on this browser. You can click any sample command below.");
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch (e) {}
      setIsListening(false);
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
        setTranscript("Listening for your voice...");
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleProcessUtterance = (spokenText: string) => {
    if (!spokenText.trim()) return;

    const action = parseVoiceCommand(spokenText, currentPlan);
    setLastFeedback(action.feedbackText);
    speakVoiceFeedback(action.feedbackText, isVoiceFeedbackEnabled);
    onExecuteAction(action);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-xl animate-slideInUp">
      <div className="bg-slate-900/98 backdrop-blur-xl border border-amber-500/50 rounded-3xl shadow-2xl shadow-black/80 overflow-hidden text-white ring-1 ring-amber-400/30">
        {/* Top Header Bar */}
        <div className="px-4 py-3 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <span className="p-1.5 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                <Radio className="w-4 h-4 text-amber-400 animate-pulse" />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs sm:text-sm font-black text-slate-100 uppercase tracking-wider">
                  Hands-Free Voice Control
                </h3>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    isListening
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 animate-pulse"
                      : "bg-slate-800 text-slate-400 border-slate-700"
                  }`}
                >
                  {isListening ? "🔴 Live Listening" : "Paused"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Control the entire party planner & CymbalMart checkout hands-free
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Audio Voice Response Toggle */}
            <button
              onClick={() => {
                const next = !isVoiceFeedbackEnabled;
                setIsVoiceFeedbackEnabled(next);
                if (next) {
                  speakVoiceFeedback("Voice audio feedback enabled.", true);
                }
              }}
              title={isVoiceFeedbackEnabled ? "Voice feedback ON (Click to mute)" : "Voice feedback MUTED"}
              className={`p-1.5 rounded-xl border transition ${
                isVoiceFeedbackEnabled
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  : "bg-slate-800 text-slate-400 border-slate-700 hover:text-white"
              }`}
            >
              {isVoiceFeedbackEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Minimize / Expand */}
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition"
              title={isMinimized ? "Expand HUD" : "Minimize HUD"}
            >
              {isMinimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {/* Close */}
            <button
              onClick={() => {
                if (isListening) toggleListening();
                onClose();
              }}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition"
              title="Close Voice Control"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Expanded Body */}
        {!isMinimized && (
          <div className="p-4 space-y-4">
            {/* Main Interactive Mic Center */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-850/80 p-4 rounded-2xl border border-slate-750">
              <div className="flex items-center gap-4">
                {/* Big Mic Button with Wave Effect */}
                <div className="relative">
                  {isListening && (
                    <div className="absolute inset-0 rounded-2xl bg-emerald-500/30 animate-ping" />
                  )}
                  <button
                    onClick={toggleListening}
                    className={`relative w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-xl active:scale-95 ${
                      isListening
                        ? "bg-gradient-to-tr from-emerald-500 to-amber-400 text-slate-950 shadow-emerald-500/40 ring-4 ring-emerald-500/20"
                        : "bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 hover:text-white"
                    }`}
                  >
                    {isListening ? (
                      <Mic className="w-7 h-7 animate-pulse" />
                    ) : (
                      <MicOff className="w-7 h-7 text-slate-400" />
                    )}
                  </button>
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <span>{isListening ? "Microphone Active" : "Microphone Muted"}</span>
                    {isListening && (
                      <div className="flex items-center gap-0.5">
                        <span className="w-1 h-3 bg-emerald-400 rounded-full animate-bounce" />
                        <span className="w-1 h-4 bg-amber-400 rounded-full animate-bounce [animation-delay:0.1s]" />
                        <span className="w-1 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {isListening
                      ? "Speak naturally into your microphone..."
                      : "Click the microphone to enable continuous voice control"}
                  </p>
                </div>
              </div>

              <button
                onClick={toggleListening}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-md shrink-0 active:scale-95 ${
                  isListening
                    ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30"
                    : "bg-gradient-to-r from-amber-500 to-emerald-500 text-slate-950 hover:from-amber-400 hover:to-emerald-400 shadow-amber-500/10"
                }`}
              >
                {isListening ? "Mute Microphone" : "Start Hands-Free"}
              </button>
            </div>

            {/* Live Transcript & Feedback HUD */}
            <div className="space-y-2">
              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs">
                <span className="text-[10px] uppercase tracking-wider font-bold text-amber-400 block mb-1">
                  🎙️ Heard Audio Transcript:
                </span>
                <p className="text-slate-200 font-mono italic min-h-[1.2rem]">
                  {transcript ? `"${transcript}"` : "Waiting for speech..."}
                </p>
              </div>

              <div className="p-3 bg-emerald-950/30 rounded-xl border border-emerald-500/30 text-xs text-emerald-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold text-[11px] text-emerald-400 block">Agent Voice Response:</span>
                  <span className="leading-relaxed">{lastFeedback}</span>
                </div>
              </div>
            </div>

            {/* Quick 1-Click Voice Command Tester / Cheat Sheet */}
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                <span className="font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-400" /> Voice Commands:
                </span>
                <span className="text-[10px] text-slate-500">Tap to test voice trigger</span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] no-scrollbar">
                {SAMPLE_VOICE_COMMANDS.map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setTranscript(sample.cmd);
                      handleProcessUtterance(sample.cmd);
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-amber-300 rounded-xl shrink-0 border border-slate-700 transition active:scale-95 text-left font-medium"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
