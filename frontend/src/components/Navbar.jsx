import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Building2, Heart, CalendarCheck, BarChart3, ShieldCheck, LogOut, Menu, X, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-emerald-50 text-emerald-700'
        : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/60'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-emerald-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              NAMMA <span className="text-emerald-600">PROPERTIES</span>
            </span>
            <p className="text-[11px] font-medium text-emerald-700/80 -mt-1">Bengaluru Smart Rentals</p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            Explore Homes
          </NavLink>
          <NavLink to="/analytics" className={navLinkClass}>
            <BarChart3 className="w-4 h-4" />
            DBMS Analytics
          </NavLink>
          {user && (
            <>
              <NavLink to="/favourites" className={navLinkClass}>
                <Heart className="w-4 h-4" />
                Favourites
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass}>
                <CalendarCheck className="w-4 h-4" />
                Bookings
              </NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck className="w-4 h-4" />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Auth Actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
                <User className="w-4 h-4 text-emerald-700" />
                <span className="text-sm font-semibold text-emerald-900">{user.full_name}</span>
                <span className="text-[11px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/auth"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/auth?mode=register"
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-colors"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-emerald-50"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-emerald-100 bg-white px-4 py-3 space-y-1">
          <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
            Explore Homes
          </NavLink>
          <NavLink to="/analytics" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <BarChart3 className="w-4 h-4" />
            DBMS Analytics
          </NavLink>
          {user && (
            <>
              <NavLink to="/favourites" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <Heart className="w-4 h-4" />
                Favourites
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <CalendarCheck className="w-4 h-4" />
                Bookings
              </NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <ShieldCheck className="w-4 h-4" />
              Admin
            </NavLink>
          )}
          <div className="pt-2 border-t border-slate-100">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" />
                Logout ({user.full_name})
              </button>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white"
              >
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
