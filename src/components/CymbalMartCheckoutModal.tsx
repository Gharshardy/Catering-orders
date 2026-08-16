import React from "react";
import confetti from "canvas-confetti";
import {
  X,
  ShoppingBag,
  Truck,
  Store,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Printer,
  Copy,
  Download,
  Barcode,
  Calendar
} from "lucide-react";
import { PartyPlan, ShoppingItem } from "../types";
import { generateShoppingListText, exportPlanToJson, exportToCSV } from "../utils/exportUtils";

interface CymbalMartCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: PartyPlan;
  onPlanComplete?: () => void;
}

export const CymbalMartCheckoutModal: React.FC<CymbalMartCheckoutModalProps> = ({
  isOpen,
  onClose,
  plan,
  onPlanComplete,
}) => {
  const [fulfillmentType, setFulfillmentType] = React.useState<"pickup" | "delivery" | "instore">("pickup");
  const [selectedSlot, setSelectedSlot] = React.useState("Today, 4:00 PM - 6:00 PM");
  const [substitutionRule, setSubstitutionRule] = React.useState<"cymbal_value" | "contact_host">("cymbal_value");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isConfirmed, setIsConfirmed] = React.useState(false);
  const [orderId, setOrderId] = React.useState("");
  const [copySuccess, setCopySuccess] = React.useState(false);

  if (!isOpen) return null;

  const totalCost = plan.items.reduce((sum, i) => sum + i.estimatedCost, 0);
  const estimatedClubSavings = +(totalCost * 0.12).toFixed(2);
  const finalTotal = +(totalCost - estimatedClubSavings).toFixed(2);

  const handlePlaceOrder = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      const generatedOrderId = `CYM-PARTY-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderId(generatedOrderId);
      setIsSubmitting(false);
      setIsConfirmed(true);

      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#f59e0b", "#10b981", "#3b82f6", "#ec4899"],
      });
      if (onPlanComplete) onPlanComplete();
    }, 1200);
  };

  const handleCopyReceipt = async () => {
    const text = `🎉 CymbalMart Party Shopping Order: ${orderId || "Pending"}\nEvent: ${plan.summary.title}\nGuests: ${plan.summary.headcount}\nFulfillment: ${fulfillmentType === "pickup" ? "Curbside Pickup" : fulfillmentType === "delivery" ? "Express Delivery" : "In-Store Smart Scan"}\nSlot: ${selectedSlot}\nTotal: $${finalTotal.toFixed(2)} (Saved $${estimatedClubSavings.toFixed(2)} with Cymbal Club)\n\nItems (${plan.items.length}):\n` + plan.items.map(i => `• [${i.quantity} ${i.unit}] ${i.name} - $${i.estimatedCost.toFixed(2)} (${i.recommendedStore})`).join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-750 w-full max-w-2xl rounded-3xl shadow-2xl text-white max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <ShoppingBag className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
                  CymbalMart 1-Click Checkout
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-100">
                {isConfirmed ? "Party Order Confirmed!" : "Finalize & Send to CymbalMart Cart"}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {!isConfirmed ? (
            <>
              {/* Event & Cart Summary Bar */}
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-100">{plan.summary.title}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    👥 {plan.summary.headcount} Guests ({plan.summary.adultCount} adults, {plan.summary.kidCount} kids) • {plan.items.length} curated grocery items
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-xs text-slate-400">Total Cart</div>
                  <div className="text-lg font-bold text-amber-300">${totalCost.toFixed(2)}</div>
                </div>
              </div>

              {/* Fulfillment Method Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Select CymbalMart Fulfillment Method
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFulfillmentType("pickup")}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition ${
                      fulfillmentType === "pickup"
                        ? "bg-amber-500/15 border-amber-500 text-amber-300 shadow-md"
                        : "bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Store className="w-4 h-4 text-amber-400" />
                      <span className="text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">
                        FREE
                      </span>
                    </div>
                    <div className="mt-2">
                      <div className="text-xs font-bold text-slate-100">Curbside Pickup</div>
                      <div className="text-[10px] text-slate-400">Ready in 2 hours</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillmentType("delivery")}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition ${
                      fulfillmentType === "delivery"
                        ? "bg-amber-500/15 border-amber-500 text-amber-300 shadow-md"
                        : "bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Truck className="w-4 h-4 text-sky-400" />
                      <span className="text-[10px] font-bold uppercase bg-sky-500/20 text-sky-300 px-1.5 py-0.5 rounded">
                        Express
                      </span>
                    </div>
                    <div className="mt-2">
                      <div className="text-xs font-bold text-slate-100">Same-Day Delivery</div>
                      <div className="text-[10px] text-slate-400">Direct to party venue</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillmentType("instore")}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition ${
                      fulfillmentType === "instore"
                        ? "bg-amber-500/15 border-amber-500 text-amber-300 shadow-md"
                        : "bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <ShoppingBag className="w-4 h-4 text-purple-400" />
                      <span className="text-[10px] font-bold uppercase bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded">
                        Aisle Guide
                      </span>
                    </div>
                    <div className="mt-2">
                      <div className="text-xs font-bold text-slate-100">In-Store Scan & Go</div>
                      <div className="text-[10px] text-slate-400">Interactive checklist</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Time Slot Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-850 p-3.5 rounded-2xl border border-slate-800">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" /> Pickup / Delivery Window
                  </label>
                  <select
                    value={selectedSlot}
                    onChange={(e) => setSelectedSlot(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="Today, 2:00 PM - 4:00 PM">Today, 2:00 PM - 4:00 PM (Express)</option>
                    <option value="Today, 4:00 PM - 6:00 PM">Today, 4:00 PM - 6:00 PM (Optimal for evening)</option>
                    <option value="Tomorrow, 9:00 AM - 11:00 AM">Tomorrow, 9:00 AM - 11:00 AM (Morning Prep)</option>
                    <option value="Tomorrow, 2:00 PM - 4:00 PM">Tomorrow, 2:00 PM - 4:00 PM</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Out-of-Stock Policy
                  </label>
                  <select
                    value={substitutionRule}
                    onChange={(e) => setSubstitutionRule(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="cymbal_value">Auto-swap with Cymbal Value store brand</option>
                    <option value="contact_host">Call/Text Host for approval</option>
                  </select>
                </div>
              </div>

              {/* Cymbal Club Member Savings Banner */}
              <div className="bg-gradient-to-r from-emerald-950/40 via-slate-850 to-amber-950/30 border border-emerald-500/40 rounded-2xl p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                      <span>Cymbal Club Member Pricing Applied</span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-semibold">
                        ACTIVE
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Savings from Cymbal Fresh produce, Cymbal Select meats & bulk party items.
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-emerald-400 font-bold">-$ {estimatedClubSavings.toFixed(2)}</div>
                  <div className="text-[10px] text-slate-400">Total Saved</div>
                </div>
              </div>

              {/* Order Total Breakdown */}
              <div className="bg-slate-800/60 rounded-2xl p-3.5 border border-slate-700/60 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal ({plan.items.length} items)</span>
                  <span>${totalCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>CymbalMart Brand Discounts</span>
                  <span>-${estimatedClubSavings.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Estimated Taxes & Fees</span>
                  <span>$0.00 (Curbside Pickup Promo)</span>
                </div>
                <div className="pt-2 border-t border-slate-700 flex justify-between text-sm font-bold text-white">
                  <span>Final Total</span>
                  <span className="text-amber-300 text-base">${finalTotal.toFixed(2)}</span>
                </div>
              </div>
            </>
          ) : (
            /* Order Confirmed View */
            <div className="text-center py-6 space-y-6 animate-fadeIn">
              <div className="w-16 h-16 bg-emerald-500/20 border-2 border-emerald-400 rounded-full flex items-center justify-center mx-auto text-emerald-400 shadow-xl shadow-emerald-500/20">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-slate-100">Party Cart Dispatched!</h3>
                <p className="text-xs text-slate-300 max-w-md mx-auto">
                  Your order has been routed to CymbalMart Supercenter for packing. All items are synchronized with your host prep timeline.
                </p>
              </div>

              {/* Digital Pass / Receipt Box */}
              <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-5 max-w-md mx-auto text-left shadow-xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-700">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Order Reference
                    </span>
                    <div className="text-sm font-bold text-amber-300 font-mono">{orderId}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Fulfillment
                    </span>
                    <div className="text-xs font-semibold text-slate-200 capitalize">
                      {fulfillmentType}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Scheduled Window:</span>
                    <strong className="text-white">{selectedSlot}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total Items:</span>
                    <span>{plan.items.length} items</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Amount Charged:</span>
                    <strong className="text-amber-300">${finalTotal.toFixed(2)}</strong>
                  </div>
                  <div className="flex justify-between text-emerald-400">
                    <span>You Saved:</span>
                    <span>${estimatedClubSavings.toFixed(2)}</span>
                  </div>
                </div>

                {/* Barcode graphic representation */}
                <div className="pt-3 border-t border-slate-700/80 text-center">
                  <div className="bg-white p-2.5 rounded-xl inline-block mx-auto">
                    <Barcode className="w-48 h-10 text-slate-950 mx-auto" />
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 font-mono">
                    Scan at CymbalMart Pickup Bay or Self-Checkout
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleCopyReceipt}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
                >
                  <Copy className="w-3.5 h-3.5 text-amber-400" />
                  <span>{copySuccess ? "Copied!" : "Copy Order Summary"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
                >
                  <Printer className="w-3.5 h-3.5 text-sky-400" />
                  <span>Print Host Manifest</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer CTA */}
        {!isConfirmed && (
          <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-slate-400 hover:text-white"
            >
              Back to Review
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handlePlaceOrder}
              className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/20 transition active:scale-95 flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Connecting to CymbalMart...</span>
                </>
              ) : (
                <>
                  <span>Place CymbalMart Order (${finalTotal.toFixed(2)})</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
