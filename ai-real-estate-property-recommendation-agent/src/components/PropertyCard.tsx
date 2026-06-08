import React from "react";
import { 
  Building2, 
  Bed, 
  Bath, 
  Maximize, 
  Car, 
  Sparkles, 
  Tag, 
  Compass, 
  Eye, 
  CheckCircle2, 
  BadgeHelp 
} from "lucide-react";
import { Property } from "../types";
import { motion } from "motion/react";

interface PropertyCardProps {
  key?: string | number;
  property: Property;
  alignmentScore?: number;
  aiReason?: string;
  onSelect?: () => void;
  showAIBadges?: boolean;
}

export function PropertyCard({ 
  property, 
  alignmentScore, 
  aiReason, 
  onSelect, 
  showAIBadges = false 
}: PropertyCardProps) {
  
  const isRent = property.rentSale === "rent";
  const formattedPrice = property.price.toLocaleString();

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col h-full group"
    >
      {/* Property Image & Badges */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
        <img 
          src={property.imageUrl || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=500&q=80"} 
          alt={property.title} 
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Purpose Badge (Rent/Sale) */}
        <span className={`absolute top-3 left-3 px-2.5 py-1 text-xs font-semibold rounded-full uppercase tracking-wider shadow-sm ${
          isRent 
            ? "bg-sky-50 text-sky-700 border border-sky-200" 
            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
        }`}>
          {isRent ? "Rent" : "Buy"}
        </span>

        {/* Database Status Label (Synthetic vs Real) */}
        <span className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-xs text-white/90 px-2 py-0.5 text-[10px] font-mono rounded-md shadow-xs uppercase tracking-wider">
          {property.label === "synthetic" ? "Synthetic Listing" : "Verified Real"}
        </span>

        {/* Price & Location Overlay */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent p-4 flex flex-col justify-end">
          <div className="flex items-baseline gap-1 text-white">
            <span className="text-xl font-bold tracking-tight">{formattedPrice}</span>
            <span className="text-xs text-slate-200 font-medium">SAR {isRent ? "/ month" : ""}</span>
          </div>
          <p className="text-xs text-slate-200 flex items-center gap-1 mt-0.5">
            <Compass className="w-3" />
            {property.city}, {property.district}
          </p>
        </div>
      </div>

      {/* Property Body */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-sans font-semibold text-slate-900 text-base leading-snug group-hover:text-blue-600 transition-colors duration-200">
            {property.title}
          </h3>
          <span className="bg-slate-50 text-slate-600 border border-slate-200/60 rounded-lg px-2 py-1 text-xs font-medium capitalize shrink-0 flex items-center gap-1">
            <Building2 className="w-3" />
            {property.propertyType}
          </span>
        </div>

        <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed flex-1">
          {property.description}
        </p>

        {/* Key Features / Amenities */}
        <div className="grid grid-cols-4 gap-2 py-3 border-t border-slate-100 text-slate-600 mb-4 bg-slate-50/50 rounded-xl px-2.5">
          <div className="flex flex-col items-center justify-center text-center">
            <Bed className="w-4 h-4 text-slate-500 mb-0.5" />
            <span className="text-[11px] font-semibold text-slate-800">{property.bedrooms} Bed</span>
          </div>
          <div className="flex flex-col items-center justify-center text-center">
            <Bath className="w-4 h-4 text-slate-500 mb-0.5" />
            <span className="text-[11px] font-semibold text-slate-800">{property.bathrooms} Bath</span>
          </div>
          <div className="flex flex-col items-center justify-center text-center">
            <Maximize className="w-4 h-4 text-slate-500 mb-0.5" />
            <span className="text-[10px] font-semibold text-slate-800">{property.area} m²</span>
          </div>
          <div className="flex flex-col items-center justify-center text-center">
            <Car className={`w-4 h-4 mb-0.5 ${property.parking ? "text-blue-500" : "text-slate-300"}`} />
            <span className="text-[11px] font-semibold text-slate-800">{property.parking ? "Parking" : "None"}</span>
          </div>
        </div>

        {/* Furnished status */}
        <div className="flex items-center gap-2 mb-4 text-xs font-medium text-slate-500">
          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-sm capitalize text-[10px] tracking-wide">
            {property.furnishingStatus}
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
          <span className="text-[11px] uppercase text-slate-400 font-mono font-semibold">ID: {property.propertyId}</span>
        </div>

        {/* AI Recommendation Context */}
        {showAIBadges && alignmentScore !== undefined && (
          <div className="mt-auto border-t border-dashed border-sky-100 pt-3.5 bg-blue-50/50 -mx-5 -mb-5 p-5 rounded-b-2xl">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="flex items-center gap-1 text-xs font-semibold text-blue-800">
                <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
                Sakan AI Recommendation
              </span>
              <span className="bg-blue-600 text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                {alignmentScore}% Match
              </span>
            </div>
            
            {aiReason && (
              <p className="text-[11px] text-slate-600 leading-relaxed italic bg-white/80 p-2.5 rounded-lg border border-blue-100/60 shadow-2xs">
                "{aiReason}"
              </p>
            )}
          </div>
        )}

        {/* General Action Button */}
        {!showAIBadges && onSelect && (
          <button
            onClick={onSelect}
            className="w-full mt-auto bg-slate-900 text-white rounded-xl py-2 text-xs font-semibold hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5" />
            Show Details
          </button>
        )}
      </div>
    </motion.div>
  );
}
