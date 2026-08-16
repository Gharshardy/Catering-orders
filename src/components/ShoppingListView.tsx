import React from "react";
import {
  Search,
  Plus,
  Trash2,
  Sparkles,
  ShoppingBag,
  Store,
  Tag,
  Check,
  Edit2,
  DollarSign,
  AlertCircle,
  HelpCircle,
  X,
  Save,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Percent
} from "lucide-react";
import { ShoppingItem, CategoryType, StoreType } from "../types";

interface ShoppingListViewProps {
  items: ShoppingItem[];
  targetBudget?: number;
  onTogglePurchased: (id: string) => void;
  onUpdateItem: (item: ShoppingItem) => void;
  onDeleteItem: (id: string) => void;
  onAddItem: (item: Omit<ShoppingItem, "id">) => void;
  onOpenSubstitutions: (item: ShoppingItem) => void;
  onCheckoutModalOpen?: () => void;
}

const CATEGORIES: CategoryType[] = [
  "Produce",
  "Meat & Seafood",
  "Bakery & Breads",
  "Pantry & Sauces",
  "Dairy & Deli",
  "Snacks & Appetizers",
  "Beverages (Non-Alc)",
  "Alcohol & Mixers",
  "Paper Goods & Tableware",
  "Decor & Atmosphere",
  "Ice & Essentials",
  "Other",
];

const STORES: StoreType[] = [
  "Supermarket",
  "Wholesale Club",
  "Liquor Store",
  "Party Store / Dollar Store",
  "Specialty / Bakery",
  "Any Store",
];

