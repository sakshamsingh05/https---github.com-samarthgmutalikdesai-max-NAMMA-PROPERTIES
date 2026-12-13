import React, { useState, useEffect } from 'react';
import { ShieldCheck, Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import { apiRequest, formatINR, formatBHK } from '../api';

const EMPTY_FORM = {
  location_id: '',
  title: '',
  description: '',
  property_type: 'Apartment',
  bhk: 2,
  bathrooms: 2,
  area_sqft: 1200,
  monthly_rent: 35000,
  security_deposit: 140000,
  furnishing: 'Semi-Furnished',
  available_from: '2026-12-20',
  status: 'Available',
  is_eco_certified: true,
  image_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  address_line: '',
  amenity_ids: []
};

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('properties');
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [locations, setLocations] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [propRes, metaRes, bookRes] = await Promise.all([
        apiRequest('/properties?status=All'),
        apiRequest('/properties/meta'),
        apiRequest('/bookings')
      ]);
      setProperties(propRes.properties || []);
      setLocations(metaRes.locations || []);
      setAmenities(metaRes.amenities || []);
      setBookings(bookRes.bookings || []);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      location_id: locations[0]?.location_id || 1
    });
    setModalOpen(true);
  };

  const openEditModal = async (propertyId) => {
    try {
      const res = await apiRequest(`/properties/${propertyId}`);
      const p = res.property;
      setEditingId(propertyId);
      setForm({
        location_id: p.location_id,
        title: p.title,
        description: p.description,
        property_type: p.property_type,
        bhk: p.bhk,
        bathrooms: p.bathrooms,
        area_sqft: p.area_sqft,
        monthly_rent: Number(p.monthly_rent),
        security_deposit: Number(p.security_deposit),
        furnishing: p.furnishing,
        available_from: String(p.available_from).slice(0, 10),
        status: p.status,
        is_eco_certified: Boolean(p.is_eco_certified),
        image_url: p.image_url,
        address_line: p.address_line,
        amenity_ids: (p.amenities || []).map((a) => a.amenity_id)
      });
      setModalOpen(true);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/properties/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form)
        });
      } else {
        await apiRequest('/properties', {
          method: 'POST',
          body: JSON.stringify(form)
        });
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (propertyId, title) => {
    if (!window.confirm(`Delete "${title}"? This will also remove linked bookings and favourites.`)) {
      return;
    }
    try {
      await apiRequest(`/properties/${propertyId}`, { method: 'DELETE' });
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    try {
      await apiRequest(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleAmenity = (amenityId) => {
    setForm((prev) => ({
      ...prev,
      amenity_ids: prev.amenity_ids.includes(amenityId)
        ? prev.amenity_ids.filter((id) => id !== amenityId)
        : [...prev.amenity_ids, amenityId]
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-emerald-600" />
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage rental listings (MySQL CRUD transactions) and tenant visit requests.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md shadow-emerald-600/20"
        >
          <Plus className="w-4 h-4" />
          Add New Property
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('properties')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
            tab === 'properties'
              ? 'bg-emerald-600 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-emerald-50'
          }`}
        >
          Properties ({properties.length})
        </button>
        <button
          onClick={() => setTab('bookings')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
            tab === 'bookings'
              ? 'bg-emerald-600 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-emerald-50'
          }`}
        >
          Booking Requests ({bookings.length})
        </button>
      </div>

      {loading ? (
        <div className="h-64 rounded-3xl bg-slate-200 animate-pulse" />
      ) : tab === 'properties' ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 font-bold">Property</th>
                  <th className="py-3.5 px-4 font-bold">Locality</th>
                  <th className="py-3.5 px-4 font-bold">Specs</th>
                  <th className="py-3.5 px-4 font-bold">Rent</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {properties.map((p) => (
                  <tr key={p.property_id} className="hover:bg-emerald-50/40">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image_url}
                          alt={p.title}
                          className="w-12 h-10 rounded-lg object-cover bg-emerald-50 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{p.title}</p>
                          <p className="text-xs text-slate-500">{p.property_type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">{p.locality_name}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {formatBHK(p.bhk)} • {p.area_sqft} sqft • {p.furnishing}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-700">{formatINR(p.monthly_rent)}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          p.status === 'Available'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openEditModal(p.property_id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 text-xs font-semibold"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p.property_id, p.title)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 font-bold">Tenant</th>
                  <th className="py-3.5 px-4 font-bold">Property</th>
                  <th className="py-3.5 px-4 font-bold">Visit / Move-in</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.booking_id} className="hover:bg-emerald-50/40">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{b.tenant_name}</p>
                      <p className="text-xs text-slate-500">{b.tenant_email}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800">{b.property_title}</p>
                      <p className="text-xs text-slate-500">{b.locality_name}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      Visit: {String(b.visit_date).slice(0, 10)} <br />
                      Move-in: {String(b.move_in_date).slice(0, 10)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-xs">{b.status}</td>
                    <td className="py-3.5 px-4 text-right">
                      <select
                        value={b.status}
                        onChange={(e) => handleBookingStatus(b.booking_id, e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Property Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-extrabold text-slate-900">
                {editingId ? 'Edit Property Listing' : 'Add New Property'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Property Title</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Emerald Courtyard 3BHK"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Locality</label>
                  <select
                    value={form.location_id}
                    onChange={(e) => setForm({ ...form, location_id: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    {locations.map((l) => (
                      <option key={l.location_id} value={l.location_id}>
                        {l.locality_name} ({l.zone})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Property Type</label>
                  <select
                    value={form.property_type}
                    onChange={(e) => setForm({ ...form, property_type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Independent House">Independent House</option>
                    <option value="Studio">Studio</option>
                    <option value="PG / Co-living">PG / Co-living</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">BHK (0 = Studio)</label>
                  <input
                    type="number"
                    min="0"
                    max="6"
                    required
                    value={form.bhk}
                    onChange={(e) => setForm({ ...form, bhk: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Bathrooms</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    required
                    value={form.bathrooms}
                    onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Area (sq.ft)</label>
                  <input
                    type="number"
                    min="100"
                    required
                    value={form.area_sqft}
                    onChange={(e) => setForm({ ...form, area_sqft: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Monthly Rent (₹)</label>
                  <input
                    type="number"
                    min="1000"
                    required
                    value={form.monthly_rent}
                    onChange={(e) => setForm({ ...form, monthly_rent: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Security Deposit (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.security_deposit}
                    onChange={(e) => setForm({ ...form, security_deposit: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Furnishing</label>
                  <select
                    value={form.furnishing}
                    onChange={(e) => setForm({ ...form, furnishing: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="Fully Furnished">Fully Furnished</option>
                    <option value="Semi-Furnished">Semi-Furnished</option>
                    <option value="Unfurnished">Unfurnished</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Available From</label>
                  <input
                    type="date"
                    required
                    value={form.available_from}
                    onChange={(e) => setForm({ ...form, available_from: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="Available">Available</option>
                    <option value="Rented">Rented</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Street Address</label>
                  <input
                    type="text"
                    required
                    value={form.address_line}
                    onChange={(e) => setForm({ ...form, address_line: e.target.value })}
                    placeholder="e.g. 12th Main, HAL 2nd Stage"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Cover Image URL</label>
                  <input
                    type="url"
                    required
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
                  <textarea
                    rows={3}
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_eco_certified}
                      onChange={(e) => setForm({ ...form, is_eco_certified: e.target.checked })}
                      className="w-4 h-4 accent-emerald-600"
                    />
                    <span className="text-sm font-bold text-emerald-800">Eco-Certified Property</span>
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Select Amenities</label>
                  <div className="flex flex-wrap gap-2">
                    {amenities.map((am) => {
                      const active = form.amenity_ids.includes(am.amenity_id);
                      return (
                        <button
                          key={am.amenity_id}
                          type="button"
                          onClick={() => toggleAmenity(am.amenity_id)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-emerald-50'
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                          {am.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Property' : 'Create Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
