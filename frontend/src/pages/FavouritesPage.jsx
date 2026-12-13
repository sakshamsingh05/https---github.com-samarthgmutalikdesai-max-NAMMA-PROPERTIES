import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { apiRequest } from '../api';
import PropertyCard from '../components/PropertyCard';

export default function FavouritesPage() {
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavourites = () => {
    setLoading(true);
    apiRequest('/favourites')
      .then((res) => setFavourites(res.favourites || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFavourites();
  }, []);

  const handleToggleFavourite = async (propertyId) => {
    try {
      await apiRequest(`/favourites/${propertyId}`, { method: 'POST' });
      setFavourites((prev) => prev.filter((p) => p.property_id !== propertyId));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
          <Heart className="w-7 h-7 text-emerald-600 fill-emerald-600" />
          Saved Favourites
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Properties you shortlisted for comparison and visits.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : favourites.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <Heart className="w-12 h-12 text-emerald-200 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">No favourites yet</h2>
          <p className="text-sm text-slate-500 mt-1">
            Tap the heart icon on any listing to save it here.
          </p>
          <Link
            to="/"
            className="mt-5 inline-block px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
          >
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favourites.map((property) => (
            <PropertyCard
              key={property.property_id}
              property={property}
              onToggleFavourite={handleToggleFavourite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
