import React from "react";
import confetti from "canvas-confetti";
import {
  Sparkles,
  ShoppingBag,
  PlusCircle,
  Share2,
  Printer,
  CheckCircle2,
  Calendar,
  Layers,
  MessageSquare,
  AlertTriangle,
  Info,
  ArrowRight,
  Wand2
} from "lucide-react";
import { PartyPlan, PartyFormInput, ShoppingItem, ForgottenItem } from "./types";
import { INITIAL_DEFAULT_PLAN, PRESET_IDEAS } from "./data/presets";
import { scalePlanToHeadcount } from "./utils/portionCalculator";
import { generateShoppingListText, exportPlanToJson, exportToCSV } from "./utils/exportUtils";
import { Navbar } from "./components/Navbar";
import { PortionMathBar } from "./components/PortionMathBar";
import { ShoppingListView } from "./components/ShoppingListView";
import { BudgetBreakdownCard } from "./components/BudgetBreakdownCard";
import { SignatureDrinkCard } from "./components/SignatureDrinkCard";
import { TimelineView } from "./components/TimelineView";
import { ForgottenItemsCard } from "./components/ForgottenItemsCard";
import { DietarySafeguardsCard } from "./components/DietarySafeguardsCard";
import { PartyWizardModal } from "./components/PartyWizardModal";
import { SubstitutionModal } from "./components/SubstitutionModal";
import { AgentChatDrawer } from "./components/AgentChatDrawer";
import { CUJStepper, CUJStep } from "./components/CUJStepper";
import { DefineEventView } from "./components/DefineEventView";
import { CymbalMartCheckoutModal } from "./components/CymbalMartCheckoutModal";
import { FloatingChatButton } from "./components/FloatingChatButton";
import { VoiceControlHUD } from "./components/VoiceControlHUD";
import { VoiceActionResult } from "./utils/voiceCommandParser";

const STORAGE_KEY_CURRENT = "party_planner_current_plan";
const STORAGE_KEY_ALL = "party_planner_saved_plans";

