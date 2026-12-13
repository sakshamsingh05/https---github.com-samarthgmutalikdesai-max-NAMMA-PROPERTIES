import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Leaf,
  TrainFront,
  Calendar,
  Phone,
  User,
  CheckCircle2,
  Sparkles,
  TrendingDown
} from 'lucide-react';
import { apiRequest, formatINR, formatBHK } from '../api';
import { useAuth } from '../context/AuthContext';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [property, setProperty] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [bookingForm, setBookingForm] = useState({
    visit_date: '2026-12-20',
    move_in_date: '2027-01-01',
    notes: ''
  });
  const [bookingMsg, setBookingMsg] = useState({ type: '', text: '' });
  const [submittingBooking, setSubmittingBooking] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/properties/${id}`)
      .then((res) => {
        setProperty(res.property);
        setActiveImage(res.property.image_url);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleToggleFavourite = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    try {
      const res = await apiRequest(`/favourites/${property.property_id}`, { method: 'POST' });
      setProperty((prev) => ({
        ...prev,
        is_favourited: res.is_favourited,
        favourite_count: prev.favourite_count + (res.is_favourited ? 1 : -1)
      }));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    setBookingMsg({ type: '', text: '' });
    setSubmittingBooking(true);
    try {
      const res = await apiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          property_id: property.property_id,
          ...bookingForm
        })
      });
      setBookingMsg({ type: 'success', text: res.message });
      setBookingForm((prev) => ({ ...prev, notes: '' }));
    } catch (err) {
      setBookingMsg({ type: 'error', text: err.message });
    } finally {
      setSubmittingBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="h-96 rounded-3xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Property not found</h2>
        <p className="text-slate-500 mt-2">{error}</p>
        <Link to="/" className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold">
          Back to Listings
        </Link>
      </div>
    );
  }

  const gallery = [
    property.image_url,
    ...(Array.isArray(property.gallery_urls) ? property.gallery_urls : [])
  ].filter(Boolean);

  const groupedAmenities = (property.amenities || []).reduce((acc, item) => {
    acc[item.category] = acc[item.category] || [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const localityAvg = property.locality_benchmark?.avg_monthly_rent
    ? Number(property.locality_benchmark.avg_monthly_rent)
    : null;
  const isBelowAvg = localityAvg && Number(property.monthly_rent) < localityAvg;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to all properties
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Gallery + Details */}
        <div className="lg:col-span-8 space-y-6">
          {/* Main Gallery */}
          <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
            <div className="relative h-80 sm:h-[420px] bg-emerald-50">
              <img src={activeImage} alt={property.title} className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-emerald-800 shadow">
                  {property.property_type}
                </span>
                {property.is_eco_certified && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow">
                    <Leaf className="w-3.5 h-3.5" />
                    Eco-Certified Home
                  </span>
                )}
              </div>
              <button
                onClick={handleToggleFavourite}
                className={`absolute top-4 right-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold shadow-lg transition-all ${
                  property.is_favourited
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white/95 text-slate-700 hover:text-emerald-700'
                }`}
              >
                <Heart className={`w-4 h-4 ${property.is_favourited ? 'fill-current' : ''}`} />
                {property.is_favourited ? 'Saved' : 'Save'} ({property.favourite_count})
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="p-3 flex gap-3 overflow-x-auto bg-slate-50 border-t border-slate-100">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(imgUrl)}
                    className={`h-16 w-24 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      activeImage === imgUrl ? 'border-emerald-600 scale-105' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Key Specs */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{property.title}</h1>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-600">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  {property.address_line}, {property.locality_name}, {property.city} - {property.pincode}
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-extrabold text-emerald-700">{formatINR(property.monthly_rent)}</p>
                <p className="text-xs font-semibold text-slate-500">
                  per month • Deposit {formatINR(property.security_deposit)}
                </p>
              </div>
            </div>

            {isBelowAvg && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold">
                <TrendingDown className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  Value Alert: Priced {formatINR(localityAvg - Number(property.monthly_rent))} below the{' '}
                  {property.locality_name} average rent ({formatINR(localityAvg)}/mo).
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-500 font-medium">Configuration</p>
                <p className="mt-1 font-bold text-slate-900 flex items-center gap-1.5">
                  <BedDouble className="w-4 h-4 text-emerald-600" />
                  {formatBHK(property.bhk)}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-500 font-medium">Bathrooms</p>
                <p className="mt-1 font-bold text-slate-900 flex items-center gap-1.5">
                  <Bath className="w-4 h-4 text-emerald-600" />
                  {property.bathrooms} Baths
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-500 font-medium">Carpet Area</p>
                <p className="mt-1 font-bold text-slate-900 flex items-center gap-1.5">
                  <Maximize2 className="w-4 h-4 text-emerald-600" />
                  {property.area_sqft} sq.ft
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-500 font-medium">Furnishing</p>
                <p className="mt-1 font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  {property.furnishing}
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-2">About this property</h2>
              <p className="text-slate-600 text-sm leading-relaxed">{property.description}</p>
            </div>

            {property.nearest_metro_station && (
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                    <TrainFront className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Nearest Metro: {property.nearest_metro_station}
                    </p>
                    <p className="text-xs text-slate-600">
                      {property.metro_distance_km} km away • {property.zone} Bengaluru
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-white text-emerald-700 border border-emerald-200">
                  {property.rent_per_sqft} ₹/sq.ft
                </span>
              </div>
            )}

            {/* Amenities by Category */}
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-4">Amenities &amp; Sustainability Features</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.entries(groupedAmenities).map(([category, items]) => (
                  <div
                    key={category}
                    className={`p-4 rounded-2xl border ${
                      category === 'Sustainability'
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-slate-50 border-slate-200/70'
                    }`}
                  >
                    <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 mb-2.5">
                      {category}
                    </p>
                    <ul className="space-y-1.5">
                      {items.map((am) => (
                        <li key={am.amenity_id} className="flex items-center gap-2 text-sm text-slate-700 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          {am.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Owner + Schedule Visit Form */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-lg shadow-emerald-900/5 sticky top-24 space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Listed by Verified Owner</p>
                <p className="font-bold text-slate-900">{property.owner_name}</p>
                {property.owner_phone && (
                  <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3" /> {property.owner_phone}
                  </p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-600" />
                Schedule a Visit / Book
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Available from <span className="font-bold text-slate-700">{String(property.available_from).slice(0, 10)}</span>
              </p>
            </div>

            {bookingMsg.text && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold ${
                  bookingMsg.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border border-red-200 text-red-700'
                }`}
              >
                {bookingMsg.text}
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Preferred Visit Date</label>
                <input
                  type="date"
                  required
                  value={bookingForm.visit_date}
                  onChange={(e) => setBookingForm({ ...bookingForm, visit_date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Expected Move-in Date</label>
                <input
                  type="date"
                  required
                  value={bookingForm.move_in_date}
                  onChange={(e) => setBookingForm({ ...bookingForm, move_in_date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Notes for Owner (Optional)</label>
                <textarea
                  rows={3}
                  value={bookingForm.notes}
                  onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                  placeholder="Preferred visit time, parking needs, etc."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={submittingBooking || property.status === 'Rented'}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 disabled:opacity-50 transition-colors"
              >
                {property.status === 'Rented'
                  ? 'Currently Rented'
                  : submittingBooking
                  ? 'Submitting...'
                  : user
                  ? 'Request Visit & Booking'
                  : 'Sign In to Book Visit'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
