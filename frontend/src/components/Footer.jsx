import React from 'react';
import { Building2, Leaf } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-emerald-950 text-emerald-100 mt-16 border-t border-emerald-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-800 flex items-center justify-center text-emerald-300">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="font-bold text-white tracking-tight">NAMMA PROPERTIES</p>
            <p className="text-xs text-emerald-300/80">
              Relational MySQL Rental Platform & Urban Sustainability Analytics
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-300/90">
          <Leaf className="w-4 h-4 text-emerald-400" />
          <span>Built with React, Tailwind CSS, Express.js & MySQL 8.0 (3NF Schema)</span>
        </div>
      </div>
    </footer>
  );
}
