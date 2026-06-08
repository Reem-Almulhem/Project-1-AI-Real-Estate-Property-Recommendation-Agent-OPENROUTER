import "dotenv/config";
import express from "express";
import path from "path";
import fs from "fs";
import propertiesData from "./src/data/properties.json" assert { type: "json" };
import { Property, SearchCriteria, Recommendation, AgentResponse } from "./src/types";

const app = express();
app.use(express.json());

const PORT = 3000;

// Expose property database as static read-only catalog
const properties = propertiesData as Property[];

// Extract OpenRouter key
function getOpenRouterKey(): string | null {
  const apiKey = process.env.OPENROUTER_API_KEY || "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";
  if (!apiKey || apiKey === "MY_OPENROUTER_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  return apiKey.trim();
}

// Resilient rule-based local parser to recommend best matching properties if AI fails
function localFallbackRecommender(query: string): AgentResponse {
  const normalized = query.toLowerCase();
  const criteria: SearchCriteria = {};

  // 1. Detect City
  if (normalized.includes("riyadh") || normalized.includes("رياض")) {
    criteria.city = "Riyadh";
  } else if (normalized.includes("jeddah") || normalized.includes("جدة")) {
    criteria.city = "Jeddah";
  } else if (normalized.includes("dammam") || normalized.includes("دمام")) {
    criteria.city = "Dammam";
  }

  // 2. Detect Purpose (Rent / Sale)
  if (normalized.includes("sale") || normalized.includes("شراء") || normalized.includes("بيع") || normalized.includes("للبيع") || normalized.includes("تمليك") || normalized.includes("purchase")) {
    criteria.rentSale = "sale";
  } else if (normalized.includes("rent") || normalized.includes("ايجار") || normalized.includes("إيجار") || normalized.includes("للايجار")) {
    criteria.rentSale = "rent";
  }

  // 3. Detect Property Type
  if (normalized.includes("apartment") || normalized.includes("شقة") || normalized.includes("شقه")) {
    criteria.propertyType = "apartment";
  } else if (normalized.includes("villa") || normalized.includes("فيلا") || normalized.includes("فيلّا")) {
    criteria.propertyType = "villa";
  } else if (normalized.includes("studio") || normalized.includes("استيديو") || normalized.includes("ستوديو") || normalized.includes("استوديو")) {
    criteria.propertyType = "studio";
  } else if (normalized.includes("townhouse") || normalized.includes("تاون هاوس") || normalized.includes("تاونهاوس")) {
    criteria.propertyType = "townhouse";
  }

  // 4. Extract Budget (e.g. "under 7000", "7,000", "3000000")
  const numbers = normalized.replace(/,/g, "").match(/\d+/g);
  if (numbers && numbers.length > 0) {
    // Look for numbers of reasonable mortgage/rent values
    for (const numStr of numbers) {
      const val = parseInt(numStr, 10);
      if (val > 1000) {
        // If they ask for rent, a lower number is the monthly price. Otherwise, sale is massive.
        criteria.budget = val;
        break; // take first relevant number as budget
      }
    }
  }

  // 5. Bedrooms
  const bedMatch = normalized.match(/(\d+)\s*(?:bed|bedroom|bedrooms|غرفة|غرف|غرفه)/);
  if (bedMatch && bedMatch[1]) {
    criteria.bedrooms = parseInt(bedMatch[1], 10);
  }

  // 6. Bathrooms
  const bathMatch = normalized.match(/(\d+)\s*(?:bath|bathroom|bathrooms|حمام|حمامات|دورة مياه)/);
  if (bathMatch && bathMatch[1]) {
    criteria.bathrooms = parseInt(bathMatch[1], 10);
  }

  // 7. Parking
  if (normalized.includes("parking") || normalized.includes("موقف") || normalized.includes("كراج") || normalized.includes("garage")) {
    criteria.parking = true;
  }

  // 8. Furnished State
  if (normalized.includes("unfurnished") || normalized.includes("غير مفروش") || normalized.includes("بدون اثاث") || normalized.includes("فاضي")) {
    criteria.furnishingStatus = "unfurnished";
  } else if (normalized.includes("semi-furnished") || normalized.includes("مفروش جزئي") || normalized.includes("شبه مؤثث")) {
    criteria.furnishingStatus = "semi-furnished";
  } else if (normalized.includes("furnished") || normalized.includes("مفروش") || normalized.includes("مؤثث")) {
    criteria.furnishingStatus = "furnished";
  }

  // Score all 33 properties against criteria to find the top 3-5 matches
  const scoredList = properties.map(prop => {
    let score = 100;
    const reasons: string[] = [];

    // Filter by city (major requirement)
    if (criteria.city) {
      if (prop.city.toLowerCase() === criteria.city.toLowerCase()) {
        score += 15;
        reasons.push(`Located in your preferred city of ${prop.city}`);
      } else {
        score -= 40; // Penalty
      }
    }

    // Filter by rent or sale
    if (criteria.rentSale) {
      if (prop.rentSale === criteria.rentSale) {
        score += 15;
        reasons.push(prop.rentSale === "rent" ? "Listed for rent as requested" : "Listed for sale as requested");
      } else {
        score -= 50; // Critical mismatch penalty
      }
    }

    // Filter by type
    if (criteria.propertyType) {
      if (prop.propertyType.toLowerCase() === criteria.propertyType.toLowerCase()) {
        score += 10;
        reasons.push(`Matches the requested type (${prop.propertyType})`);
      } else {
        score -= 20;
      }
    }

    // Filter by budget
    if (criteria.budget) {
      if (prop.price <= criteria.budget) {
        score += 15;
        reasons.push(`Well within your budget of ${criteria.budget.toLocaleString()} SAR (${prop.price.toLocaleString()} SAR)`);
      } else {
        // slight penalty if slightly over, huge if very over
        const ratio = prop.price / criteria.budget;
        if (ratio > 1.3) {
          score -= 40;
        } else {
          score -= 15;
          reasons.push(`Slightly above budget (${prop.price.toLocaleString()} SAR) but offers premium value`);
        }
      }
    }

    // Bedrooms
    if (criteria.bedrooms) {
      if (prop.bedrooms === criteria.bedrooms) {
        score += 10;
        reasons.push(`Contains exactly ${prop.bedrooms} bedroom(s)`);
      } else if (prop.bedrooms >= criteria.bedrooms) {
        score += 5;
        reasons.push(`Offers ${prop.bedrooms} bedrooms, exceeding the request`);
      } else {
        score -= 20;
      }
    }

    // Bathrooms
    if (criteria.bathrooms) {
      if (prop.bathrooms >= criteria.bathrooms) {
        score += 5;
        reasons.push(`Has ${prop.bathrooms} bathroom(s)`);
      } else {
        score -= 10;
      }
    }

    // Parking
    if (criteria.parking && prop.parking) {
      score += 5;
      reasons.push("Features secure private parking space");
    }

    // Furnishing
    if (criteria.furnishingStatus) {
      if (prop.furnishingStatus.toLowerCase() === criteria.furnishingStatus.toLowerCase()) {
        score += 10;
        reasons.push(`Matches '${prop.furnishingStatus}' status`);
      } else {
        score -= 10;
      }
    }

    // Normalize alignment score to a sensible value between 10 and 100
    const finalScore = Math.max(10, Math.min(100, Math.round(score)));
    return {
      propertyId: prop.propertyId,
      alignmentScore: finalScore,
      reasons: reasons.length > 0 ? reasons : ["Provides a wonderful overall match based on general location and size parameters."]
    };
  });

  // Sort by match score descending
  scoredList.sort((a, b) => b.alignmentScore - a.alignmentScore);

  // Take top 3 to 5
  const topMatches = scoredList.slice(0, 4);

  // Map to recommendation structure
  const recommendations: Recommendation[] = topMatches.map(m => {
    const prop = properties.find(p => p.propertyId === m.propertyId)!;
    return {
      propertyId: m.propertyId,
      alignmentScore: m.alignmentScore,
      reason: m.reasons.join(". ") + "."
    };
  });

  // Formulate polite conversational message
  let message = "Hello! I have carefully parsed your property request and matched it with our available listings. Below you'll find the extracted criteria and top matches from our verified portfolio.";
  const followUpQuestions: string[] = [];

  if (!criteria.city) {
    followUpQuestions.push("Which city do you prefer? (Riyadh, Jeddah, or Dammam)");
  }
  if (!criteria.rentSale) {
    followUpQuestions.push("Are you looking for rent or to buy/sale?");
  }
  if (!criteria.budget) {
    followUpQuestions.push("What is your approximate budget limit in SAR?");
  }

  return {
    message,
    extractedCriteria: criteria,
    recommendedProperties: recommendations,
    followUpQuestions: followUpQuestions.length > 0 ? followUpQuestions : undefined
  };
}

// REST route to search/recommend properties using OpenRouter or smart fallback
app.post("/api/recommend", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== "string" || prompt.trim() === "") {
    return res.status(400).json({ success: false, error: "Prompt/Request description is required." });
  }

  const apiKey = getOpenRouterKey();

  if (!apiKey) {
    console.log("No valid OPENROUTER_API_KEY. Activating resilient local fallback property agent.");
    const result = localFallbackRecommender(prompt);
    return res.json({ success: true, ...result, isFallback: true });
  }

  try {
    const isArabic = /[\u0600-\u06FF]/.test(prompt);
    const propertiesDatasetBrief = JSON.stringify(properties, null, 2);

    const systemInstruction = `
      You are "Sakan AI" (سكن للذكاء الاصطناعي), an elite, highly professional Middle Eastern property search and advisory assistant. 
      Your task is to understand the user's natural language request (which might be in English or Arabic), extract criteria, and suggest the best 3 to 5 matching real estate listings from our exclusive, statically verified database.

      Here is our verified property dataset containing exactly 33 listings:
      ${propertiesDatasetBrief}

      CRITICAL OPERATION INSTRUCTIONS:
      1. CRITICAL CONSTRAINT: You are STRICTLY FORBIDDEN from inventing, fabricating, or introducing ANY properties that do not exist in the dataset provided above. Every recommended property ID must exactly match a 'propertyId' from the list of 33.
      2. YOU MUST RESPOND EXCLUSIVELY AND STYLISTICALLY IN ENGLISH ONLY. Even if the user query is written in Arabic or contains Arabic script, write all matched explanations, descriptions, and conversational texts in beautiful, elite, fluent English.
      3. Extract the following criteria if found in the user prompt:
         - city
         - district
         - budget (extract the numerical limit in SAR)
         - propertyType (apartment, villa, studio, townhouse)
         - rentSale (rent or sale)
         - bedrooms
         - bathrooms
         - parking (boolean)
         - furnishingStatus (furnished, semi-furnished, unfurnished)
         - preferences (such as terrace, private pool, modern kitchen, smart lock, etc.)
         If any of these can't be found, leave them null or omit them.
      4. Compare listings and select the 3 to 5 absolute BEST matching properties. 
         For each recommended property, you MUST provide:
         - propertyId (must match dataset EXACTLY)
         - alignmentScore (integer match value between 10 and 100, representing how well it aligns with their parameters)
         - reason: A highly personalized, custom sales-representative explanation of why this specific property is a great option for them, mentioning details from the listing that directly align with their preferences.
      5. MISSING DETAILS / FOLLOW-UP: If critical search criteria is missing (e.g. they didn't specify rent vs sale, or didn't specify a city/budget), you should formulate 1 to 3 polite, clear follow-up questions to help them define their vision. Do not ask redundant questions if details are already clear.

      You MUST output your response as a valid, parsable JSON object conforming to this exact TypeScript structure:
      {
        "message": "A warm, professional real estate agent greeting, providing a summarizing statement about the matched offerings.",
        "extractedCriteria": {
          "city": "Riyadh" | "Jeddah" | "Dammam" | null,
          "district": "Al-Malqa" | string | null,
          "budget": 7000 | number | null,
          "propertyType": "apartment" | "villa" | "studio" | "townhouse" | null,
          "rentSale": "rent" | "sale" | null,
          "bedrooms": 2 | number | null,
          "bathrooms": 2 | number | null,
          "parking": true | false | null,
          "furnishingStatus": "furnished" | "semi-furnished" | "unfurnished" | null,
          "preferences": ["balcony", "smart lock"]
        },
        "recommendedProperties": [
          {
            "propertyId": "PROP-02",
            "alignmentScore": 95,
            "reason": "Detailed and charming custom explanation relating to their preferences."
          }
        ],
        "followUpQuestions": ["Polite question 1?", "Polite question 2?"]
      }

      Always return ONLY the raw JSON object. Do not wrap it in markdown block quotes (do NOT use \`\`\`json block), and do not add any conversational text before or after the JSON.
    `;

    console.log("Calling OpenRouter property agent with prompt size:", prompt.length);
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://ai.studio/build",
        "X-Title": "Sakan Property AI Matcher"
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenRouter property endpoint returned status ${response.status}: ${errText}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("Empty compilation outcome returned from property completions API.");
    }

    // Clean potential markdown wrap
    let cleaned = content.trim();
    if (cleaned.startsWith("```json")) {
      cleaned = cleaned.replace(/^```json/, "");
    }
    if (cleaned.endsWith("```")) {
      cleaned = cleaned.replace(/```$/, "");
    }
    cleaned = cleaned.trim();

    const output = JSON.parse(cleaned) as AgentResponse;

    return res.json({
      success: true,
      message: output.message || "Properties recommended successfully using Sakan AI engine.",
      extractedCriteria: output.extractedCriteria,
      recommendedProperties: output.recommendedProperties || [],
      followUpQuestions: output.followUpQuestions || []
    });

  } catch (error: any) {
    console.error("OpenRouter Property Agent service failed, switching to local backup:", error);
    const fallbackResult = localFallbackRecommender(prompt);
    return res.json({
      success: true,
      ...fallbackResult,
      message: `(Sakan Local Matcher) ${fallbackResult.message} (Note: OpenRouter API link encountered temporary limits: ${error.message || "Offline"}).`
    });
  }
});

// Route to get list of all 33 properties
app.get("/api/properties", (req, res) => {
  res.json(properties);
});

// Configure Vite integration
async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Property Recommendation Agent Server listening in sandbox environment at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Server boot exception occurred:", error);
});
