import { PartyPlan, ShoppingItem, PartyFormInput } from "../types";
import { PRESET_IDEAS } from "../data/presets";

export interface VoiceActionResult {
  actionType:
    | "SET_STEP"
    | "SET_HEADCOUNT"
    | "SET_BUDGET"
    | "AUTO_FIT_BUDGET"
    | "LOAD_PRESET"
    | "ADD_ITEM"
    | "REMOVE_ITEM"
    | "TOGGLE_ITEM"
    | "OPEN_CHECKOUT"
    | "CONFIRM_CHECKOUT"
    | "OPEN_CHAT"
    | "CLOSE_CHAT"
    | "GENERATE_PLAN"
    | "GENERAL_ASSISTANCE"
    | "UNKNOWN";
  payload?: any;
  feedbackText: string;
}

// Speak voice feedback back to customer using Web Speech API
export function speakVoiceFeedback(text: string, enabled: boolean = true) {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel(); // cancel previous utterance
    const cleanText = text.replace(/[*_#`•]/g, ""); // strip markdown
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    
    // Pick friendly English voice if available
    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find(
      (v) => v.lang.startsWith("en") && (v.name.includes("Natural") || v.name.includes("Google") || v.name.includes("Samantha"))
    );
    if (naturalVoice) {
      utterance.voice = naturalVoice;
    }
    window.speechSynthesis.speak(utterance);
  } catch (e) {
    console.warn("Speech synthesis error:", e);
  }
}

// Parse natural language voice utterance into structured party planner actions
export function parseVoiceCommand(
  rawTranscript: string,
  currentPlan: PartyPlan
): VoiceActionResult {
  const transcript = rawTranscript.trim().toLowerCase();

  // 1. Checkout Commands
  if (
    transcript.includes("checkout") ||
    transcript.includes("check out") ||
    transcript.includes("place order") ||
    transcript.includes("buy items") ||
    transcript.includes("order items")
  ) {
    if (transcript.includes("confirm") || transcript.includes("place") || transcript.includes("finalize")) {
      return {
        actionType: "CONFIRM_CHECKOUT",
        feedbackText: "Finalizing and placing your CymbalMart order now!",
      };
    }
    return {
      actionType: "OPEN_CHECKOUT",
      feedbackText: "Opening 1-Click CymbalMart Checkout for your party cart.",
    };
  }

  // 2. Stepper / Navigation Commands
  if (transcript.includes("define event") || transcript.includes("party setup") || transcript.includes("start over") || transcript.includes("new party")) {
    return {
      actionType: "SET_STEP",
      payload: "define",
      feedbackText: "Switched to Define Event view.",
    };
  }
  if (
    transcript.includes("review list") ||
    transcript.includes("shopping list") ||
    transcript.includes("show list") ||
    transcript.includes("go to list")
  ) {
    return {
      actionType: "SET_STEP",
      payload: "review",
      feedbackText: "Navigating to your CymbalMart Shopping List.",
    };
  }

  // 3. Auto-Fit Budget Command
  if (
    transcript.includes("auto fit") ||
    transcript.includes("auto-fit") ||
    transcript.includes("align budget") ||
    transcript.includes("trim budget") ||
    transcript.includes("store brand swap") ||
    transcript.includes("fit to budget") ||
    transcript.includes("save money") ||
    transcript.includes("cut cost")
  ) {
    return {
      actionType: "AUTO_FIT_BUDGET",
      feedbackText: "Auto-aligning your cart to target budget with Cymbal Value store brands.",
    };
  }

  // 4. Headcount adjustments
  // e.g., "set guests to 25", "25 guests", "change guest count to 30", "15 people"
  const guestMatch = transcript.match(/(?:set\s+)?(?:guests?|people|attendees|headcount)(?:\s+to|\s+count)?\s*(\d+)/i) ||
                     transcript.match(/(\d+)\s*(?:guests?|people|attendees)/i);
  if (guestMatch) {
    const count = parseInt(guestMatch[1], 10);
    if (!isNaN(count) && count > 0 && count <= 500) {
      return {
        actionType: "SET_HEADCOUNT",
        payload: { headcount: count },
        feedbackText: `Updated headcount to ${count} guests. Recalculated all food, ice, and beverage portions.`,
      };
    }
  }

  // 5. Budget adjustments
  // e.g., "set budget to 300", "budget 250 dollars", "target budget 400"
  const budgetMatch = transcript.match(/(?:set\s+)?budget(?:\s+to)?\s*\$?(\d+)/i) ||
                      transcript.match(/\$?(\d+)\s*(?:dollars|dollar budget)/i);
  if (budgetMatch) {
    const budget = parseInt(budgetMatch[1], 10);
    if (!isNaN(budget) && budget > 0) {
      return {
        actionType: "SET_BUDGET",
        payload: { targetBudget: budget },
        feedbackText: `Set party target budget to $${budget}.`,
      };
    }
  }

  // 6. Presets Loading
  // e.g., "load taco preset", "backyard bbq", "cocktail party", "pizza bash", "luau", "birthday"
  for (const preset of PRESET_IDEAS) {
    const titleLower = preset.input.partyTitle.toLowerCase();
    const nameLower = preset.name.toLowerCase();
    const themeLower = preset.input.theme.toLowerCase();
    if (
      transcript.includes(titleLower) ||
      transcript.includes(nameLower) ||
      transcript.includes(themeLower) ||
      (preset.id.includes("taco") && transcript.includes("taco")) ||
      (preset.id.includes("bbq") && (transcript.includes("bbq") || transcript.includes("barbecue"))) ||
      (preset.id.includes("cocktail") && transcript.includes("cocktail")) ||
      (preset.id.includes("pizza") && transcript.includes("pizza")) ||
      (preset.id.includes("luau") && transcript.includes("luau")) ||
      (preset.id.includes("carnival") && (transcript.includes("carnival") || transcript.includes("birthday")))
    ) {
      return {
        actionType: "LOAD_PRESET",
        payload: preset.input,
        feedbackText: `Loaded the ${preset.name} preset with custom items, timeline, and portion calculations.`,
      };
    }
  }

  // 7. Add item via voice
  // e.g. "add 3 bags of tortilla chips", "add 5 pounds of ice", "add guacamole"
  const addMatch = transcript.match(/^add\s+(?:(\d+(?:\.\d+)?)\s+)?(?:(bags?|pack|packs?|lbs?|pounds?|bottles?|boxes?|cans?|jars?|loaves|bunches)\s+of\s+)?(.+)/i);
  if (addMatch) {
    const qty = addMatch[1] ? parseFloat(addMatch[1]) : 1;
    const unit = addMatch[2] || "pack";
    let itemName = addMatch[3].trim();
    // remove trailing filler words
    itemName = itemName.replace(/\s+to (?:the )?(?:cart|list|shopping list)$/i, "");

    // Capitalize first letter
    const formattedName = itemName.charAt(0).toUpperCase() + itemName.slice(1);
    const estimatedCost = +(qty * 4.49).toFixed(2);

    return {
      actionType: "ADD_ITEM",
      payload: {
        name: formattedName,
        category: "Produce",
        recommendedStore: "Supermarket",
        quantity: qty,
        unit: unit,
        estimatedCost: estimatedCost,
        purchased: false,
      },
      feedbackText: `Added ${qty} ${unit} of ${formattedName} (~$${estimatedCost}) to your shopping list.`,
    };
  }

  // 8. Delete / Remove item via voice
  // e.g. "remove napkins", "delete cheese", "remove item salsa"
  const removeMatch = transcript.match(/(?:remove|delete|drop)\s+(?:item\s+)?(.+)/i);
  if (removeMatch) {
    const targetName = removeMatch[1].trim();
    // Find closest matching item
    const foundItem = currentPlan.items.find((i) =>
      i.name.toLowerCase().includes(targetName.toLowerCase())
    );
    if (foundItem) {
      return {
        actionType: "REMOVE_ITEM",
        payload: foundItem.id,
        feedbackText: `Removed ${foundItem.name} from your shopping list and updated budget total.`,
      };
    }
  }

  // 9. Check / Uncheck item via voice
  // e.g. "check off avocados", "mark limes as purchased", "bought tortilla chips"
  const checkMatch = transcript.match(/(?:check off|mark|check|bought|got)\s+(.+)/i);
  if (checkMatch) {
    const targetName = checkMatch[1].trim();
    const foundItem = currentPlan.items.find((i) =>
      i.name.toLowerCase().includes(targetName.toLowerCase())
    );
    if (foundItem) {
      return {
        actionType: "TOGGLE_ITEM",
        payload: foundItem.id,
        feedbackText: `Marked ${foundItem.name} as purchased.`,
      };
    }
  }

  // 10. Assistant & Chat Voice Control
  if (
    transcript.includes("open assistant") ||
    transcript.includes("open chat") ||
    transcript.includes("ask assistant") ||
    transcript.includes("cymbalmart assistant")
  ) {
    return {
      actionType: "OPEN_CHAT",
      feedbackText: "Opening CymbalMart Assistant for voice concierge.",
    };
  }
  if (transcript.includes("close assistant") || transcript.includes("close chat") || transcript.includes("hide assistant")) {
    return {
      actionType: "CLOSE_CHAT",
      feedbackText: "Closed CymbalMart Assistant.",
    };
  }

  // Fallback / General intent
  return {
    actionType: "GENERAL_ASSISTANCE",
    feedbackText: `I heard: "${rawTranscript}". Try commands like "Add 5 lbs ice", "Set guests to 20", "Auto-fit budget", or "Checkout".`,
  };
}
