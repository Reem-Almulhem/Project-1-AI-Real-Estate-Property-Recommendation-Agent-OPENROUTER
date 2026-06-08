# Sakan AI (سكن العقاري) - AI Real Estate Property Recommendation Agent

Sakan AI is an elite Arabic/English full-stack web application designed to help users identify and inspect suitable real estate listings using conversational AI. It extracts search parameters from natural language and matches them with a high-fidelity dataset of 33 Saudi property listings across Riyadh, Jeddah, and Dammam.

---

## 🚀 Key Features

1. **Natural Language Understanding Terminal**:
   - Accept messy, conversational user queries in both English and Arabic (e.g., *"أبي شقة مؤثثة بالرياض تحت ميزانية 7000"* or *"Looking for a 3-bedroom villa in Jeddah with a pool"*).
   - Accurately extracts key criteria: City, District, Budget, Property Type, Lease purpose (Rent/Sale), Bedrooms, Bathrooms, Parking, and Furnishing status.

2. **Verified Sandbox Property Dataset**:
   - Built and synthesized a complete dataset of **33 high-quality listings** representing typical real estate choices in Saudi Arabia.
   - Includes detailed specifications: property ID, title, city, district, property type, rent/sale purpose, price (monthly for rent / total for sale), bedrooms, bathrooms, area, parking, furnishing status, and images.
   - All properties are explicitly labeled as **"Synthetic Listing"** inside the Dataset Explorer.

3. **Intelligent Match scoring & Alignment**:
   - Ranks property listings using a score percentage matching criteria alignments.
   - Provides tailored assistant descriptions explaining **why** each property was recommended.

4. **Multi-Pill Fast Testing Suite**:
   - Features **5 pre-loaded, diverse interactive test examples** satisfying strict assignment deliverables. Users can click any pill to try instant, complex matches.

5. **Dataset Explorer**:
   - Interactive database view searchable by keyword, and filterable by city, property type, renting purpose, and furnishing status.

---

## 🤖 AI Usage & Technical Integration

### 1. Server-Side OpenRouter Extraction Pipeline
Incoming user text is processed server-side in `/server.ts` via an active endpoint `/api/recommend`.
- It connects to OpenRouter using **`google/gemini-2.5-flash`** with strict system instruction formatting.
- Explicit instructions force the model to **ONLY select from the 33 properties in the local databank** (no random hallucinations outside the dataset).
- Enforces strict structured JSON output containing the conversational message, extracted criteria, top 3-5 matches, and suggested follow-up questions.
- Automatically detects Arabic input to serve polished, cultural Arabic real estate consultation.

### 2. High-Quality Offline Fallback Engine
If the `OPENROUTER_API_KEY` is not present, Sakan AI activates a robust rule-based parser.
- It parses keywords to extract search markers, ranks the 33 properties using matching score weights, and outputs matches. This ensures that the application operates correctly in all circumstances.

---

## 🛠️ Matching Logic, Assumptions & Limitations

### A. Matching Logic Weights
- **Direct Location (City/District)**: City matching is a critical constraint. Direct matches get high alignment boosts, other cities are penalised.
- **Lease Goal alignment (Rent vs Sale)**: Properties listed with contrasting contract criteria relative to user wishes are filtered or heavily marked down.
- **Fuzzy Budget evaluation**: Properties under budget constraints receive maximal alignment. Offers slightly above budget can be suggested if they provide high value.
- **Amenities Count**: Additional features (such as parking, furnishing status, and room counts) increase alignment scores.

### B. Analytical Assumptions
- Monthly rent rates assume serviced, upscale modern standard units typical of key metropolitan districts.
- Sale villa listings assume freehold capital values in SAR.
- Parking requirements in crowded commercial districts receive major matching priorities.

### C. System Limitations
- Capped at 33 pre-loaded sandbox listings inside `/src/data/properties.json`.
- Advanced geometric proximity checks (e.g. latitude/longitude distances) are currently simplified to district exact name checks.

### D. Future Enhancements
- Integration with live MLS providers and relational postgres tables via Prisma/Drizzle.
- Implementing vector similarity embeddings inside pgvector for semantic geographical searches.
- Direct interactive Google Maps street-view overlay integrations.

---

## 🛠️ Setup & Execution Instructions

To run Sakan AI locally:

```bash
# 1. Install project dependencies
npm install

# 2. Spin up the Express full-stack development server
npm run dev

# 3. Build & start standalone production server
npm run build
npm run start
```
---
*Crafted elegantly following modern typography standards, off-white/coal slate color hierarchies, and optimized Arabic supporting structures.*
