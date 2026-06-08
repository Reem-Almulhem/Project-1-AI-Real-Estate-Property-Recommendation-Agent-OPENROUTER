import React from "react";
import { 
  Cpu, 
  Database, 
  HelpCircle, 
  Layers, 
  ShieldAlert, 
  TrendingUp, 
  Bookmark, 
  ArrowRight,
  Sparkles,
  Search
} from "lucide-react";

export function AgentSpecs() {
  return (
    <div className="space-y-6 text-slate-800">
      
      {/* Overview Card */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xs relative overflow-hidden">
        <div className="absolute right-0 bottom-0 translate-x-1/4 translate-y-1/4 opacity-10">
          <Cpu className="w-64 h-64 text-white" />
        </div>
        
        <div className="flex items-center gap-2 mb-3">
          <span className="bg-blue-500/20 text-blue-300 px-3 py-1 text-xs font-mono rounded-full font-semibold">
            System Specs
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
          <span className="text-xs text-slate-400 font-mono">v1.2.0-stable</span>
        </div>
        <h2 className="text-2xl font-bold font-sans tracking-tight mb-2">
          Sakan AI Platform Architecture
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
          A hybrid server-guided real estate recommendation assistant. It utilizes natural language extraction mapped directly on custom vector-like filters to query a static pre-synthesized dataset of 33 elite Saudi properties.
        </p>
      </div>

      {/* Grid Specs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Column 1: Matching Logic */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-slate-900 text-base leading-none">
                1. Matching Logic & Extraction Stages
              </h3>
              <p className="text-xs text-slate-400 mt-1">Multi-stage pipeline parsing</p>
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed mb-1">
            Our recommendation flow translates messy, natural prompts into robust structured queries:
          </p>
          <ul className="space-y-2.5 text-xs text-slate-600 pl-4 list-disc marker:text-blue-500">
            <li>
              <strong>NLP Parameter Extraction:</strong> The incoming query is fed into OpenRouter's <code>google/gemini-2.5-flash</code> with strict schema JSON instructions. The model extracts parameters: location, budget limits, lease goals, bed/bath metrics, etc.
            </li>
            <li>
              <strong>Cross-Matching Validation:</strong> The extraction is aligned to the 33 properties in the databank. It evaluates distance using factors such as the user's budget ceiling, preferred district boundaries, and room counts.
            </li>
            <li>
              <strong>Custom Reasoning Loop:</strong> The LLM creates a tailor-made property summary, aligning the property's special features with the customer's explicitly noted life preferences.
            </li>
          </ul>
        </div>

        {/* Column 2: Resilient Fallback */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-slate-900 text-base leading-none">
                2. Solid Rule-Based Fallback Engine
              </h3>
              <p className="text-xs text-slate-400 mt-1">Stellar standalone resilience</p>
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed mb-1">
            If OpenRouter encounters API timeouts or missing keys, our standalone heuristic engine engages:
          </p>
          <ul className="space-y-2.5 text-xs text-slate-600">
            <li className="flex items-start gap-2">
              <span className="text-indigo-600 font-bold font-mono">✓</span>
              <span><strong>No Blank States:</strong> Regex scans the query for Saudi city labels, pricing structures, and bed/bath digits in both Arabic and English.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600 font-bold font-mono">✓</span>
              <span><strong>Math Score Matrix:</strong> Scores and ranks the entire dataset on-the-fly, returning accurate results instantly inside the UI with detailed fallback descriptions.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600 font-bold font-mono">✓</span>
              <span><strong>Follow-up Projections:</strong> Calculates what variables were missing from the prompt dynamically to output custom follow-up text.</span>
            </li>
          </ul>
        </div>

        {/* Column 3: Assumptions & Pricing Definitions */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-slate-900 text-base leading-none">
                3. Key Assumptions & Price Rules
              </h3>
              <p className="text-xs text-slate-400 mt-1">Realistic market metrics</p>
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed mb-1">
            The dataset is structured following local Saudi market pricing metrics as of mid-2026:
          </p>
          <ul className="space-y-2.5 text-xs text-slate-600 pl-4 list-disc marker:text-amber-500">
            <li>
              <strong>Monthly Lease Norm:</strong> Budget rentals (such as studios and 2BR flats) are evaluated on a <em>monthly price</em> layout (e.g. 5,000 SAR/month) typical of luxury serviced rentals in Riyadh or Jeddah Ash Shati.
            </li>
            <li>
              <strong>Villas/Townhouse Sales:</strong> Purchases are listed with <em>total capital cost</em> values (e.g., 2.1-5.2 Million SAR) denoting freehold land investments.
            </li>
            <li>
              <strong>Parking Mandatory:</strong> Premium properties in dense areas (like Shati or Malqa) assume dedicated space as crucial, giving high rating coefficients to parking attributes.
            </li>
          </ul>
        </div>

        {/* Column 4: System Limitations & Roadmap */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-slate-900 text-base leading-none">
                4. Match Limitations & Roadmap
              </h3>
              <p className="text-xs text-slate-400 mt-1">Production path scaling</p>
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed mb-1">
            Our current sandbox architecture has room to grow into an enterprise platform:
          </p>
          <ul className="space-y-2 text-xs text-slate-600">
            <li className="flex gap-2">
              <span className="text-rose-500 font-semibold font-mono">⚠️</span>
              <span><strong>Static Dataset Ceiling:</strong> Currently capped at 33 pre-loaded listings. Expanding to a MongoDB, Cloud SQL, or Firestore cluster will support live MLS syncing.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-rose-500 font-semibold font-mono">⚠️</span>
              <span><strong>Strict Price Constraints:</strong> Budget criteria are strictly evaluated. Hybrid models implementing fuzzy budget thresholds could recommend 5% over-budget gems.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-rose-500 font-semibold font-mono">⚠️</span>
              <span><strong>Future Upgrade (Vector Search):</strong> Introducing pgvector embeddings inside Cloud SQL will enable direct cosine similarity matching of natural language text.</span>
            </li>
          </ul>
        </div>

      </div>

    </div>
  );
}
