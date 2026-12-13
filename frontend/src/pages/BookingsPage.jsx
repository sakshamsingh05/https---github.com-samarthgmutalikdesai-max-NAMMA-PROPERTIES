import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, MapPin, XCircle } from 'lucide-react';
import { apiRequest, formatINR, formatBHK } from '../api';

const STATUS_COLORS = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-blue-50 text-blue-700 border-blue-200',
  Cancelled: 'bg-slate-100 text-slate-500 border-slate-200'
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = () => {
    setLoading(true);
    apiRequest('/bookings')
      .then((res) => setBookings(res.bookings || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    try {
      await apiRequest(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'Cancelled' })
      });
      loadBookings();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
          <CalendarCheck className="w-7 h-7 text-emerald-600" />
          My Visits &amp; Bookings
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Track your scheduled property visits and rental move-in requests.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <CalendarCheck className="w-12 h-12 text-emerald-200 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">No bookings yet</h2>
          <p className="text-sm text-slate-500 mt-1">
            Open any property listing to schedule a visit or request a move-in.
          </p>
          <Link
            to="/"
            className="mt-5 inline-block px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
          >
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.booking_id}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between shadow-sm"
            >
              <div className="flex items-center gap-4">
                <img
                  src={b.image_url}
                  alt={b.property_title}
                  className="w-24 h-20 rounded-xl object-cover shrink-0 bg-emerald-50"
                />
                <div>
                  <Link
                    to={`/properties/${b.property_id}`}
                    className="font-bold text-slate-900 hover:text-emerald-700 text-base"
                  >
                    {b.property_title}
                  </Link>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    {b.locality_name} • {formatBHK(b.bhk)} • {formatINR(b.monthly_rent)}/mo
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium text-slate-600">
                    <span>Visit: <strong>{String(b.visit_date).slice(0, 10)}</strong></span>
                    <span>Move-in: <strong>{String(b.move_in_date).slice(0, 10)}</strong></span>
                  </div>
                  {b.notes && <p className="mt-1 text-xs text-slate-500 italic">"{b.notes}"</p>}
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    STATUS_COLORS[b.status] || STATUS_COLORS.Pending
                  }`}
                >
                  {b.status}
                </span>
                {(b.status === 'Pending' || b.status === 'Confirmed') && (
                  <button
                    onClick={() => handleCancel(b.booking_id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 px-2.5 py-1.5 rounded-lg hover:bg-red-50"
                  >
                    <XCircle className="w-4 h-4" />
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
