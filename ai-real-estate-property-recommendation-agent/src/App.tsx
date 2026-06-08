import React, { useState, useEffect, useRef } from "react";
import { 
  Building2, 
  Sparkles, 
  Send, 
  Database, 
  BookOpen, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle, 
  Compass, 
  Trash2, 
  Filter, 
  ArrowRight, 
  Home, 
  Bed, 
  Bath, 
  Maximize, 
  Check, 
  RotateCcw,
  Search,
  BadgeAlert
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Property, SearchCriteria, Recommendation, AgentResponse, ChatMessage } from "./types";
import { PropertyCard } from "./components/PropertyCard";
import { AgentSpecs } from "./components/AgentSpecs";

// The 5 mandatory Test Pre-sets satisfying the "at least 5 test examples" requirement
const PRESET_EXAMPLES = [
  {
    id: "test-1",
    label: "Riyadh Budget Studio",
    prompt: "I need a furnished 1-bedroom studio apartment in Riyadh under 7,000 SAR/month with parking.",
    short: "Riyadh Studio < 7K"
  },
  {
    id: "test-2",
    label: "Jeddah Seafront Luxury",
    prompt: "I want a luxury seafront furnished studio for rent in Jeddah, Ash Shati, with sea views and parking.",
    short: "Jeddah Sea view Studio"
  },
  {
    id: "test-3",
    label: "Dammam Ocean Villa Buy",
    prompt: "Looking to buy a modern seafront family villa in Dammam Al-Hamra under 6,000,000 SAR with a pool and 5 bedrooms.",
    short: "Dammam Beach Villa Buy"
  },
  {
    id: "test-4",
    label: "Dammam Single Budget",
    prompt: "I need a budget rental apartment for single in Dammam under 2,500 SAR/month, unfurnished.",
    short: "Dammam Single Flat < 2.5K"
  },
  {
    id: "test-5",
    label: "Riyadh Family Suite",
    prompt: "I need a cozy, fully furnished 2-bedroom family apartment in Riyadh Al-Yasmin with parking.",
    short: "Riyadh 2BR Al-Yasmin"
  }
];

