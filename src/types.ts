export type CategoryType =
  | "Produce"
  | "Meat & Seafood"
  | "Bakery & Breads"
  | "Pantry & Sauces"
  | "Dairy & Deli"
  | "Snacks & Appetizers"
  | "Beverages (Non-Alc)"
  | "Alcohol & Mixers"
  | "Paper Goods & Tableware"
  | "Decor & Atmosphere"
  | "Ice & Essentials"
  | "Other";

export type StoreType =
  | "Supermarket"
  | "Wholesale Club"
  | "Liquor Store"
  | "Party Store / Dollar Store"
  | "Specialty / Bakery"
  | "Any Store";

export interface ShoppingItem {
  id: string;
  name: string;
  category: CategoryType;
  quantity: number;
  unit: string;
  estimatedCost: number;
  recommendedStore: StoreType;
  dietaryTags?: string[];
  notes?: string;
  isEssential?: boolean;
  purchased?: boolean;
  baseQuantityPerGuest?: number; // for dynamic scaling
}

export interface SignatureDrink {
  name: string;
  description: string;
  isAlcoholic: boolean;
  batchServings: number;
  recipeIngredients: string[];
  instructions: string;
  mocktailAlternative?: string;
}

export interface PrepTimelineStep {
  timeframe: string;
  tasks: string[];
}

export interface ForgottenItem {
  item: string;
  whyNeeded: string;
  checked?: boolean;
}

export interface DietarySafeguard {
  diet: string;
  dedicatedItems: string[];
  advice: string;
}

export interface PartySummary {
  title: string;
  vibe: string;
  partyType?: string;
  headcount: number;
  adultCount: number;
  kidCount: number;
  durationHours: number;
  targetBudget: number;
  estimatedCost: number;
  costPerGuest: number;
  portionCalculationRationale: string;
  budgetAdvice?: string;
  theme?: string;
  foodStyle?: string;
  beverageStyle?: string;
  dietaryRestrictions?: string[];
}

export interface PartyPlan {
  id: string;
  createdAt: string;
  summary: PartySummary;
  items: ShoppingItem[];
  signatureDrink?: SignatureDrink;
  prepTimeline: PrepTimelineStep[];
  forgottenEssentialsChecklist: ForgottenItem[];
  dietarySafeguards?: DietarySafeguard[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  suggestedItems?: Partial<ShoppingItem>[];
  itemsToRemove?: string[];
  budgetTip?: string;
}

export interface PartyFormInput {
  partyTitle: string;
  partyType: string;
  headcount: number;
  adultCount: number;
  kidCount: number;
  durationHours: number;
  budget: number;
  theme: string;
  foodStyle: string;
  beverageStyle: string;
  dietaryRestrictions: string[];
  customNotes: string;
}
