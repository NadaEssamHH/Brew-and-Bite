import React from 'react';
import { Search } from 'lucide-react';

interface MenuHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const MenuHeader: React.FC<MenuHeaderProps> = ({
  searchQuery,
  onSearchChange,
}) => {
  return (
    <div className="bg-primary text-surface py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
        <span className="inline-block text-[#ffdbcc] text-xs font-bold uppercase tracking-widest bg-secondary/20 px-4 py-1.5 rounded-full border border-secondary/40">
          Handcrafted Daily
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold font-display text-surface">
          Our Artisan Menu
        </h1>
        <p className="text-oat text-base max-w-xl mx-auto">
          Explore single-origin coffee, handcrafted espresso creations, and freshly baked pastries. Customize your options and order directly.
        </p>

        {/* Search Bar */}
        <div className="max-w-xl mx-auto pt-2">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-oat/80 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search espresso, matcha, croissant, cheesecake..."
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-surface/10 text-surface placeholder:text-oat/70 border border-surface/20 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/30 text-sm font-medium transition-all shadow-raised"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
