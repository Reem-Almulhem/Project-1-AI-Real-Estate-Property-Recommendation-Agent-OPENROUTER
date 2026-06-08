export interface Property {
  propertyId: string;
  title: string;
  city: string;
  district: string;
  propertyType: 'apartment' | 'villa' | 'studio' | 'townhouse' | string;
  rentSale: 'rent' | 'sale';
  price: number; // monthly for rent, total for sale
  bedrooms: number;
  bathrooms: number;
  area: number; // sqm
  parking: boolean;
  furnishingStatus: 'furnished' | 'semi-furnished' | 'unfurnished' | string;
  description: string;
  imageUrl?: string;
  label: 'synthetic' | 'real';
}

export interface SearchCriteria {
  city?: string;
  district?: string;
  budget?: number;
  propertyType?: string;
  rentSale?: 'rent' | 'sale';
  bedrooms?: number;
  bathrooms?: number;
  parking?: boolean;
  furnishingStatus?: string;
  preferences?: string[];
}

export interface Recommendation {
  propertyId: string;
  alignmentScore: number; // e.g. 95
  reason: string; // Dynamic natural explanation of why this property fits the user's specific request
}

export interface AgentResponse {
  message: string;
  extractedCriteria?: SearchCriteria;
  recommendedProperties?: Recommendation[];
  followUpQuestions?: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  agentResponse?: AgentResponse; // Dynamic JSON structure from OpenRouter
  isExample?: boolean;
}