const DIETARY_OPTIONS = [
  "Gluten-Free",
  "Vegetarian",
  "Vegan",
  "Nut-Free",
  "Dairy-Free",
  "Halal",
  "Kosher",
  "Keto",
];

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({
  items,
  targetBudget = 0,
  onTogglePurchased,
  onUpdateItem,
  onDeleteItem,
  onAddItem,
  onOpenSubstitutions,
  onCheckoutModalOpen,
}) => {
  const [groupBy, setGroupBy] = React.useState<"store" | "category">("store");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedFilter, setSelectedFilter] = React.useState<string>("All");
  const [selectedDietTag, setSelectedDietTag] = React.useState<string>("All");
  const [isShopMode, setIsShopMode] = React.useState(false);
  const [showAddForm, setShowAddForm] = React.useState(false);

  // Editing state for full inline item editor
  const [editingItemId, setEditingItemId] = React.useState<string | null>(null);
  const [editForm, setEditForm] = React.useState<{
    name: string;
    category: CategoryType;
    recommendedStore: StoreType;
    quantity: number;
    unit: string;
    unitPrice: number;
    totalCost: number;
    notes: string;
    isEssential: boolean;
    dietaryTags: string[];
  }>({
    name: "",
    category: "Produce",
    recommendedStore: "Supermarket",
    quantity: 1,
    unit: "pack",
    unitPrice: 5.0,
    totalCost: 5.0,
    notes: "",
    isEssential: false,
    dietaryTags: [],
  });

  // Quick price editing modal/popover state
  const [quickPriceEditId, setQuickPriceEditId] = React.useState<string | null>(null);
  const [quickPriceValue, setQuickPriceValue] = React.useState<string>("");

  // New Item State
  const [newItemName, setNewItemName] = React.useState("");
  const [newItemCategory, setNewItemCategory] = React.useState<CategoryType>("Produce");
  const [newItemStore, setNewItemStore] = React.useState<StoreType>("Supermarket");
  const [newItemQty, setNewItemQty] = React.useState(1);
  const [newItemUnit, setNewItemUnit] = React.useState("pack");
  const [newItemUnitPrice, setNewItemUnitPrice] = React.useState(4.99);
  const [newItemCost, setNewItemCost] = React.useState(4.99);
  const [newItemNotes, setNewItemNotes] = React.useState("");
  const [newItemDietTags, setNewItemDietTags] = React.useState<string[]>([]);
  const [newItemIsEssential, setNewItemIsEssential] = React.useState(false);

  // Calculate live total of all items in cart
  const currentTotalCost = React.useMemo(() => {
    return +items.reduce((sum, item) => sum + item.estimatedCost, 0).toFixed(2);
  }, [items]);

  const budgetDifference = +(targetBudget - currentTotalCost).toFixed(2);
  const isOverBudget = budgetDifference < 0;

  // Extract all available dietary tags in items
  const allDietTags = React.useMemo(() => {
    const tags = new Set<string>();
    items.forEach((item) => {
      item.dietaryTags?.forEach((t) => tags.add(t));
    });
    return Array.from(tags);
  }, [items]);

  // Filter items
  const filteredItems = React.useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.recommendedStore.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategoryOrStore =
        selectedFilter === "All" ||
        (groupBy === "store" ? item.recommendedStore === selectedFilter : item.category === selectedFilter);

      const matchesDiet =
        selectedDietTag === "All" ||
        (item.dietaryTags && item.dietaryTags.includes(selectedDietTag));

      return matchesSearch && matchesCategoryOrStore && matchesDiet;
    });
  }, [items, searchQuery, selectedFilter, selectedDietTag, groupBy]);

  // Group items by store or category
  const groupedData = React.useMemo(() => {
    const map = new Map<string, ShoppingItem[]>();
    filteredItems.forEach((item) => {
      const key = groupBy === "store" ? item.recommendedStore : item.category;
      const list = map.get(key) || [];
      list.push(item);
      map.set(key, list);
    });
    return Array.from(map.entries());
  }, [filteredItems, groupBy]);

  // Start editing an item
  const handleStartEdit = (item: ShoppingItem) => {
    const unitPrice = item.quantity > 0 ? +(item.estimatedCost / item.quantity).toFixed(2) : item.estimatedCost;
    setEditForm({
      name: item.name,
      category: item.category,
      recommendedStore: item.recommendedStore,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: unitPrice,
      totalCost: item.estimatedCost,
      notes: item.notes || "",
      isEssential: Boolean(item.isEssential),
      dietaryTags: item.dietaryTags || [],
    });
    setEditingItemId(item.id);
  };

  // Save edited item (automatically recalculates budget in state)
  const handleSaveEdit = (itemId: string) => {
    const origItem = items.find((i) => i.id === itemId);
    if (!origItem) return;

    const updatedItem: ShoppingItem = {
      ...origItem,
      name: editForm.name.trim() || origItem.name,
      category: editForm.category,
      recommendedStore: editForm.recommendedStore,
      quantity: Math.max(0.1, editForm.quantity),
      unit: editForm.unit.trim() || origItem.unit,
      estimatedCost: Math.max(0, +editForm.totalCost.toFixed(2)),
      notes: editForm.notes.trim() || undefined,
      isEssential: editForm.isEssential,
      dietaryTags: editForm.dietaryTags,
    };

    onUpdateItem(updatedItem);
    setEditingItemId(null);
  };

  // Handle quantity changes in stepper (+ / -) with automatic cost recalculation
  const handleQuantityDelta = (item: ShoppingItem, delta: number) => {
    const currentQty = Math.max(0.1, item.quantity);
    const unitPrice = item.estimatedCost / currentQty;
    const newQty = Math.max(0.5, +(currentQty + delta).toFixed(1));
    const newCost = +(unitPrice * newQty).toFixed(2);

    onUpdateItem({
      ...item,
      quantity: newQty,
      estimatedCost: newCost,
    });
  };

  // Direct quick price edit save
  const handleSaveQuickPrice = (item: ShoppingItem) => {
    const newPrice = parseFloat(quickPriceValue);
    if (!isNaN(newPrice) && newPrice >= 0) {
      onUpdateItem({
        ...item,
        estimatedCost: +newPrice.toFixed(2),
      });
    }
    setQuickPriceEditId(null);
  };

  // Handle new item submission
  const handleAddNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    onAddItem({
      name: newItemName.trim(),
      category: newItemCategory,
      recommendedStore: newItemStore,
      quantity: Math.max(0.1, newItemQty),
      unit: newItemUnit,
      estimatedCost: Math.max(0, +newItemCost.toFixed(2)),
      notes: newItemNotes.trim() || undefined,
      purchased: false,
      isEssential: newItemIsEssential,
      dietaryTags: newItemDietTags.length > 0 ? newItemDietTags : undefined,
    });

    setNewItemName("");
    setNewItemNotes("");
    setNewItemDietTags([]);
    setShowAddForm(false);
  };

  const handleTogglePurchasedAll = (markAs: boolean) => {
    items.forEach((item) => {
      if (item.purchased !== markAs) {
        onTogglePurchased(item.id);
      }
    });
  };

  return (
    <div
      className={`bg-slate-900 rounded-2xl border border-slate-800 p-4 sm:p-6 shadow-xl ${
        isShopMode ? "ring-2 ring-emerald-500/50" : ""
      }`}
    >
      {/* Top Controls Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <ShoppingBag className="w-5 h-5" />
            </span>
            <h3 className="text-lg font-bold text-slate-100">
              {isShopMode ? "🛒 Live In-Store Shopping Mode" : "Interactive Shopping List"}
            </h3>
            <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full border border-slate-700 font-medium">
              {items.length} items
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Update quantities, prices, or store brands. All budget totals & portion allocations recalculate automatically in real time.
          </p>
        </div>

        {/* Action / View Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Group By Buttons */}
          <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs font-semibold">
            <button
              onClick={() => {
                setGroupBy("store");
                setSelectedFilter("All");
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition ${
                groupBy === "store"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>By Store</span>
            </button>
            <button
              onClick={() => {
                setGroupBy("category");
                setSelectedFilter("All");
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition ${
                groupBy === "category"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>By Category</span>
            </button>
          </div>

          {/* Shop Mode Toggle */}
          <button
            onClick={() => setIsShopMode(!isShopMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
              isShopMode
                ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/20 font-bold"
                : "bg-slate-800 text-slate-300 border-slate-700 hover:text-white"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isShopMode ? "Exit Shop Mode" : "Aisle Mode"}</span>
          </button>

          {/* Add Item Button */}
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Item</span>
          </button>

          {/* 1-Click CymbalMart Checkout */}
          {onCheckoutModalOpen && (
            <button
              onClick={onCheckoutModalOpen}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/25 transition active:scale-95 animate-pulse hover:animate-none"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>1-Click Checkout</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Automatic Budget Recalculation Alert Banner */}
      <div className="mt-3 p-3 bg-slate-850 rounded-xl border border-slate-750 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300">
            <DollarSign className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-300">Live Calculated Total:</span>
              <span className="text-sm font-black text-amber-300">${currentTotalCost.toFixed(2)}</span>
              {targetBudget > 0 && (
                <span className="text-xs text-slate-400">
                  of ${targetBudget.toFixed(2)} target
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              ⚡ Budget totals, per-guest averages, and category metrics sync instantly upon every change.
            </p>
          </div>
        </div>

        {targetBudget > 0 && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            {isOverBudget ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2.5 py-1 rounded-lg">
                <TrendingUp className="w-3.5 h-3.5" />
                Over Budget: +${Math.abs(budgetDifference).toFixed(2)}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
                <TrendingDown className="w-3.5 h-3.5" />
                Under Budget: ${budgetDifference.toFixed(2)} remaining
              </span>
            )}
          </div>
        )}
      </div>

      {/* Add Custom Item Expandable Panel */}
      {showAddForm && (
        <form
          onSubmit={handleAddNewItem}
          className="mt-4 p-4 bg-slate-850 rounded-2xl border border-amber-500/30 shadow-lg space-y-3"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-amber-300 flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Add Custom Grocery or Party Item
            </h4>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div className="md:col-span-2">
              <label className="block text-[11px] text-slate-400 mb-1">Item / Brand Name *</label>
              <input
                type="text"
                placeholder="e.g. Cymbal Fresh Avocados (4ct bag)"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                required
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Category</label>
              <select
                value={newItemCategory}
                onChange={(e) => setNewItemCategory(e.target.value as CategoryType)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-white focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Store Department</label>
              <select
                value={newItemStore}
                onChange={(e) => setNewItemStore(e.target.value as StoreType)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-white focus:outline-none"
              >
                {STORES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Quantity</label>
              <input
                type="number"
                min="0.1"
                step="0.5"
                value={newItemQty}
                onChange={(e) => {
                  const q = parseFloat(e.target.value) || 1;
                  setNewItemQty(q);
                  setNewItemCost(+(q * newItemUnitPrice).toFixed(2));
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Package Unit</label>
              <input
                type="text"
                placeholder="pack, lbs, bottle, box"
                value={newItemUnit}
                onChange={(e) => setNewItemUnit(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Unit Price ($)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={newItemUnitPrice}
                onChange={(e) => {
                  const p = parseFloat(e.target.value) || 0;
                  setNewItemUnitPrice(p);
                  setNewItemCost(+(newItemQty * p).toFixed(2));
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Total Estimated Cost ($)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={newItemCost}
                onChange={(e) => {
                  const c = parseFloat(e.target.value) || 0;
                  setNewItemCost(c);
                  if (newItemQty > 0) {
                    setNewItemUnitPrice(+(c / newItemQty).toFixed(2));
                  }
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-amber-300 font-bold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Dietary Tags & Safety (Optional)</label>
            <div className="flex flex-wrap gap-2">
              {DIETARY_OPTIONS.map((tag) => (
                <button
                  type="button"
                  key={tag}
                  onClick={() => {
                    setNewItemDietTags((prev) =>
                      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                    );
                  }}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition ${
                    newItemDietTags.includes(tag)
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50"
                      : "bg-slate-900 text-slate-400 border-slate-700 hover:text-white"
                  }`}
                >
                  {newItemDietTags.includes(tag) ? "✓ " : "+ "}
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-800">
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={newItemIsEssential}
                onChange={(e) => setNewItemIsEssential(e.target.checked)}
                className="rounded text-amber-500 focus:ring-0"
              />
              <span>Mark as Essential (Cannot be trimmed during auto-budget fit)</span>
            </label>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow transition"
              >
                Add & Recalculate Total
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter and Search Bar */}
      <div className="py-3 space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search items, ingredients, stores, or dietary tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-400 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick Checkbox Utilities */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => handleTogglePurchasedAll(false)}
              className="text-[11px] text-slate-400 hover:text-slate-200 px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-750 transition"
              title="Uncheck all items"
            >
              Reset Checks
            </button>
            <button
              onClick={() => handleTogglePurchasedAll(true)}
              className="text-[11px] text-emerald-400 hover:text-emerald-300 px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-750 transition"
              title="Mark all items as purchased"
            >
              Check All
            </button>
          </div>
        </div>

        {/* Dietary Tag Filter Pills */}
        {allDietTags.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
            <span className="text-slate-400 font-medium text-[11px] shrink-0">Diet:</span>
            <button
              onClick={() => setSelectedDietTag("All")}
              className={`px-2.5 py-1 rounded-full text-xs font-medium shrink-0 transition ${
                selectedDietTag === "All"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "bg-slate-800 text-slate-400 border border-slate-700 hover:text-white"
              }`}
            >
              All Diets
            </button>
            {allDietTags.map((t) => (
              <button
                key={t}
                onClick={() => setSelectedDietTag(t)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium shrink-0 transition ${
                  selectedDietTag === t
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "bg-slate-800 text-slate-400 border border-slate-700 hover:text-white"
                }`}
              >
                🌱 {t}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Grouped Shopping List */}
      <div className="space-y-6 mt-2">
        {groupedData.length === 0 ? (
          <div className="text-center py-12 bg-slate-800/40 rounded-2xl border border-dashed border-slate-700">
            <AlertCircle className="w-8 h-8 text-slate-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-300">No items match your filter criteria.</p>
            <p className="text-xs text-slate-500 mt-1">Try clearing your search query or reset filters.</p>
          </div>
        ) : (
          groupedData.map(([groupName, groupItems]) => {
            const groupTotalCost = groupItems.reduce((s, i) => s + i.estimatedCost, 0);
            const groupPurchasedCount = groupItems.filter((i) => i.purchased).length;
            const groupComplete = groupPurchasedCount === groupItems.length;

            return (
              <div
                key={groupName}
                className={`rounded-2xl border transition-all ${
                  groupComplete
                    ? "bg-slate-900/40 border-slate-800/60 opacity-80"
                    : "bg-slate-800/60 border-slate-700/80"
                }`}
              >
                {/* Group Header */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-800/90 rounded-t-2xl border-b border-slate-700">
                  <div className="flex items-center gap-2">
                    {groupBy === "store" ? (
                      <Store className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Tag className="w-4 h-4 text-emerald-400" />
                    )}
                    <h4 className="text-sm font-bold text-slate-100">{groupName}</h4>
                    <span className="text-xs text-slate-400">
                      ({groupPurchasedCount}/{groupItems.length} purchased)
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-amber-300">
                    Est: ${groupTotalCost.toFixed(2)}
                  </div>
                </div>

                {/* Items in Group */}
                <div className="divide-y divide-slate-800/80 p-2 sm:p-3 space-y-2">
                  {groupItems.map((item) => {
                    const isEditing = editingItemId === item.id;
                    const isQuickPriceEditing = quickPriceEditId === item.id;

                    if (isEditing) {
                      return (
                        <div
                          key={item.id}
                          className="p-3.5 bg-slate-850 rounded-xl border border-amber-400/50 shadow-md space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                              <Edit2 className="w-3.5 h-3.5" /> Edit Item & Recalculate
                            </span>
                            <button
                              onClick={() => setEditingItemId(null)}
                              className="text-slate-400 hover:text-white p-1"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                            <div className="sm:col-span-2">
                              <label className="block text-[10px] text-slate-400 mb-0.5">Item Name</label>
                              <input
                                type="text"
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-400 mb-0.5">Category</label>
                              <select
                                value={editForm.category}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, category: e.target.value as CategoryType })
                                }
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                              >
                                {CATEGORIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-400 mb-0.5">Quantity</label>
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  min="0.1"
                                  step="0.5"
                                  value={editForm.quantity}
                                  onChange={(e) => {
                                    const q = parseFloat(e.target.value) || 1;
                                    const total = +(q * editForm.unitPrice).toFixed(2);
                                    setEditForm({
                                      ...editForm,
                                      quantity: q,
                                      totalCost: total,
                                    });
                                  }}
                                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-400 mb-0.5">Unit</label>
                              <input
                                type="text"
                                value={editForm.unit}
                                onChange={(e) => setEditForm({ ...editForm, unit: e.target.value })}
                                placeholder="pack, lbs, bottle"
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-400 mb-0.5">Total Cost ($)</label>
                              <input
                                type="number"
                                min="0"
                                step="0.1"
                                value={editForm.totalCost}
                                onChange={(e) => {
                                  const c = parseFloat(e.target.value) || 0;
                                  const u = editForm.quantity > 0 ? +(c / editForm.quantity).toFixed(2) : c;
                                  setEditForm({
                                    ...editForm,
                                    totalCost: c,
                                    unitPrice: u,
                                  });
                                }}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                            <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editForm.isEssential}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, isEssential: e.target.checked })
                                }
                                className="rounded text-amber-500 focus:ring-0"
                              />
                              <span>Essential item</span>
                            </label>

                            <div className="flex gap-2">
                              <button
                                onClick={() => setEditingItemId(null)}
                                className="px-3 py-1 text-xs text-slate-400 hover:text-white"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => handleSaveEdit(item.id)}
                                className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition shadow flex items-center gap-1"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Save & Recalculate</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={item.id}
                        className={`group flex flex-col sm:flex-row sm:items-center justify-between p-2.5 sm:p-3 rounded-xl transition ${
                          item.purchased
                            ? "bg-slate-900/60 text-slate-400 line-through"
                            : "hover:bg-slate-750/70 text-slate-100"
                        } ${isShopMode ? "py-3.5 sm:py-4" : ""}`}
                      >
                        {/* Left: Checkbox + Name + Tags */}
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          {/* Interactive Checkbox */}
                          <button
                            type="button"
                            onClick={() => onTogglePurchased(item.id)}
                            className={`mt-0.5 rounded-lg flex items-center justify-center transition shrink-0 ${
                              isShopMode ? "w-7 h-7" : "w-5 h-5"
                            } ${
                              item.purchased
                                ? "bg-emerald-500 text-slate-950 border-emerald-400"
                                : "bg-slate-900 border-2 border-slate-600 hover:border-amber-400 text-transparent"
                            }`}
                            title={item.purchased ? "Mark unpurchased" : "Mark purchased"}
                          >
                            <Check className={isShopMode ? "w-5 h-5 stroke-[3]" : "w-3.5 h-3.5 stroke-[3]"} />
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`font-medium ${
                                  isShopMode ? "text-base sm:text-lg" : "text-xs sm:text-sm"
                                } ${item.purchased ? "text-slate-500 line-through" : "text-slate-100"}`}
                              >
                                {item.name}
                              </span>

                              {item.isEssential && (
                                <span className="text-[10px] bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded border border-rose-500/30 font-semibold">
                                  Essential
                                </span>
                              )}

                              {item.dietaryTags?.map((tag) => (
                                <span
                                  key={tag}
                                  className="text-[10px] bg-emerald-500/15 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>

                            {/* Notes / Sub-labels */}
                            {item.notes && (
                              <p className="text-[11px] text-slate-400 mt-0.5 italic flex items-center gap-1">
                                <span>💡 {item.notes}</span>
                              </p>
                            )}

                            {/* Store tag if grouped by category */}
                            {groupBy === "category" && (
                              <span className="text-[10px] text-slate-400 inline-block mt-0.5">
                                🏪 Store: {item.recommendedStore}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right: Quantity controls + Price + Substitution Tool + Edit + Delete */}
                        <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-3 mt-2 sm:mt-0 pl-8 sm:pl-0">
                          {/* Quantity Adjuster with auto recalculation */}
                          <div className="flex items-center bg-slate-900/90 border border-slate-700 rounded-lg overflow-hidden text-xs">
                            <button
                              type="button"
                              onClick={() => handleQuantityDelta(item, -1)}
                              className="px-2 py-1 text-slate-400 hover:text-white hover:bg-slate-800 transition"
                              title="Decrease quantity (auto-recalculates cost)"
                            >
                              -
                            </button>
                            <span className="px-2.5 font-semibold text-slate-200 min-w-[3.5rem] text-center">
                              {item.quantity} {item.unit}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuantityDelta(item, 1)}
                              className="px-2 py-1 text-slate-400 hover:text-white hover:bg-slate-800 transition"
                              title="Increase quantity (auto-recalculates cost)"
                            >
                              +
                            </button>
                          </div>

                          {/* Estimated Price Badge / Quick Price Click */}
                          {isQuickPriceEditing ? (
                            <div className="flex items-center gap-1 bg-slate-900 border border-amber-400 rounded-lg p-0.5">
                              <span className="text-xs text-amber-400 pl-1">$</span>
                              <input
                                type="number"
                                step="0.1"
                                value={quickPriceValue}
                                onChange={(e) => setQuickPriceValue(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handleSaveQuickPrice(item);
                                  if (e.key === "Escape") setQuickPriceEditId(null);
                                }}
                                autoFocus
                                className="w-16 bg-transparent text-xs font-bold text-amber-300 focus:outline-none"
                              />
                              <button
                                onClick={() => handleSaveQuickPrice(item)}
                                className="p-1 bg-amber-500 text-slate-950 rounded text-[10px] font-bold"
                              >
                                ✓
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setQuickPriceEditId(item.id);
                                setQuickPriceValue(item.estimatedCost.toString());
                              }}
                              className="text-right min-w-[4.2rem] py-0.5 px-1.5 rounded hover:bg-slate-800 transition border border-transparent hover:border-slate-700"
                              title="Click to edit price directly"
                            >
                              <span className="text-xs sm:text-sm font-bold text-amber-300">
                                ${item.estimatedCost.toFixed(2)}
                              </span>
                            </button>
                          )}

                          {/* Full Inline Edit Button */}
                          <button
                            type="button"
                            onClick={() => handleStartEdit(item)}
                            className="p-1.5 text-slate-400 hover:text-amber-300 hover:bg-slate-700/60 rounded-lg transition"
                            title="Edit details (name, category, price, tags)"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Substitution / AI Swap Button */}
                          <button
                            type="button"
                            onClick={() => onOpenSubstitutions(item)}
                            className="p-1.5 text-slate-400 hover:text-amber-300 hover:bg-slate-700/60 rounded-lg transition"
                            title="Find cheaper or allergy substitutions"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={() => onDeleteItem(item.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
                            title="Delete item (auto-recalculates budget)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
