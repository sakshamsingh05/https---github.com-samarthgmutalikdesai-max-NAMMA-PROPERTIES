import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, BedDouble, Maximize2, Leaf, TrainFront, Sparkles } from 'lucide-react';
import { formatINR, formatBHK } from '../api';

export default function PropertyCard({ property, onToggleFavourite }) {
  const handleFavClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleFavourite) {
      onToggleFavourite(property.property_id);
    }
  };

  return (
    <Link
      to={`/properties/${property.property_id}`}
      className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all duration-300 flex flex-col"
    >
      {/* Image Header */}
      <div className="relative h-52 overflow-hidden bg-emerald-50">
        <img
          src={property.image_url}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/95 text-emerald-800 shadow-sm">
            {property.property_type}
          </span>
          {property.is_eco_certified && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm">
              <Leaf className="w-3 h-3" />
              Eco-Certified
            </span>
          )}
          {property.status === 'Rented' && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500 text-white shadow-sm">
              Rented
            </span>
          )}
        </div>

        {/* Favourite Heart Button */}
        <button
          onClick={handleFavClick}
          title={property.is_favourited ? 'Remove from favourites' : 'Save to favourites'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-all ${
            property.is_favourited
              ? 'bg-emerald-600 text-white scale-105'
              : 'bg-white/90 text-slate-600 hover:text-emerald-600 hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${property.is_favourited ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom Price Overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
          <div>
            <span className="text-xl font-extrabold tracking-tight">{formatINR(property.monthly_rent)}</span>
            <span className="text-xs text-emerald-100 font-medium"> / month</span>
          </div>
          {property.metro_distance_km !== null && Number(property.metro_distance_km) <= 1.5 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950/80 text-emerald-200 text-[11px] font-semibold backdrop-blur-sm">
              <TrainFront className="w-3 h-3 text-emerald-400" />
              {property.metro_distance_km} km Metro
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-emerald-700 transition-colors line-clamp-1">
            {property.title}
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500">
            <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">
              {property.locality_name}, {property.city} ({property.zone})
            </span>
          </p>
        </div>

        {/* Specs Row */}
        <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-emerald-50/60 border border-emerald-100 text-xs">
          <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
            <BedDouble className="w-3.5 h-3.5 text-emerald-600" />
            <span>{formatBHK(property.bhk)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
            <Maximize2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{property.area_sqft} sqft</span>
          </div>
          <div className="flex items-center gap-1 text-emerald-800 font-semibold truncate">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">{property.furnishing.replace(' Furnished', '')}</span>
          </div>
        </div>

        {/* Amenities preview */}
        {Array.isArray(property.amenities) && property.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {property.amenities.slice(0, 3).map((amenity) => (
              <span
                key={amenity}
                className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600"
              >
                {amenity}
              </span>
            ))}
            {property.amenities.length > 3 && (
              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                +{property.amenities.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
