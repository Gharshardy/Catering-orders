import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Comprehensive Party Plan Generator
  app.post("/api/party/plan", async (req, res) => {
    try {
      const {
        partyTitle,
        partyType,
        headcount,
        adultCount,
        kidCount,
        durationHours,
        budget,
        theme,
        foodStyle,
        beverageStyle,
        dietaryRestrictions,
        customNotes,
      } = req.body;

      const ai = getGeminiClient();

      if (!ai) {
        return res.status(503).json({
          error: "GEMINI_API_KEY is not configured. Please ensure your API key is set.",
        });
      }

      const prompt = `You are the master Party Planner Shopping Agent and catering logistics expert.
Plan a complete, mathematically balanced shopping and preparation plan for the following party:

- Title/Occasion: ${partyTitle || "Celebration Party"}
- Party Type: ${partyType || "Social Gathering"}
- Total Guests: ${headcount || 20} (Adults: ${adultCount || 20}, Kids/Teens: ${kidCount || 0})
- Duration: ${durationHours || 3} hours
- Target Budget: $${budget || 250}
- Theme/Vibe: ${theme || "Festive & welcoming"}
- Food Service Style: ${foodStyle || "Appetizers and finger foods with main dishes"}
- Beverage Preference: ${beverageStyle || "Cocktails, beer, wine, and mocktails"}
- Dietary Restrictions: ${dietaryRestrictions?.length ? dietaryRestrictions.join(", ") : "None specified"}
- Special Requests / Custom Notes: ${customNotes || "None"}

Please calculate precise catering-grade quantities, avoid underbuying or excessive food waste, include dietary safeguards, assign smart grocery departments and store types, and provide a prep timeline and checklist of commonly forgotten items.

Provide a comprehensive, high-utility output adhering strictly to the JSON schema.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an elite, highly accurate party logistics and shopping specialist. Always return realistic pricing, exact food and beverage formulas (e.g., standard 1.5 drinks/hr per adult, 1.5 lbs ice/person, 6-8 finger food pieces/person for cocktail hour), distinct categories, store recommendations, and comprehensive timeline prep.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  vibe: { type: Type.STRING },
                  estimatedCost: { type: Type.NUMBER },
                  costPerGuest: { type: Type.NUMBER },
                  portionCalculationRationale: { type: Type.STRING },
                  budgetAdvice: { type: Type.STRING },
                },
                required: ["title", "vibe", "estimatedCost", "costPerGuest", "portionCalculationRationale"],
              },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    category: {
                      type: Type.STRING,
                      description: "Produce, Meat & Seafood, Bakery, Pantry & Sauces, Dairy & Deli, Snacks & Appetizers, Beverages (Non-Alcoholic), Alcohol & Mixers, Paper Goods & Tableware, Decor & Atmosphere, Ice & Essentials",
                    },
                    quantity: { type: Type.NUMBER },
                    unit: { type: Type.STRING },
                    estimatedCost: { type: Type.NUMBER },
                    recommendedStore: {
                      type: Type.STRING,
                      description: "Supermarket, Wholesale Club (Costco/Sam's), Liquor Store, Dollar/Party Store, Specialty/Bakery",
                    },
                    dietaryTags: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    notes: { type: Type.STRING },
                    isEssential: { type: Type.BOOLEAN },
                  },
                  required: ["id", "name", "category", "quantity", "unit", "estimatedCost", "recommendedStore"],
                },
              },
              signatureDrink: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  isAlcoholic: { type: Type.BOOLEAN },
                  batchServings: { type: Type.NUMBER },
                  recipeIngredients: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  instructions: { type: Type.STRING },
                  mocktailAlternative: { type: Type.STRING },
                },
              },
              prepTimeline: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timeframe: { type: Type.STRING, description: "e.g., 3 Days Before, Day Before, Morning Of, 2 Hours Before" },
                    tasks: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: ["timeframe", "tasks"],
                },
              },
              forgottenEssentialsChecklist: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    item: { type: Type.STRING },
                    whyNeeded: { type: Type.STRING },
                  },
                  required: ["item", "whyNeeded"],
                },
              },
              dietarySafeguards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    diet: { type: Type.STRING },
                    dedicatedItems: { type: Type.ARRAY, items: { type: Type.STRING } },
                    advice: { type: Type.STRING },
                  },
                  required: ["diet", "dedicatedItems", "advice"],
                },
              },
            },
            required: ["summary", "items", "prepTimeline", "forgottenEssentialsChecklist"],
          },
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error("No text response from Gemini API");
      }

      const planData = JSON.parse(text);
      return res.json(planData);
    } catch (err: any) {
      console.error("Error generating party plan:", err);
      return res.status(500).json({ error: err.message || "Failed to generate party plan" });
    }
  });

  // Interactive Shopping Agent Chat / Modify List
  app.post("/api/party/chat", async (req, res) => {
    try {
      const { message, currentPlan, history } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.status(503).json({ error: "Gemini API key is not configured" });
      }

      const planContext = currentPlan ? JSON.stringify({
        title: currentPlan.summary?.title,
        headcount: currentPlan.summary?.headcount,
        adultCount: currentPlan.summary?.adultCount,
        kidCount: currentPlan.summary?.kidCount,
        budget: currentPlan.summary?.targetBudget,
        estimatedCost: currentPlan.summary?.estimatedCost,
        itemCount: currentPlan.items?.length,
        itemNames: currentPlan.items?.slice(0, 35).map((i: any) => `${i.name} (${i.quantity} ${i.unit}, $${i.estimatedCost})`),
      }) : "No active party plan loaded yet.";

      const prompt = `You are "CymbalMart Assistant", the friendly, knowledgeable AI retail concierge and party planning assistant for CymbalMart customers.
Your role is to interact warmly with customers, assist with their party planning, adjust shopping lists, recommend CymbalMart store brands (Cymbal Fresh, Cymbal Value, Cymbal Select, Cymbal Bakery), calculate portions, and troubleshoot dietary or budget constraints.

Customer's Current Party Plan Context:
${planContext}

Conversation History:
${(history || []).map((h: any) => `${h.role}: ${h.text}`).join("\n")}

Customer Query: "${message}"

Guidelines for CymbalMart Assistant:
1. Warm, polite, and customer-focused tone.
2. Provide exact numerical guidance (e.g. ounces of meat, lbs of ice, cans of seltzer, number of plates).
3. Recommend CymbalMart store brands where cost savings can be achieved without compromising quality.
4. If the customer requests adding or modifying items, include them in 'suggestedItemsToAdd'.
5. If the customer wants to remove items, list their exact names in 'itemsToRemoveNames'.
6. Include an optional money-saving or hosting 'budgetTip'.

Output structured JSON:
{
  "responseText": "Your helpful, customer-centric response here",
  "suggestedItemsToAdd": [
    {
      "name": "Cymbal Fresh Organic Limes (2 lb bag)",
      "category": "Produce",
      "quantity": 1,
      "unit": "bag",
      "estimatedCost": 3.49,
      "recommendedStore": "Supermarket",
      "notes": "Great for drinks and taco garnishes"
    }
  ],
  "itemsToRemoveNames": [],
  "budgetTip": "Tip for the customer"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are CymbalMart Assistant, the official AI shopping & event concierge for CymbalMart. Provide actionable, concise, and friendly assistance to customers with accurate portion and budget math. Output in JSON format.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              responseText: { type: Type.STRING },
              suggestedItemsToAdd: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    category: { type: Type.STRING },
                    quantity: { type: Type.NUMBER },
                    unit: { type: Type.STRING },
                    estimatedCost: { type: Type.NUMBER },
                    recommendedStore: { type: Type.STRING },
                    notes: { type: Type.STRING },
                  },
                  required: ["name", "category", "quantity", "unit", "estimatedCost", "recommendedStore"],
                },
              },
              itemsToRemoveNames: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              budgetTip: { type: Type.STRING },
            },
            required: ["responseText"],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.error("Chat error:", err);
      return res.status(500).json({ error: err.message || "Failed to process chat message" });
    }
  });

  // Smart Substitutions / Budget Cut Tool
  app.post("/api/party/substitutions", async (req, res) => {
    try {
      const { itemName, currentCost, goal, dietaryTarget } = req.body;
      const ai = getGeminiClient();
      if (!ai) return res.status(503).json({ error: "Gemini API key is not configured" });

      const prompt = `Suggest 3 top alternatives for "${itemName}" (estimated cost $${currentCost || 10}).
Goal: ${goal || "Lower cost or dietary substitution"}
Dietary constraint: ${dietaryTarget || "None specified"}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                estimatedSavingsOrDifference: { type: Type.STRING },
                estimatedCost: { type: Type.NUMBER },
                rationale: { type: Type.STRING },
                dietaryBenefits: { type: Type.STRING },
              },
              required: ["name", "estimatedSavingsOrDifference", "estimatedCost", "rationale"],
            },
          },
        },
      });

      return res.json(JSON.parse(response.text || "[]"));
    } catch (err: any) {
      return res.status(500).json({ error: err.message || "Failed to fetch substitutions" });
    }
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Party Planner Shopping Agent running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
