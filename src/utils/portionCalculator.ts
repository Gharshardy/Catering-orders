import { PartyPlan, ShoppingItem } from "../types";

export interface PortionMetrics {
  totalGuests: number;
  adults: number;
  kids: number;
  durationHours: number;
  recommendedTotalDrinks: number;
  recommendedCocktailBottles: number;
  recommendedBeerWineUnits: number;
  recommendedNonAlcBottles: number;
  recommendedMeatLbs: number;
  recommendedAppetizerPieces: number;
  recommendedIceLbs: number;
  recommendedPlates: number;
  recommendedCups: number;
  recommendedNapkins: number;
}

export function computePortionMetrics(
  adults: number,
  kids: number,
  durationHours: number,
  foodStyle: string = "full",
  beverageStyle: string = "standard"
): PortionMetrics {
  const totalGuests = Math.max(1, adults + kids);
  const hours = Math.max(1, durationHours);

  // Standard catering formulas
  // Alcohol: ~1.5 drinks for hour 1, 1 drink per hour after for adults
  const drinksPerAdult = hours <= 1 ? 1.5 : 1.5 + (hours - 1) * 1.0;
  const adultAlcoholDrinks = Math.round(adults * drinksPerAdult);

  // Non-alcohol drinks: ~1 drink every 1.5 hours per guest
  const nonAlcDrinksPerPerson = Math.ceil((hours / 1.5) * totalGuests);

  // Meat / Protein: 0.4 lbs (approx 6.5 oz) per adult, 0.25 lbs per kid
  const isLightSnack = foodStyle.toLowerCase().includes("snack") || foodStyle.toLowerCase().includes("dessert");
  const meatPerAdult = isLightSnack ? 0.2 : 0.45;
  const meatPerKid = isLightSnack ? 0.1 : 0.25;
  const totalMeatLbs = +(adults * meatPerAdult + kids * meatPerKid).toFixed(1);

  // Appetizers: 3-4 pieces/person if meal served, 8-10 pieces/person if heavy appetizer party
  const appPiecesPerPerson = isLightSnack ? 10 : 4;
  const totalAppPieces = totalGuests * appPiecesPerPerson;

  // Ice: 1.5 lbs per person indoor, 2 lbs outdoor
  const totalIceLbs = Math.ceil(totalGuests * 1.5);

  // Supplies with standard catering buffers
  const plates = Math.ceil(totalGuests * 1.4);
  const cups = Math.ceil(totalGuests * 2.2);
  const napkins = Math.ceil(totalGuests * 3.0);

  // Bottle conversions (1 bottle wine = 5 glasses, 1 bottle 750ml spirit = 16 cocktails, 1 six-pack = 6 beers)
  const cocktailDrinks = beverageStyle.includes("Cocktail") ? Math.round(adultAlcoholDrinks * 0.5) : Math.round(adultAlcoholDrinks * 0.3);
  const bottlesOfSpirits = Math.max(1, Math.ceil(cocktailDrinks / 16));
  const beerWineDrinks = adultAlcoholDrinks - cocktailDrinks;

  return {
    totalGuests,
    adults,
    kids,
    durationHours: hours,
    recommendedTotalDrinks: adultAlcoholDrinks + nonAlcDrinksPerPerson,
    recommendedCocktailBottles: bottlesOfSpirits,
    recommendedBeerWineUnits: beerWineDrinks,
    recommendedNonAlcBottles: nonAlcDrinksPerPerson,
    recommendedMeatLbs: totalMeatLbs,
    recommendedAppetizerPieces: totalAppPieces,
    recommendedIceLbs: totalIceLbs,
    recommendedPlates: plates,
    recommendedCups: cups,
    recommendedNapkins: napkins,
  };
}

export function scalePlanToHeadcount(
  currentPlan: PartyPlan,
  newHeadcount: number,
  newAdults?: number,
  newKids?: number
): PartyPlan {
  const oldHeadcount = Math.max(1, currentPlan.summary.headcount);
  const targetHeadcount = Math.max(1, newHeadcount);
  const scaleRatio = targetHeadcount / oldHeadcount;

  const resolvedAdults = newAdults !== undefined ? newAdults : Math.round(targetHeadcount * (currentPlan.summary.adultCount / oldHeadcount));
  const resolvedKids = newKids !== undefined ? newKids : Math.max(0, targetHeadcount - resolvedAdults);

  const updatedItems: ShoppingItem[] = currentPlan.items.map((item) => {
    let newQty = item.quantity;
    if (item.baseQuantityPerGuest) {
      newQty = Math.ceil(item.baseQuantityPerGuest * targetHeadcount * 10) / 10;
      if (item.unit.includes("pack") || item.unit.includes("each") || item.unit.includes("bottle") || item.unit.includes("bag") || item.unit.includes("jar") || item.unit.includes("can")) {
        newQty = Math.max(1, Math.ceil(item.baseQuantityPerGuest * targetHeadcount));
      }
    } else {
      const scaled = item.quantity * scaleRatio;
      newQty = item.unit.includes("pack") || item.unit.includes("bottle") || item.unit.includes("can") || item.unit.includes("jar")
        ? Math.max(1, Math.ceil(scaled))
        : +scaled.toFixed(1);
    }

    const unitPrice = item.estimatedCost / Math.max(1, item.quantity);
    const newCost = +(unitPrice * newQty).toFixed(2);

    return {
      ...item,
      quantity: newQty,
      estimatedCost: newCost,
    };
  });

  const newTotalCost = +updatedItems.reduce((sum, item) => sum + item.estimatedCost, 0).toFixed(2);
  const newCostPerGuest = +(newTotalCost / targetHeadcount).toFixed(2);

  return {
    ...currentPlan,
    summary: {
      ...currentPlan.summary,
      headcount: targetHeadcount,
      adultCount: resolvedAdults,
      kidCount: resolvedKids,
      estimatedCost: newTotalCost,
      costPerGuest: newCostPerGuest,
      portionCalculationRationale: `Recalculated dynamically for ${targetHeadcount} guests (${resolvedAdults} adults, ${resolvedKids} kids) over ${currentPlan.summary.durationHours} hours with standard safety buffers.`,
    },
    items: updatedItems,
  };
}
