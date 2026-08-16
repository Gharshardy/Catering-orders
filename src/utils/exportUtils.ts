import { PartyPlan, ShoppingItem } from "../types";

export function generateShoppingListText(plan: PartyPlan, groupBy: "store" | "category" = "store"): string {
  let output = `🛒 PARTY SHOPPING LIST: ${plan.summary.title.toUpperCase()}\n`;
  output += `📅 Headcount: ${plan.summary.headcount} guests (${plan.summary.adultCount} adults, ${plan.summary.kidCount} kids)\n`;
  output += `💰 Estimated Total: $${plan.summary.estimatedCost.toFixed(2)} (~$${plan.summary.costPerGuest.toFixed(2)}/guest)\n`;
  output += `--------------------------------------------------\n\n`;

  if (groupBy === "store") {
    const storeMap = new Map<string, ShoppingItem[]>();
    plan.items.forEach((item) => {
      const list = storeMap.get(item.recommendedStore) || [];
      list.push(item);
      storeMap.set(item.recommendedStore, list);
    });

    storeMap.forEach((items, store) => {
      const storeTotal = items.reduce((sum, i) => sum + i.estimatedCost, 0);
      output += `🏪 [ ${store.toUpperCase()} ] (Est: $${storeTotal.toFixed(2)})\n`;
      items.forEach((i) => {
        const check = i.purchased ? "☑" : "☐";
        const tags = i.dietaryTags?.length ? ` [${i.dietaryTags.join(", ")}]` : "";
        output += `  ${check} ${i.name} - ${i.quantity} ${i.unit} (~$${i.estimatedCost.toFixed(2)})${tags}\n`;
        if (i.notes) output += `     💡 Note: ${i.notes}\n`;
      });
      output += `\n`;
    });
  } else {
    const catMap = new Map<string, ShoppingItem[]>();
    plan.items.forEach((item) => {
      const list = catMap.get(item.category) || [];
      list.push(item);
      catMap.set(item.category, list);
    });

    catMap.forEach((items, cat) => {
      output += `📂 [ ${cat.toUpperCase()} ]\n`;
      items.forEach((i) => {
        const check = i.purchased ? "☑" : "☐";
        output += `  ${check} ${i.name} - ${i.quantity} ${i.unit} [Store: ${i.recommendedStore}]\n`;
      });
      output += `\n`;
    });
  }

  if (plan.signatureDrink) {
    output += `🍹 SIGNATURE DRINK: ${plan.signatureDrink.name}\n`;
    output += `Servings: ${plan.signatureDrink.batchServings}\n`;
    output += `Ingredients:\n`;
    plan.signatureDrink.recipeIngredients.forEach((ing) => {
      output += `  • ${ing}\n`;
    });
    output += `\n`;
  }

  if (plan.forgottenEssentialsChecklist?.length) {
    output += `⚠️ DON'T FORGET ESSENTIALS:\n`;
    plan.forgottenEssentialsChecklist.forEach((item) => {
      const check = item.checked ? "☑" : "☐";
      output += `  ${check} ${item.item} (${item.whyNeeded})\n`;
    });
  }

  return output;
}

export function exportPlanToJson(plan: PartyPlan): void {
  const jsonStr = JSON.stringify(plan, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${plan.summary.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-plan.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportToCSV(plan: PartyPlan): void {
  const headers = ["Item Name", "Category", "Quantity", "Unit", "Estimated Cost ($)", "Recommended Store", "Purchased", "Notes"];
  const rows = plan.items.map((item) => [
    `"${item.name.replace(/"/g, '""')}"`,
    `"${item.category}"`,
    item.quantity,
    `"${item.unit}"`,
    item.estimatedCost.toFixed(2),
    `"${item.recommendedStore}"`,
    item.purchased ? "YES" : "NO",
    `"${(item.notes || "").replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${plan.summary.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-shopping.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