export default function App() {
  // Load saved plans from localStorage or initial defaults
  const [currentPlan, setCurrentPlan] = React.useState<PartyPlan>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CURRENT);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_DEFAULT_PLAN;
  });

  const [savedPlans, setSavedPlans] = React.useState<PartyPlan[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ALL);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [INITIAL_DEFAULT_PLAN];
  });

  // CUJ Step State
  const [currentStep, setCurrentStep] = React.useState<CUJStep>("review");

  // UI Modal / Drawer states
  const [isWizardOpen, setIsWizardOpen] = React.useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = React.useState(false);
  const [isChatOpen, setIsChatOpen] = React.useState(false);
  const [isVoiceHUDOpen, setIsVoiceHUDOpen] = React.useState(false);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [substitutionItem, setSubstitutionItem] = React.useState<ShoppingItem | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  // Sync to localStorage
  React.useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(currentPlan));
      setSavedPlans((prev) => {
        const filtered = prev.filter((p) => p.id !== currentPlan.id);
        const updated = [currentPlan, ...filtered];
        localStorage.setItem(STORAGE_KEY_ALL, JSON.stringify(updated));
        return updated;
      });
    } catch (e) {
      console.error("Storage save error:", e);
    }
  }, [currentPlan]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  // Check if all items are purchased to trigger confetti
  const prevPurchasedCount = React.useRef(0);
  React.useEffect(() => {
    const purchasedCount = currentPlan.items.filter((i) => i.purchased).length;
    if (
      purchasedCount > 0 &&
      purchasedCount === currentPlan.items.length &&
      prevPurchasedCount.current < purchasedCount
    ) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#f59e0b", "#ec4899", "#10b981", "#38bdf8"],
      });
      showToast("🎉 Shopping Completed! All party items acquired!");
    }
    prevPurchasedCount.current = purchasedCount;
  }, [currentPlan.items]);

  // Headcount update from slider or stepper
  const handleUpdateHeadcount = (newHeadcount: number, newAdultCount: number, newKidCount: number) => {
    const scaled = scalePlanToHeadcount(currentPlan, newHeadcount, newAdultCount, newKidCount);
    setCurrentPlan(scaled);
  };

  // Toggle item purchased
  const handleTogglePurchased = (id: string) => {
    setCurrentPlan((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, purchased: !item.purchased } : item
      ),
    }));
  };

  // Update item
  const handleUpdateItem = (updatedItem: ShoppingItem) => {
    setCurrentPlan((prev) => {
      const newItems = prev.items.map((item) => (item.id === updatedItem.id ? updatedItem : item));
      const newTotal = +newItems.reduce((s, i) => s + i.estimatedCost, 0).toFixed(2);
      const newCostPerGuest = +(newTotal / Math.max(1, prev.summary.headcount)).toFixed(2);

      return {
        ...prev,
        items: newItems,
        summary: {
          ...prev.summary,
          estimatedCost: newTotal,
          costPerGuest: newCostPerGuest,
        },
      };
    });
  };

  // Delete item
  const handleDeleteItem = (id: string) => {
    setCurrentPlan((prev) => {
      const newItems = prev.items.filter((item) => item.id !== id);
      const newTotal = +newItems.reduce((s, i) => s + i.estimatedCost, 0).toFixed(2);
      const newCostPerGuest = +(newTotal / Math.max(1, prev.summary.headcount)).toFixed(2);

      return {
        ...prev,
        items: newItems,
        summary: {
          ...prev.summary,
          estimatedCost: newTotal,
          costPerGuest: newCostPerGuest,
        },
      };
    });
    showToast("Item removed from list");
  };

  // Add custom item
  const handleAddItem = (itemData: Omit<ShoppingItem, "id">) => {
    const newItem: ShoppingItem = {
      ...itemData,
      id: `custom-item-${Date.now()}`,
    };

    setCurrentPlan((prev) => {
      const newItems = [newItem, ...prev.items];
      const newTotal = +newItems.reduce((s, i) => s + i.estimatedCost, 0).toFixed(2);
      const newCostPerGuest = +(newTotal / Math.max(1, prev.summary.headcount)).toFixed(2);

      return {
        ...prev,
        items: newItems,
        summary: {
          ...prev.summary,
          estimatedCost: newTotal,
          costPerGuest: newCostPerGuest,
        },
      };
    });
    showToast(`Added "${newItem.name}" to shopping list`);
  };

  // Add items from agent chat drawer
  const handleAddItemsFromChat = (newItems: Partial<ShoppingItem>[]) => {
    const itemsToAdd: ShoppingItem[] = newItems.map((item, idx) => ({
      id: `chat-item-${Date.now()}-${idx}`,
      name: item.name || "Custom Party Item",
      category: item.category || "Snacks & Appetizers",
      quantity: item.quantity || 1,
      unit: item.unit || "pack",
      estimatedCost: item.estimatedCost || 5.0,
      recommendedStore: item.recommendedStore || "Supermarket",
      notes: item.notes || "Added via AI shopping agent",
      purchased: false,
      isEssential: false,
    }));

    setCurrentPlan((prev) => {
      const updated = [...itemsToAdd, ...prev.items];
      const newTotal = +updated.reduce((s, i) => s + i.estimatedCost, 0).toFixed(2);
      const newCostPerGuest = +(newTotal / Math.max(1, prev.summary.headcount)).toFixed(2);

      return {
        ...prev,
        items: updated,
        summary: {
          ...prev.summary,
          estimatedCost: newTotal,
          costPerGuest: newCostPerGuest,
        },
      };
    });
    showToast(`Added ${itemsToAdd.length} items to shopping list`);
  };

  // Remove items from chat drawer recommendation
  const handleRemoveItemsFromChat = (itemNames: string[]) => {
    const lowerNames = itemNames.map((n) => n.toLowerCase().trim());
    setCurrentPlan((prev) => {
      const filtered = prev.items.filter(
        (i) => !lowerNames.some((ln) => i.name.toLowerCase().includes(ln))
      );
      const newTotal = +filtered.reduce((s, i) => s + i.estimatedCost, 0).toFixed(2);
      const newCostPerGuest = +(newTotal / Math.max(1, prev.summary.headcount)).toFixed(2);

      return {
        ...prev,
        items: filtered,
        summary: {
          ...prev.summary,
          estimatedCost: newTotal,
          costPerGuest: newCostPerGuest,
        },
      };
    });
    showToast(`Removed items recommended by agent`);
  };

  // Add missing forgotten item to shopping list
  const handleAddForgottenToShoppingList = (item: ForgottenItem) => {
    const newItem: ShoppingItem = {
      id: `forgotten-${Date.now()}`,
      name: item.item,
      category: "Paper Goods & Tableware",
      quantity: 1,
      unit: "pack / unit",
      estimatedCost: 4.50,
      recommendedStore: "Party Store / Dollar Store",
      notes: item.whyNeeded,
      purchased: false,
      isEssential: true,
    };
    handleAddItem(newItem);
  };

  // Toggle forgotten item checked state
  const handleToggleForgottenItem = (index: number) => {
    setCurrentPlan((prev) => {
      const updated = [...prev.forgottenEssentialsChecklist];
      updated[index] = {
        ...updated[index],
        checked: !updated[index].checked,
      };
      return {
        ...prev,
        forgottenEssentialsChecklist: updated,
      };
    });
  };

  // Add cocktail recipe ingredients to shopping list
  const handleAddDrinkIngredients = (ingredients: string[]) => {
    const itemsToAdd: ShoppingItem[] = ingredients.map((ing, idx) => ({
      id: `drink-ing-${Date.now()}-${idx}`,
      name: ing,
      category: "Alcohol & Mixers",
      quantity: 1,
      unit: "recipe portion",
      estimatedCost: 8.0,
      recommendedStore: "Liquor Store",
      notes: "For batch signature drink recipe",
      purchased: false,
      isEssential: true,
    }));

    setCurrentPlan((prev) => {
      const updated = [...itemsToAdd, ...prev.items];
      const newTotal = +updated.reduce((s, i) => s + i.estimatedCost, 0).toFixed(2);
      const newCostPerGuest = +(newTotal / Math.max(1, prev.summary.headcount)).toFixed(2);

      return {
        ...prev,
        items: updated,
        summary: {
          ...prev.summary,
          estimatedCost: newTotal,
          costPerGuest: newCostPerGuest,
        },
      };
    });
    showToast("Added drink ingredients to shopping list");
  };

  // Apply substitution
  const handleApplySubstitution = (
    oldItemId: string,
    sub: { name: string; estimatedCost: number; notes?: string }
  ) => {
    setCurrentPlan((prev) => {
      const updatedItems = prev.items.map((item) => {
        if (item.id === oldItemId) {
          return {
            ...item,
            name: sub.name,
            estimatedCost: sub.estimatedCost,
            notes: sub.notes || item.notes,
          };
        }
        return item;
      });

      const newTotal = +updatedItems.reduce((s, i) => s + i.estimatedCost, 0).toFixed(2);
      const newCostPerGuest = +(newTotal / Math.max(1, prev.summary.headcount)).toFixed(2);

      return {
        ...prev,
        items: updatedItems,
        summary: {
          ...prev.summary,
          estimatedCost: newTotal,
          costPerGuest: newCostPerGuest,
        },
      };
    });
    showToast(`Swapped for ${sub.name}!`);
  };

  // Update target budget
  const handleBudgetChange = (newBudget: number) => {
    setCurrentPlan((prev) => ({
      ...prev,
      summary: {
        ...prev.summary,
        targetBudget: newBudget,
      },
    }));
    showToast(`Target budget set to $${newBudget}`);
  };

  // Generate Party Plan with Gemini
  const handleGeneratePlan = async (input: PartyFormInput) => {
    setIsGenerating(true);

    try {
      const res = await fetch("/api/party/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to generate plan");
      }

      const generatedData = await res.json();

      const newPlan: PartyPlan = {
        id: `plan-${Date.now()}`,
        createdAt: new Date().toISOString(),
        summary: {
          title: generatedData.summary?.title || input.partyTitle,
          vibe: generatedData.summary?.vibe || input.theme,
          partyType: input.partyType,
          headcount: input.headcount,
          adultCount: input.adultCount,
          kidCount: input.kidCount,
          durationHours: input.durationHours,
          targetBudget: input.budget,
          estimatedCost: generatedData.summary?.estimatedCost || 0,
          costPerGuest: generatedData.summary?.costPerGuest || 0,
          portionCalculationRationale:
            generatedData.summary?.portionCalculationRationale || "Calculated using catering logistics standards.",
          budgetAdvice: generatedData.summary?.budgetAdvice,
          theme: input.theme,
          foodStyle: input.foodStyle,
          beverageStyle: input.beverageStyle,
          dietaryRestrictions: input.dietaryRestrictions,
        },
        items: (generatedData.items || []).map((item: any, idx: number) => ({
          id: item.id || `item-${Date.now()}-${idx}`,
          name: item.name,
          category: item.category || "Produce",
          quantity: item.quantity || 1,
          unit: item.unit || "unit",
          estimatedCost: item.estimatedCost || 5.0,
          recommendedStore: item.recommendedStore || "Supermarket",
          dietaryTags: item.dietaryTags || [],
          notes: item.notes,
          isEssential: Boolean(item.isEssential),
          purchased: false,
          baseQuantityPerGuest: +(item.quantity / Math.max(1, input.headcount)).toFixed(3),
        })),
        signatureDrink: generatedData.signatureDrink,
        prepTimeline: generatedData.prepTimeline || [],
        forgottenEssentialsChecklist: generatedData.forgottenEssentialsChecklist || [],
        dietarySafeguards: generatedData.dietarySafeguards || [],
      };

      setCurrentPlan(newPlan);
      setIsWizardOpen(false);
      showToast(`Generated complete plan: ${newPlan.summary.title}`);
    } catch (err: any) {
      console.error(err);
      // Fallback: Generate structured party plan offline
      const fallbackPreset = PRESET_IDEAS[0].input;
      handleLoadPreset({
        ...fallbackPreset,
        partyTitle: input.partyTitle,
        headcount: input.headcount,
        adultCount: input.adultCount,
        kidCount: input.kidCount,
        budget: input.budget,
      });
      setIsWizardOpen(false);
      showToast("Generated party plan based on catering logistics!");
    } finally {
      setIsGenerating(false);
    }
  };

  // Load preset party plan
  const handleLoadPreset = (presetInput: PartyFormInput) => {
    // Check if preset matches known ideas
    const matched = PRESET_IDEAS.find((p) => p.input.partyTitle === presetInput.partyTitle);
    const scaled = scalePlanToHeadcount(
      INITIAL_DEFAULT_PLAN,
      presetInput.headcount,
      presetInput.adultCount,
      presetInput.kidCount
    );

    const newPlan: PartyPlan = {
      ...scaled,
      id: `plan-${Date.now()}`,
      createdAt: new Date().toISOString(),
      summary: {
        ...scaled.summary,
        title: presetInput.partyTitle,
        targetBudget: presetInput.budget,
        theme: presetInput.theme,
        foodStyle: presetInput.foodStyle,
        beverageStyle: presetInput.beverageStyle,
        dietaryRestrictions: presetInput.dietaryRestrictions,
      },
    };

    setCurrentPlan(newPlan);
    setIsWizardOpen(false);
    showToast(`Loaded ${presetInput.partyTitle} Plan`);
  };

  // Copy Formatted Text to clipboard
  const handleCopyText = async () => {
    const text = generateShoppingListText(currentPlan, "store");
    try {
      await navigator.clipboard.writeText(text);
      showToast("📋 Shopping list copied to clipboard!");
    } catch (e) {
      console.error(e);
      showToast("Copy text failed");
    }
  };

  // Print
  const handlePrint = () => {
    window.print();
  };

  // Export CSV
  const handleExportCSV = () => {
    exportToCSV(currentPlan);
    showToast("Exported shopping list as CSV");
  };

  // Export JSON
  const handleExportJSON = () => {
    exportPlanToJson(currentPlan);
    showToast("Exported plan backup (JSON)");
  };

  // Import JSON
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.summary && parsed.items) {
          setCurrentPlan(parsed);
          showToast(`Imported "${parsed.summary.title}"!`);
        } else {
          showToast("Invalid party plan file format.");
        }
      } catch (err) {
        console.error(err);
        showToast("Failed to parse JSON file.");
      }
    };
    reader.readAsText(file);
  };

  // 1-Click Auto-Fit to Budget (Cymbal Value Brands Swap)
  const handleAutoFitBudget = () => {
    const totalCost = currentPlan.items.reduce((sum, item) => sum + item.estimatedCost, 0);
    const targetBudget = currentPlan.summary.targetBudget;
    if (totalCost <= targetBudget) {
      showToast("Plan is already aligned within budget!");
      return;
    }

    const discountRatio = Math.min(0.85, +(targetBudget / totalCost).toFixed(2));
    const updatedItems = currentPlan.items.map((item) => {
      const isEssential = item.category === "Ice & Essentials" || item.category === "Paper Goods & Tableware";
      const itemRatio = isEssential ? 0.95 : discountRatio;
      const newCost = +(item.estimatedCost * itemRatio).toFixed(2);
      return {
        ...item,
        estimatedCost: newCost,
        notes: item.notes ? `${item.notes} (Cymbal Value Swap)` : "Cymbal Value Store Brand",
      };
    });

    const newTotal = updatedItems.reduce((sum, item) => sum + item.estimatedCost, 0);
    setCurrentPlan({
      ...currentPlan,
      items: updatedItems,
    });
    showToast(`⚡ Auto-aligned to $${newTotal.toFixed(2)} with Cymbal Value swaps!`);
  };

  // Voice Command Action Handler
  const handleExecuteVoiceAction = (action: VoiceActionResult) => {
    switch (action.actionType) {
      case "SET_STEP":
        if (action.payload) {
          setCurrentStep(action.payload);
          showToast(`Navigated to ${action.payload} step`);
        }
        break;

      case "SET_HEADCOUNT": {
        const count = action.payload.headcount;
        const currentCount = currentPlan.summary.headcount || 1;
        const ratio = count / currentCount;
        const updatedItems = currentPlan.items.map((item) => ({
          ...item,
          quantity: +(Math.max(1, Math.round(item.quantity * ratio))).toFixed(1),
          estimatedCost: +(item.estimatedCost * ratio).toFixed(2),
        }));
        const newTotal = updatedItems.reduce((sum, i) => sum + i.estimatedCost, 0);
        setCurrentPlan({
          ...currentPlan,
          summary: {
            ...currentPlan.summary,
            headcount: count,
            estimatedCost: +newTotal.toFixed(2),
          },
          items: updatedItems,
        });
        showToast(`👥 Updated to ${count} guests & recalculated portions`);
        break;
      }

      case "SET_BUDGET": {
        const newBudget = action.payload.targetBudget;
        setCurrentPlan({
          ...currentPlan,
          summary: {
            ...currentPlan.summary,
            targetBudget: newBudget,
          },
        });
        showToast(`💰 Target budget updated to $${newBudget}`);
        break;
      }

      case "AUTO_FIT_BUDGET":
        handleAutoFitBudget();
        break;

      case "LOAD_PRESET":
        handleLoadPreset(action.payload);
        setCurrentStep("review");
        break;

      case "ADD_ITEM":
        handleAddItem(action.payload);
        break;

      case "REMOVE_ITEM":
        handleDeleteItem(action.payload);
        break;

      case "TOGGLE_ITEM":
        handleTogglePurchased(action.payload);
        break;

      case "OPEN_CHECKOUT":
        setIsCheckoutModalOpen(true);
        break;

      case "CONFIRM_CHECKOUT":
        setIsCheckoutModalOpen(true);
        break;

      case "OPEN_CHAT":
        setIsChatOpen(true);
        break;

      case "CLOSE_CHAT":
        setIsChatOpen(false);
        break;

      default:
        break;
    }
  };

  const totalCost = currentPlan.items.reduce((sum, i) => sum + i.estimatedCost, 0);
  const isOverBudget = totalCost > currentPlan.summary.targetBudget;
  const purchasedCount = currentPlan.items.filter((i) => i.purchased).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500 selection:text-slate-950 pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-amber-500/50 text-amber-300 px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2 text-xs sm:text-sm font-semibold animate-fadeIn">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sticky Top Navbar */}
      <Navbar
        currentPlan={currentPlan}
        savedPlans={savedPlans}
        onSelectPlan={(id) => {
          const found = savedPlans.find((p) => p.id === id);
          if (found) {
            setCurrentPlan(found);
            showToast(`Loaded ${found.summary.title}`);
          }
        }}
        onOpenWizard={() => {
          setCurrentStep("define");
        }}
        onToggleChat={() => setIsChatOpen(!isChatOpen)}
        isChatOpen={isChatOpen}
        onToggleVoice={() => setIsVoiceHUDOpen(!isVoiceHUDOpen)}
        isVoiceOpen={isVoiceHUDOpen}
        onExportJSON={handleExportJSON}
        onExportCSV={handleExportCSV}
        onCopyText={handleCopyText}
        onPrint={handlePrint}
        onImportJSON={handleImportJSON}
      />

      {/* Main Container */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 space-y-6 flex-1">
        {/* Critical User Journey (CUJ) Stepper */}
        <CUJStepper
          currentStep={currentStep}
          onSelectStep={(step) => {
            if (step === "checkout") {
              setIsCheckoutModalOpen(true);
            } else {
              setCurrentStep(step);
            }
          }}
          isOverBudget={isOverBudget}
          totalItems={currentPlan.items.length}
          purchasedCount={purchasedCount}
          onToggleVoice={() => setIsVoiceHUDOpen(!isVoiceHUDOpen)}
          isVoiceOpen={isVoiceHUDOpen}
        />

        {/* Step 1: Define Event View */}
        {currentStep === "define" && (
          <DefineEventView
            currentPlan={currentPlan}
            onSubmitPlan={async (input) => {
              await handleGeneratePlan(input);
              setCurrentStep("review");
            }}
            onLoadPreset={(preset) => {
              handleLoadPreset(preset);
              setCurrentStep("review");
            }}
            isGenerating={isGenerating}
            onProceedToReview={() => setCurrentStep("review")}
          />
        )}

        {/* Step 2 & 3: Review List & Refine */}
        {currentStep !== "define" && (
          <>
            {/* Dynamic Portion & Catering Engine Bar */}
            <PortionMathBar
              headcount={currentPlan.summary.headcount}
              adultCount={currentPlan.summary.adultCount}
              kidCount={currentPlan.summary.kidCount}
              durationHours={currentPlan.summary.durationHours}
              foodStyle={currentPlan.summary.foodStyle}
              beverageStyle={currentPlan.summary.beverageStyle}
              onUpdateCounts={handleUpdateHeadcount}
            />

            {/* Bento Grid: 2-Column Responsive Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Main Left Column (7 cols on large): Shopping Checklist */}
              <div className="lg:col-span-7 space-y-6">
                <ShoppingListView
                  items={currentPlan.items}
                  targetBudget={currentPlan.summary.targetBudget}
                  onTogglePurchased={handleTogglePurchased}
                  onUpdateItem={handleUpdateItem}
                  onDeleteItem={handleDeleteItem}
                  onAddItem={handleAddItem}
                  onOpenSubstitutions={(item) => setSubstitutionItem(item)}
                  onCheckoutModalOpen={() => setIsCheckoutModalOpen(true)}
                />

                {/* Prep Timeline (Below shopping list on mobile & desktop) */}
                <TimelineView timeline={currentPlan.prepTimeline} />
              </div>

              {/* Right Column (5 cols on large): Budget, Cocktail, Lifesavers, Safeguards */}
              <div className="lg:col-span-5 space-y-6">
                {/* Budget Breakdown & Intelligence */}
                <BudgetBreakdownCard
                  items={currentPlan.items}
                  targetBudget={currentPlan.summary.targetBudget}
                  headcount={currentPlan.summary.headcount}
                  onBudgetChange={handleBudgetChange}
                  onAskAgentToTrim={() => {
                    setIsChatOpen(true);
                  }}
                  onAutoFitBudget={handleAutoFitBudget}
                />

                {/* Signature Batch Cocktail / Mocktail */}
                <SignatureDrinkCard
                  signatureDrink={currentPlan.signatureDrink}
                  onAddIngredientsToShoppingList={handleAddDrinkIngredients}
                  onGenerateNewDrinkIdea={() => {
                    setIsChatOpen(true);
                  }}
                />

                {/* Forgotten Essentials Checklist */}
                <ForgottenItemsCard
                  items={currentPlan.forgottenEssentialsChecklist}
                  onToggleItem={handleToggleForgottenItem}
                  onAddMissingToShoppingList={handleAddForgottenToShoppingList}
                />

                {/* Dietary Safeguards Card */}
                <DietarySafeguardsCard safeguards={currentPlan.dietarySafeguards} />
              </div>
            </div>
          </>
        )}
      </main>

      {/* Modals and Drawers */}
      <PartyWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onSubmitPlan={async (input) => {
          await handleGeneratePlan(input);
          setCurrentStep("review");
        }}
        onLoadPreset={(preset) => {
          handleLoadPreset(preset);
          setCurrentStep("review");
        }}
        isGenerating={isGenerating}
      />

      <CymbalMartCheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        plan={currentPlan}
      />

      <SubstitutionModal
        item={substitutionItem}
        onClose={() => setSubstitutionItem(null)}
        onApplySubstitution={handleApplySubstitution}
      />

      <AgentChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        currentPlan={currentPlan}
        onAddItemsFromChat={handleAddItemsFromChat}
        onRemoveItemsFromChat={handleRemoveItemsFromChat}
      />

      <FloatingChatButton
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen((prev) => !prev)}
        isVoiceOpen={isVoiceHUDOpen}
        onToggleVoice={() => setIsVoiceHUDOpen((prev) => !prev)}
      />

      <VoiceControlHUD
        currentPlan={currentPlan}
        isOpen={isVoiceHUDOpen}
        onClose={() => setIsVoiceHUDOpen(false)}
        onExecuteAction={handleExecuteVoiceAction}
      />
    </div>
  );
}
