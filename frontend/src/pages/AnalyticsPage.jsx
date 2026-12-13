import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Leaf,
  TrainFront,
  TrendingDown,
  Building2,
  Database,
  Sparkles,
  IndianRupee
} from 'lucide-react';
import { apiRequest, formatINR, formatBHK } from '../api';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/analytics/overview')
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-6">
        <div className="h-32 rounded-3xl bg-slate-200 animate-pulse" />
        <div className="h-72 rounded-3xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-red-600 font-semibold">
        {error || 'Unable to load analytics'}
      </div>
    );
  }

  const { kpis, localityInsights, sustainabilityAdoption, transitEcoTiers, belowAvgDeals, bookingDemand } = data;
  const ecoPct = kpis.total_properties
    ? Math.round((Number(kpis.eco_certified_properties) / Number(kpis.total_properties)) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-700 rounded-3xl p-8 text-white shadow-lg">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-100 text-xs font-bold mb-3">
          <Database className="w-3.5 h-3.5" />
          Live MySQL Views, JOINs, Correlated Subqueries &amp; GROUP BY Analytics
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
          Rental Market &amp; Urban Sustainability Insights
        </h1>
        <p className="mt-2 text-emerald-100/90 text-sm sm:text-base max-w-3xl">
          Real-time analytical queries over our 3NF MySQL database evaluating housing affordability, transit-oriented (Namma Metro) accessibility, and eco-friendly amenity adoption across Bengaluru.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-emerald-600" /> Total Listings
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{kpis.total_properties}</p>
          <p className="text-xs text-emerald-700 font-semibold mt-1">
            {kpis.available_properties} currently available
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <IndianRupee className="w-4 h-4 text-emerald-600" /> Avg Monthly Rent
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{formatINR(kpis.avg_monthly_rent)}</p>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Avg ₹{kpis.avg_rent_per_sqft} / sq.ft
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Leaf className="w-4 h-4 text-emerald-600" /> Eco-Certified Share
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700">{ecoPct}%</p>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            {kpis.eco_certified_properties} green-verified homes
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600" /> Platform Engagement
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{kpis.total_bookings}</p>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Bookings • {kpis.total_favourites} Favourites
          </p>
        </div>
      </div>

      {/* Sustainability & Transit-Oriented Insights (Societal Impact) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 mb-1">
            <Leaf className="w-5 h-5 text-emerald-600" />
            Sustainability Amenity Adoption
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Powered by SQL View <code className="bg-slate-100 px-1.5 py-0.5 rounded">vw_sustainability_adoption</code>
          </p>
          <div className="space-y-4">
            {sustainabilityAdoption.map((item) => (
              <div key={item.amenity_id}>
                <div className="flex justify-between text-sm font-semibold mb-1">
                  <span className="text-slate-800">{item.amenity_name}</span>
                  <span className="text-emerald-700">
                    {item.property_count} homes ({item.adoption_percentage}%)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-emerald-50 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-700"
                    style={{ width: `${Math.min(100, Number(item.adoption_percentage))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 mb-1">
            <TrainFront className="w-5 h-5 text-emerald-600" />
            Transit-Oriented &amp; Eco Housing Tiers
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Societal impact: Walkable metro access (&le;1.5 km) + eco certification reduces urban commute emissions.
          </p>
          <div className="space-y-3">
            {transitEcoTiers.map((tier) => (
              <div
                key={tier.tier_name}
                className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-bold text-slate-900 text-sm">{tier.tier_name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Avg Metro Distance: <strong>{tier.avg_metro_km} km</strong>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-extrabold text-emerald-700">{tier.property_count} homes</p>
                  <p className="text-xs font-semibold text-slate-600">Avg {formatINR(tier.avg_rent)}/mo</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Locality Market Insights Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm overflow-hidden">
        <div className="mb-4">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-600" />
            Locality Rental Market Benchmark
          </h2>
          <p className="text-xs text-slate-500">
            Powered by SQL View <code className="bg-slate-100 px-1.5 py-0.5 rounded">vw_locality_market_insights</code> (LEFT JOIN + GROUP BY + Aggregates)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 bg-slate-50">
                <th className="py-3 px-4 font-bold">Locality</th>
                <th className="py-3 px-4 font-bold">Zone</th>
                <th className="py-3 px-4 font-bold">Listings</th>
                <th className="py-3 px-4 font-bold">Avg Rent</th>
                <th className="py-3 px-4 font-bold">Min - Max</th>
                <th className="py-3 px-4 font-bold">₹ / sq.ft</th>
                <th className="py-3 px-4 font-bold">Nearest Metro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {localityInsights.map((loc) => (
                <tr key={loc.location_id} className="hover:bg-emerald-50/40">
                  <td className="py-3 px-4 font-bold text-slate-900">{loc.locality_name}</td>
                  <td className="py-3 px-4 text-slate-600">{loc.zone}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                      {loc.total_listings} ({loc.eco_certified_count} eco)
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-emerald-700">{formatINR(loc.avg_monthly_rent)}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {formatINR(loc.min_monthly_rent)} – {formatINR(loc.max_monthly_rent)}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-700">₹{loc.avg_rent_per_sqft}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {loc.nearest_metro_station} ({loc.metro_distance_km} km)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Correlated Subquery + Booking Demand */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 mb-1">
            <TrendingDown className="w-5 h-5 text-emerald-600" />
            Below-Locality-Average Value Homes
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Derived using a <strong>Correlated Subquery</strong> comparing each available home against its locality mean rent.
          </p>
          <div className="space-y-3">
            {belowAvgDeals.map((deal) => (
              <Link
                key={deal.property_id}
                to={`/properties/${deal.property_id}`}
                className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors"
              >
                <div>
                  <p className="font-bold text-slate-900 text-sm">{deal.title}</p>
                  <p className="text-xs text-slate-500">
                    {deal.locality_name} • {formatBHK(deal.bhk)} • Locality Avg: {formatINR(deal.locality_avg_rent)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-extrabold text-emerald-700 text-sm">{formatINR(deal.monthly_rent)}/mo</p>
                  <p className="text-[11px] font-bold text-emerald-600">
                    Save {formatINR(deal.savings_amount)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900 mb-1">Booking Demand by Type &amp; Zone</h2>
          <p className="text-xs text-slate-500 mb-4">
            Powered by SQL View <code className="bg-slate-100 px-1.5 py-0.5 rounded">vw_booking_demand_summary</code>
          </p>
          <div className="space-y-3">
            {bookingDemand.map((row, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900 text-sm">
                    {row.property_type} ({row.zone})
                  </p>
                  <p className="text-xs text-slate-500">
                    {row.confirmed_bookings} confirmed • {row.pending_bookings} pending
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-emerald-700 text-sm">{row.total_bookings} requests</p>
                  <p className="text-xs text-slate-500">Avg {formatINR(row.avg_requested_rent)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
