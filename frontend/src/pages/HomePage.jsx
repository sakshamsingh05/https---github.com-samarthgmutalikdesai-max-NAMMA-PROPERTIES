import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, Leaf, Building2, TrainFront, ArrowUpDown } from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import PropertyCard from '../components/PropertyCard';

const INITIAL_FILTERS = {
  search: '',
  locality: 'All',
  minPrice: '',
  maxPrice: '',
  bhk: 'All',
  propertyType: 'All',
  furnishing: 'All',
  ecoOnly: false,
  sort: 'newest'
};

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [properties, setProperties] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => {
    apiRequest('/properties/meta')
      .then((res) => setLocations(res.locations || []))
      .catch(() => {});
  }, []);

  const fetchProperties = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (activeFilters.search) params.set('search', activeFilters.search);
      if (activeFilters.locality !== 'All') params.set('locality', activeFilters.locality);
      if (activeFilters.minPrice) params.set('minPrice', activeFilters.minPrice);
      if (activeFilters.maxPrice) params.set('maxPrice', activeFilters.maxPrice);
      if (activeFilters.bhk !== 'All') params.set('bhk', activeFilters.bhk);
      if (activeFilters.propertyType !== 'All') params.set('propertyType', activeFilters.propertyType);
      if (activeFilters.furnishing !== 'All') params.set('furnishing', activeFilters.furnishing);
      if (activeFilters.ecoOnly) params.set('ecoOnly', 'true');
      if (activeFilters.sort) params.set('sort', activeFilters.sort);

      const res = await apiRequest(`/properties?${params.toString()}`);
      setProperties(res.properties || []);
    } catch (err) {
      setError(err.message || 'Failed to load properties');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProperties(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters, fetchProperties]);

  const handleToggleFavourite = async (propertyId) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    try {
      const res = await apiRequest(`/favourites/${propertyId}`, { method: 'POST' });
      setProperties((prev) =>
        prev.map((p) =>
          p.property_id === propertyId ? { ...p, is_favourited: res.is_favourited } : p
        )
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-100 text-xs font-semibold mb-4">
              <Leaf className="w-3.5 h-3.5 text-emerald-300" />
              Curated Bengaluru Homes • Verified Owners • Sustainability Insights
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Find your next <span className="text-emerald-300">greener home</span> in Namma Bengaluru.
            </h1>
            <p className="mt-4 text-emerald-100/90 text-base sm:text-lg max-w-2xl">
              Explore apartments, villas, studios, and co-living spaces across Indiranagar, Koramangala, Whitefield, and more — powered by real-time MySQL search &amp; market analytics.
            </p>
          </div>

          {/* Modern Search Bar */}
          <div className="mt-8 bg-white rounded-2xl p-3 shadow-2xl shadow-emerald-950/30 border border-emerald-100 text-slate-900">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-5 relative">
                <Search className="w-5 h-5 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  placeholder="Search by title, street, or locality (e.g. Indiranagar)..."
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>

              <div className="md:col-span-3">
                <select
                  value={filters.locality}
                  onChange={(e) => setFilters({ ...filters, locality: e.target.value })}
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="All">All Localities</option>
                  {locations.map((loc) => (
                    <option key={loc.location_id} value={loc.locality_name}>
                      {loc.locality_name} ({loc.zone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  value={filters.bhk}
                  onChange={(e) => setFilters({ ...filters, bhk: e.target.value })}
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="All">Any BHK</option>
                  <option value="0">Studio / 1RK</option>
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4+">4+ BHK</option>
                </select>
              </div>

              <div className="md:col-span-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters
                </button>
              </div>
            </div>
          </div>

          {/* Quick Trust Highlights */}
          <div className="mt-6 flex flex-wrap gap-6 text-xs sm:text-sm text-emerald-100 font-medium">
            <span className="inline-flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-300" />
              100% Verified Listings
            </span>
            <span className="inline-flex items-center gap-2">
              <TrainFront className="w-4 h-4 text-emerald-300" />
              Namma Metro Proximity Tracking
            </span>
            <span className="inline-flex items-center gap-2">
              <Leaf className="w-4 h-4 text-emerald-300" />
              Solar &amp; Rainwater Eco-Badges
            </span>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Advanced Filter Bar */}
        {showFilters && (
          <div className="mb-8 bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4" />
                Advanced Filters
              </h2>
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset all
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Min Rent (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="e.g. 15000"
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Max Rent (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="e.g. 60000"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Property Type</label>
                <select
                  value={filters.propertyType}
                  onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="All">All Types</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Villa">Villa</option>
                  <option value="Independent House">Independent House</option>
                  <option value="Studio">Studio</option>
                  <option value="PG / Co-living">PG / Co-living</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Furnishing</label>
                <select
                  value={filters.furnishing}
                  onChange={(e) => setFilters({ ...filters, furnishing: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="All">Any Furnishing</option>
                  <option value="Fully Furnished">Fully Furnished</option>
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Unfurnished">Unfurnished</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <ArrowUpDown className="w-3 h-3" /> Sort By
                </label>
                <select
                  value={filters.sort}
                  onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="rent_asc">Rent: Low to High</option>
                  <option value="rent_desc">Rent: High to Low</option>
                  <option value="area_desc">Largest Area</option>
                  <option value="metro_asc">Nearest to Metro</option>
                </select>
              </div>

              <div className="flex items-end">
                <label className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50/70 cursor-pointer hover:bg-emerald-50">
                  <input
                    type="checkbox"
                    checked={filters.ecoOnly}
                    onChange={(e) => setFilters({ ...filters, ecoOnly: e.target.checked })}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                    <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                    Eco-Certified Only
                  </span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Available Rental Properties
            </h2>
            <p className="text-sm text-slate-500">
              Showing <span className="font-bold text-emerald-700">{properties.length}</span> matching properties from MySQL
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 rounded-2xl bg-slate-200/70 animate-pulse" />
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <Building2 className="w-12 h-12 text-emerald-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No properties match your filters</h3>
            <p className="text-sm text-slate-500 mt-1">Try widening your price range or clearing a filter.</p>
            <button
              onClick={resetFilters}
              className="mt-4 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <PropertyCard
                key={property.property_id}
                property={property}
                onToggleFavourite={handleToggleFavourite}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