export default function App() {
  const [promptInput, setPromptInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"agent" | "database" | "specs">("agent");
  
  // Property database and live status
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [currentResponse, setCurrentResponse] = useState<AgentResponse | null>(null);
  
  // Interactive database explorer filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCity, setFilterCity] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [filterPurpose, setFilterPurpose] = useState("all");
  const [filterFurnished, setFilterFurnished] = useState("all");

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: "initial-welcome",
      role: "assistant",
      content: "Welcome to Sakan AI! I am your smart, private real estate advisor for Riyadh, Jeddah, and Dammam. Describe your real estate requirements in natural language and I will extract your preferences precisely, matching them with our exclusive portfolio to find your ideal home.\n\nPlease select one of the quick test examples below or enter your search queries in the entry bar to try it out immediately!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Fetch verified property dataset (33 listings) on Mount
  useEffect(() => {
    fetch("/api/properties")
      .then((res) => res.json())
      .then((data) => {
        setAllProperties(data);
      })
      .catch((err) => console.error("Could not fetch property databank:", err));
  }, []);

  // Auto Scroll Chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, loading]);

  // Handle Search Submission
  const handleSearchSubmit = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMessageText = textToSend.trim();
    setPromptInput("");
    setLoading(true);

    // Save user message to chat history
    const userMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      role: "user",
      content: userMessageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory((prev) => [...prev, userMsg]);
    setActiveTab("agent");

    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: userMessageText })
      });

      if (!res.ok) {
        throw new Error(`Server returned status code: ${res.status}`);
      }

      const data = await res.json();

      // Formulate agent message
      const agentMsg: ChatMessage = {
        id: "msg-" + Date.now() + "-reply",
        role: "assistant",
        content: data.message,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        agentResponse: {
          message: data.message,
          extractedCriteria: data.extractedCriteria,
          recommendedProperties: data.recommendedProperties || [],
          followUpQuestions: data.followUpQuestions || []
        }
      };

      setCurrentResponse({
        message: data.message,
        extractedCriteria: data.extractedCriteria,
        recommendedProperties: data.recommendedProperties || [],
        followUpQuestions: data.followUpQuestions || []
      });

      setChatHistory((prev) => [...prev, agentMsg]);

    } catch (error: any) {
      console.error("Failed to query property matcher:", error);
      
      const errorMessageReply: ChatMessage = {
        id: "msg-" + Date.now() + "-error",
        role: "assistant",
        content: "I'm sorry, I encountered a temporary technical issue while processing your real estate request. Could you please try again?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setChatHistory((prev) => [...prev, errorMessageReply]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    setChatHistory([
      {
        id: "initial-welcome",
        role: "assistant",
        content: "Welcome to Sakan AI! Your real estate search session has been successfully reset. How can I assist you today?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setCurrentResponse(null);
  };

  // Filter conditions for the Database Explorer
  const filteredProperties = allProperties.filter((prop) => {
    const matchesSearch = 
      prop.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prop.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prop.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prop.propertyId.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCity = filterCity === "all" || prop.city.toLowerCase() === filterCity.toLowerCase();
    const matchesType = filterType === "all" || prop.propertyType.toLowerCase() === filterType.toLowerCase();
    const matchesPurpose = filterPurpose === "all" || prop.rentSale.toLowerCase() === filterPurpose.toLowerCase();
    const matchesFurnished = filterFurnished === "all" || prop.furnishingStatus.toLowerCase() === filterFurnished.toLowerCase();

    return matchesSearch && matchesCity && matchesType && matchesPurpose && matchesFurnished;
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col antialiased selection:bg-blue-500 selection:text-white">
      
      {/* 1. Main Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 text-white p-2 rounded-xl flex items-center justify-center shadow-sm">
            <Building2 className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-sans font-bold text-slate-900 tracking-tight text-lg">
                Sakan AI
              </h1>
              <span className="bg-blue-50 text-blue-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-blue-100">
                AI Agent
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Real Estate Property Recommendation Agent
            </p>
          </div>
        </div>

        {/* Dynamic Desktop Navigation Tabs */}
        <div className="flex bg-slate-100/80 p-1 rounded-xl border border-slate-200/50">
          <button
            onClick={() => setActiveTab("agent")}
            className={`cursor-pointer px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === "agent" 
                ? "bg-white text-slate-950 shadow-xs" 
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            AI Search Agent
          </button>
          
          <button
            onClick={() => setActiveTab("database")}
            className={`cursor-pointer px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === "database" 
                ? "bg-white text-slate-950 shadow-xs" 
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <Database className="w-3.5 h-3.5 text-slate-500" />
            Dataset Explorer ({allProperties.length})
          </button>

          <button
            onClick={() => setActiveTab("specs")}
            className={`cursor-pointer px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === "specs" 
                ? "bg-white text-slate-950 shadow-xs" 
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-500" />
            Methodology & Docs
          </button>
        </div>
      </header>

      {/* 2. Main Page Layout (Responsive Two-Column Dashboard) */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        
        {/* LEFT COLUMN: Conversational Terminal & LLM Extraction Badgers (5 Grid Cols span on desktop) */}
        <section className="lg:col-span-5 flex flex-col bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden h-[calc(100vh-140px)] min-h-[500px]">
          
          {/* Chat Panel Header */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-bold text-slate-700 tracking-tight">Sakan AI Terminal</span>
            </div>
            
            <button
              onClick={handleClearHistory}
              title="Reset Chat Sessions"
              className="p-1 px-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 text-[11px] font-semibold rounded-lg flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
            >
              <RotateCcw className="w-3" />
              Reset
            </button>
          </div>

          {/* Scrolling Chat Bubble Arena */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
            {chatHistory.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                {/* Message Capsule */}
                <div className={`max-w-[85%] rounded-2xl p-4 shadow-2xs leading-relaxed text-xs ${
                  msg.role === "user"
                    ? "bg-slate-900 text-white rounded-br-none"
                    : "bg-white border border-slate-100 text-slate-850 rounded-bl-none"
                }`}>
                  <p className="whitespace-pre-line">{msg.content}</p>
                </div>
                
                {/* Timestamp */}
                <span className="text-[10px] text-slate-400 font-mono mt-1 px-1 flex items-center gap-1">
                  <span>{msg.timestamp}</span>
                  {msg.role === "assistant" && (
                    <>
                      <span>•</span>
                      <span className="text-[9px] text-emerald-600 font-semibold bg-emerald-50 px-1 rounded-sm">Secure Connected</span>
                    </>
                  )}
                </span>
              </div>
            ))}

            {loading && (
              <div className="flex items-start gap-2.5">
                <div className="bg-white border border-slate-100 rounded-2xl rounded-bl-none p-4 shadow-2xs flex items-center gap-3">
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs text-slate-500 font-medium">Sakan AI is querying database catalogs...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Test Examples Selector (Pills showing 5 pre-saved tests) */}
          <div className="px-4 py-3 bg-slate-50/80 border-t border-slate-100">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Sparkles className="w-3 text-blue-500" />
              5 Pre-loaded Test Examples:
            </p>
            <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto pr-1">
              {PRESET_EXAMPLES.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleSearchSubmit(preset.prompt)}
                  disabled={loading}
                  className="bg-white hover:bg-blue-50/50 border border-slate-200 hover:border-blue-200 text-slate-700 text-[10px] font-semibold py-1 px-2.5 rounded-lg transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block"></span>
                  {preset.short}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Interactive Input Bar */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSearchSubmit(promptInput);
            }} 
            className="p-3 bg-white border-t border-slate-150 flex gap-2"
          >
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Search: e.g., rent apartment in Riyadh Al-Narjis under budget 6500..."
              disabled={loading}
              className="flex-1 bg-slate-50 border border-slate-250/80 rounded-xl px-4 py-2.5 text-xs text-slate-850 placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!promptInput.trim() || loading}
              className="bg-slate-900 text-white hover:bg-slate-850 p-2.5 px-4 rounded-xl flex items-center justify-center transition-all disabled:opacity-40 disabled:scale-100 cursor-pointer text-xs font-semibold gap-1 shrink-0"
            >
              <span>Search</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </section>

        {/* RIGHT COLUMN: Results, Property Databank list, and Speclistings (7 Grid Cols span on desktop) */}
        <section className="lg:col-span-7 flex flex-col h-[calc(100vh-140px)] min-h-[500px]">
          
          <AnimatePresence mode="wait">
            
            {/* View Tab 1: AI Agent recommendations of 3-5 Properties */}
            {activeTab === "agent" && (
              <motion.div
                key="agent-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col h-full overflow-hidden"
              >
                {/* Analysis Extraction Head Board */}
                {currentResponse && (
                  <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs mb-4">
                    <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5 flex items-center gap-1">
                      <Compass className="w-3.5 text-blue-600" />
                      Live AI Extraction Analysis:
                    </h3>
                    
                    <div className="flex flex-wrap gap-2">
                      {currentResponse.extractedCriteria?.city && (
                        <span className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-semibold py-1 px-2.5 rounded-lg border border-slate-200">
                          City: {currentResponse.extractedCriteria.city}
                        </span>
                      )}
                      {currentResponse.extractedCriteria?.district && (
                        <span className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-semibold py-1 px-2.5 rounded-lg border border-slate-200">
                          District: {currentResponse.extractedCriteria.district}
                        </span>
                      )}
                      {currentResponse.extractedCriteria?.budget && (
                        <span className="bg-violet-50 text-violet-700 text-[10px] font-semibold py-1 px-2.5 rounded-lg border border-violet-100">
                          Max Budget: {currentResponse.extractedCriteria.budget.toLocaleString()} SAR
                        </span>
                      )}
                      {currentResponse.extractedCriteria?.propertyType && (
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-semibold py-1 px-2.5 rounded-lg border border-emerald-100">
                          Type: {currentResponse.extractedCriteria.propertyType}
                        </span>
                      )}
                      {currentResponse.extractedCriteria?.rentSale && (
                        <span className="bg-sky-50 text-sky-700 text-[10px] font-semibold py-1 px-2.5 rounded-lg border border-sky-100">
                          Lease Goal: {currentResponse.extractedCriteria.rentSale === 'rent' ? 'Rent' : 'Buy'}
                        </span>
                      )}
                      {currentResponse.extractedCriteria?.bedrooms && (
                        <span className="bg-amber-50 text-amber-700 text-[10px] font-semibold py-1 px-2.5 rounded-lg border border-amber-100">
                          Bedrooms: {currentResponse.extractedCriteria.bedrooms}
                        </span>
                      )}
                      {currentResponse.extractedCriteria?.bathrooms && (
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] font-semibold py-1 px-2.5 rounded-lg border border-indigo-100">
                          Bathrooms: {currentResponse.extractedCriteria.bathrooms}
                        </span>
                      )}
                      {currentResponse.extractedCriteria?.parking !== undefined && (
                        <span className={`text-[10px] font-semibold py-1 px-2.5 rounded-lg border ${
                          currentResponse.extractedCriteria.parking 
                            ? "bg-slate-100 text-slate-800 border-slate-200" 
                            : "bg-slate-55/60 text-slate-500 border-slate-150"
                        }`}>
                          Garage Required: {currentResponse.extractedCriteria.parking ? "Yes" : "No"}
                        </span>
                      )}
                      {currentResponse.extractedCriteria?.furnishingStatus && (
                        <span className="bg-rose-50 text-rose-700 text-[10px] font-semibold py-1 px-2.5 rounded-lg border border-rose-100">
                          Furnish: {currentResponse.extractedCriteria.furnishingStatus}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                  
                  {/* Results Heading Status */}
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-blue-500" />
                      {currentResponse?.recommendedProperties && currentResponse.recommendedProperties.length > 0 
                        ? `AI Recommended Property Suggestions (${currentResponse.recommendedProperties.length})`
                        : "Sakan AI Search Assistant"}
                    </h2>
                  </div>

                  {currentResponse?.recommendedProperties && currentResponse.recommendedProperties.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {currentResponse.recommendedProperties.map((rec) => {
                        const matchedProp = allProperties.find(p => p.propertyId === rec.propertyId);
                        
                        if (!matchedProp) {
                          return (
                            <div key={rec.propertyId} className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-3 text-xs flex items-center gap-2">
                              <BadgeAlert className="w-4 h-4 shrink-0" />
                              <span>Reference warning: AI requested property ID '{rec.propertyId}' which does not exist in the database.</span>
                            </div>
                          );
                        }

                        return (
                          <PropertyCard
                            key={matchedProp.propertyId}
                            property={matchedProp}
                            alignmentScore={rec.alignmentScore}
                            aiReason={rec.reason}
                            showAIBadges={true}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    // Idle/Welcome state if no searches queried yet
                    <div className="bg-white border border-slate-200 border-dashed rounded-2xl p-10 text-center space-y-4 flex flex-col items-center justify-center h-[350px]">
                      <div className="bg-slate-100 text-slate-700 p-4 rounded-full flex items-center justify-center">
                        <Sparkles className="w-8 h-8 text-blue-500" />
                      </div>
                      <div className="max-w-md">
                        <h3 className="font-bold text-slate-800 text-sm mb-1">
                          No searches queried or matches made yet!
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed mb-4">
                          Enter your property requirements in natural language into the Sakan AI search Terminal, or select one of our pre-saved test scenarios below the input block to populate properties instantly!
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Follow-up Questions Board if any exist */}
                  {currentResponse?.followUpQuestions && currentResponse.followUpQuestions.length > 0 && (
                    <div className="bg-sky-50 border border-sky-100 rounded-xl p-4 shadow-3xs mt-4">
                      <h4 className="text-xs font-bold text-sky-800 flex items-center gap-1.5 mb-2">
                        <HelpCircle className="w-4 h-4 text-sky-600" />
                        Suggested Follow-up Questions:
                      </h4>
                      <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
                        To help narrow down your real estate search, could you clarify these minor missing points?
                      </p>
                      <ul className="space-y-1.5 pl-1.5 list-none">
                        {currentResponse.followUpQuestions.map((q, idx) => (
                          <li key={idx} className="flex items-start gap-1.5 text-xs font-medium text-slate-700">
                            <span className="text-sky-600 font-bold">•</span>
                            <span>{q}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                </div>
              </motion.div>
            )}

            {/* View Tab 2: Interactive Database Explorer (All 33 Properties) */}
            {activeTab === "database" && (
              <motion.div
                key="database-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col h-full overflow-hidden"
              >
                {/* Search & Global Filter Panels */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-3xs mb-4 space-y-3.5">
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search property catalog by keyword, title, district, or ID..."
                      className="flex-1 bg-transparent text-xs text-slate-800 focus:outline-hidden"
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery("")}
                        className="text-slate-400 hover:text-slate-950 text-xs px-1 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {/* Multi-Filter Bar selectors */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">City</label>
                      <select
                        value={filterCity}
                        onChange={(e) => setFilterCity(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2 font-medium"
                      >
                        <option value="all">All Cities</option>
                        <option value="Riyadh">Riyadh</option>
                        <option value="Jeddah">Jeddah</option>
                        <option value="Dammam">Dammam</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Property Type</label>
                      <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2 font-medium"
                      >
                        <option value="all">All Types</option>
                        <option value="apartment">Apartment</option>
                        <option value="villa">Villa</option>
                        <option value="studio">Studio</option>
                        <option value="townhouse">Townhouse</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Purpose/Contract</label>
                      <select
                        value={filterPurpose}
                        onChange={(e) => setFilterPurpose(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2 font-medium"
                      >
                        <option value="all">All Purposes</option>
                        <option value="rent">Rent</option>
                        <option value="sale">Buy/Sale</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Furnishing Status</label>
                      <select
                        value={filterFurnished}
                        onChange={(e) => setFilterFurnished(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2 font-medium"
                      >
                        <option value="all">All Statuses</option>
                        <option value="furnished">Furnished</option>
                        <option value="semi-furnished">Semi-Furnished</option>
                        <option value="unfurnished">Unfurnished</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Properties Scroll Grid */}
                <div className="flex-1 overflow-y-auto pr-1">
                  <div className="flex items-center justify-between mb-3 text-xs bg-slate-100 p-2.5 rounded-lg px-4 border border-slate-200 text-slate-500 font-medium">
                    <span>Showing <strong>{filteredProperties.length}</strong> of {allProperties.length} total properties in catalog</span>
                    <span className="text-[10px] font-mono uppercase bg-slate-200 px-2 py-0.5 rounded-sm">Verified Sandbox Dataset</span>
                  </div>

                  {filteredProperties.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredProperties.map((prop) => (
                        <PropertyCard
                          key={prop.propertyId}
                          property={prop}
                          onSelect={() => handleSearchSubmit(`Tell me about property ID ${prop.propertyId}`)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center space-y-3">
                      <Compass className="w-10 h-10 text-slate-300 mx-auto" />
                      <h4 className="font-bold text-slate-700 text-xs">No properties found matching filters</h4>
                      <p className="text-xs text-slate-400">Try loosening your filter queries or search term to see more results.</p>
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setFilterCity("all");
                          setFilterType("all");
                          setFilterPurpose("all");
                          setFilterFurnished("all");
                        }}
                        className="p-2 px-4 bg-slate-900 text-white font-semibold text-xs rounded-xl hover:bg-slate-800 transition-all cursor-pointer"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* View Tab 3: Match Logic Specifications & Methodology */}
            {activeTab === "specs" && (
              <motion.div
                key="specs-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col h-full overflow-hidden"
              >
                <div className="flex-1 overflow-y-auto pr-1">
                  <AgentSpecs />
                </div>
              </motion.div>
            )}

          </AnimatePresence>

        </section>

      </main>

      {/* 3. Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-6 text-center text-xs mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-mono text-[10px]">
            Sakan AI Property Agent System • Platform Sandbox build: v2.5.3 (google/gemini-2.5-flash via OpenRouter)
          </p>
          <div className="flex gap-4">
            <span className="text-slate-400 text-[11px] font-sans">© 2026 Sakan. Cloud Integrated Platform. All Rights Reserved.</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
