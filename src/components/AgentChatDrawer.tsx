import React from "react";
import {
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Plus,
  Trash2,
  DollarSign,
  Loader2,
  Lightbulb,
  ShoppingBag,
  Store,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  Copy,
  Check
} from "lucide-react";
import { ChatMessage, PartyPlan, ShoppingItem } from "../types";

interface AgentChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: PartyPlan;
  onAddItemsFromChat: (items: Partial<ShoppingItem>[]) => void;
  onRemoveItemsFromChat: (itemNames: string[]) => void;
}

const CUSTOMER_QUICK_PROMPTS = [
  "Trim $30 using Cymbal Value store brand swaps",
  "Check food & beverage portion math for my guests",
  "Suggest 2 crowd-pleasing vegan & gluten-free appetizers",
  "Recommend a signature batch cocktail recipe with ingredients",
  "What essential party supplies am I missing?",
  "How does CymbalMart curbside pickup & delivery work?",
];

export const AgentChatDrawer: React.FC<AgentChatDrawerProps> = ({
  isOpen,
  onClose,
  currentPlan,
  onAddItemsFromChat,
  onRemoveItemsFromChat,
}) => {
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: `👋 Hello! I am your **CymbalMart Assistant**.\n\nI've analyzed your party: **"${currentPlan.summary.title}"** for **${currentPlan.summary.headcount} guests** (Target Budget: $${currentPlan.summary.targetBudget}).\n\nHow can I help you today? You can ask me to:\n• Adjust quantities or calculate guest food & beverage portions\n• Find cost-saving **Cymbal Fresh** & **Cymbal Value** brand swaps\n• Add dietary-safe appetizers or cocktail ingredients\n• Answer customer questions about CymbalMart fulfillment`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputText, setInputText] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [copiedMsgId, setCopiedMsgId] = React.useState<string | null>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      text: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);

    try {
      const historyPayload = messages.map((m) => ({ role: m.role, text: m.text }));
      const response = await fetch("/api/party/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query.trim(),
          currentPlan,
          history: historyPayload,
        }),
      });

      if (!response.ok) {
        throw new Error("Chat request failed");
      }

      const data = await response.json();

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: data.responseText || "I've reviewed your request. Here are my recommendations for your CymbalMart cart.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        suggestedItems: data.suggestedItemsToAdd,
        itemsToRemove: data.itemsToRemoveNames,
        budgetTip: data.budgetTip,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      const fallbackMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: `Here is catering guidance for ${currentPlan.summary.headcount} guests:\n• Plan for **1.5 drinks/hour** per guest\n• **0.45 lbs** of cooked protein per person\n• **1.5 lbs** of ice per attendee\n• **1.4 plates and napkins** per guest.\n\nTip: Selecting Cymbal Fresh produce & Cymbal Value pantry staples saves an estimated ~20% at checkout!`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyMessage = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedMsgId(msg.id);
      setTimeout(() => setCopiedMsgId(null), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: "welcome-reset",
        role: "assistant",
        text: `Chat reset! I am **CymbalMart Assistant**, ready to help optimize your **"${currentPlan.summary.title}"** plan. What would you like to explore?`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[460px] bg-slate-900 border-l border-slate-750 shadow-2xl flex flex-col animate-slideInRight text-white">
      {/* Drawer Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/95 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-amber-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-slate-950 font-black">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100">
                CymbalMart Assistant
              </h3>
              <span className="flex items-center gap-1 text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Online
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Customer Retail & Party Concierge
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleResetChat}
            title="Reset Chat"
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Customer Notice Pill */}
      <div className="px-4 py-1.5 bg-slate-850 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-300">
        <span className="flex items-center gap-1.5">
          <Store className="w-3.5 h-3.5 text-amber-400" />
          <span>Active Context: <strong>{currentPlan.summary.headcount} Guests</strong> (${currentPlan.summary.targetBudget} budget)</span>
        </span>
        <span className="text-emerald-400 font-semibold">Cymbal Brands Ready</span>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
          >
            <div className="flex items-center gap-1.5 mb-1 px-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {msg.role === "user" ? "You (Customer)" : "CymbalMart Assistant"}
              </span>
              <span className="text-[10px] text-slate-500">• {msg.timestamp}</span>
            </div>

            <div
              className={`max-w-[90%] rounded-2xl p-3.5 text-xs leading-relaxed group relative ${
                msg.role === "user"
                  ? "bg-amber-500 text-slate-950 font-medium rounded-tr-none shadow-lg shadow-amber-500/10"
                  : "bg-slate-800 text-slate-200 border border-slate-700/80 rounded-tl-none shadow-lg"
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.text}</div>

              {/* Copy button */}
              <button
                onClick={() => handleCopyMessage(msg)}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition p-1 bg-slate-700/80 rounded hover:bg-slate-700 text-slate-300"
                title="Copy text"
              >
                {copiedMsgId === msg.id ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>

              {/* Suggested items to add */}
              {msg.suggestedItems && msg.suggestedItems.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-slate-700 space-y-2">
                  <div className="font-bold text-amber-300 flex items-center gap-1 text-[11px]">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Recommended CymbalMart Items:
                  </div>
                  <div className="space-y-1.5">
                    {msg.suggestedItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between bg-slate-900/90 p-2 rounded-xl border border-slate-750 text-[11px]"
                      >
                        <div>
                          <div className="font-semibold text-slate-100">{item.name}</div>
                          <div className="text-[10px] text-slate-400">
                            {item.quantity} {item.unit} • {item.category} {item.notes ? `(${item.notes})` : ""}
                          </div>
                        </div>
                        <span className="font-bold text-amber-300 ml-2">~${item.estimatedCost}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => onAddItemsFromChat(msg.suggestedItems!)}
                    className="w-full mt-1 py-1.5 px-3 bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-slate-950 font-bold rounded-xl transition flex items-center justify-center gap-1.5 text-xs shadow-md shadow-emerald-500/10 active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add All ({msg.suggestedItems.length}) to Shopping List</span>
                  </button>
                </div>
              )}

              {/* Items to remove */}
              {msg.itemsToRemove && msg.itemsToRemove.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-700 space-y-1.5 text-[11px]">
                  <div className="font-semibold text-rose-300">Suggested Budget Cuts:</div>
                  <div className="text-slate-400 bg-slate-900/60 p-2 rounded-lg border border-slate-750">
                    {msg.itemsToRemove.join(", ")}
                  </div>
                  <button
                    onClick={() => onRemoveItemsFromChat(msg.itemsToRemove!)}
                    className="w-full mt-1 py-1 px-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-bold rounded-lg transition flex items-center justify-center gap-1 text-[11px]"
                  >
                    <Trash2 className="w-3 h-3" /> Remove from Shopping List
                  </button>
                </div>
              )}

              {/* Budget tip */}
              {msg.budgetTip && (
                <div className="mt-3 p-2 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-[11px] text-emerald-300 flex items-start gap-2">
                  <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
                  <span>{msg.budgetTip}</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2.5 text-xs text-slate-300 bg-slate-800/80 border border-slate-700 p-3.5 rounded-2xl max-w-[85%] animate-pulse">
            <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
            <span>CymbalMart Assistant is reviewing inventory & portions...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Customer Quick Prompts Bar */}
      <div className="px-3 py-2 border-t border-slate-800 bg-slate-850/90">
        <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-400" /> Quick Questions
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] no-scrollbar">
          {CUSTOMER_QUICK_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(p)}
              disabled={isLoading}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 rounded-full shrink-0 border border-slate-700 transition active:scale-95 text-left"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 border-t border-slate-800 bg-slate-900 flex items-center gap-2"
      >
        <input
          type="text"
          placeholder="Ask CymbalMart Assistant anything about your party..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="p-2.5 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 rounded-xl font-bold transition disabled:opacity-50 shadow-md shadow-amber-500/10 active:scale-95"
          title="Send message to CymbalMart Assistant"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
