import React from 'react';
import { Sparkles, SlidersHorizontal, Flame } from 'lucide-react';

interface MenuFiltersProps {
  showPopularOnly: boolean;
  onTogglePopularOnly: () => void;
  showSpecialsOnly: boolean;
  onToggleSpecialsOnly: () => void;
  specialsCount: number;
  sortBy: 'featured' | 'price_low' | 'price_high';
  onSortChange: (sort: 'featured' | 'price_low' | 'price_high') => void;
  resultCount: number;
}

export const MenuFilters: React.FC<MenuFiltersProps> = ({
  showPopularOnly,
  onTogglePopularOnly,
  showSpecialsOnly,
  onToggleSpecialsOnly,
  specialsCount,
  sortBy,
  onSortChange,
  resultCount,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6 border-b border-oat">
      {/* Count */}
      <div className="text-cocoa text-sm font-medium">
        Showing <span className="font-bold text-primary">{resultCount}</span> artisanal items
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Daily Specials Filter Toggle */}
        <button
          type="button"
          onClick={onToggleSpecialsOnly}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
            showSpecialsOnly
              ? 'bg-secondary text-surface border-secondary shadow-card'
              : 'bg-surface text-primary border-oat hover:bg-chip'
          }`}
        >
          <Flame
            className={`w-3.5 h-3.5 ${
              showSpecialsOnly ? 'text-surface' : 'text-secondary'
            }`}
          />
          <span>Daily Specials</span>
          {specialsCount > 0 && (
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                showSpecialsOnly
                  ? 'bg-surface/20 text-surface'
                  : 'bg-chip text-secondary'
              }`}
            >
              {specialsCount}
            </span>
          )}
        </button>

        {/* Popular Only Toggle */}
        <button
          type="button"
          onClick={onTogglePopularOnly}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
            showPopularOnly
              ? 'bg-primary text-surface border-primary shadow-card'
              : 'bg-surface text-primary border-oat hover:bg-chip'
          }`}
        >
          <Sparkles
            className={`w-3.5 h-3.5 ${
              showPopularOnly ? 'text-[#ffdbcc]' : 'text-secondary'
            }`}
          />
          <span>Popular Only</span>
        </button>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2 bg-surface px-3 py-1.5 rounded-xl border border-oat text-xs font-semibold text-primary">
          <SlidersHorizontal className="w-3.5 h-3.5 text-cocoa" />
          <select
            value={sortBy}
            onChange={(e) =>
              onSortChange(
                e.target.value as 'featured' | 'price_low' | 'price_high'
              )
            }
            className="bg-transparent text-primary font-semibold focus:outline-none cursor-pointer"
          >
            <option value="featured">Sort by Featured</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
          </select>
        </div>
      </div>
    </div>
  );
};
