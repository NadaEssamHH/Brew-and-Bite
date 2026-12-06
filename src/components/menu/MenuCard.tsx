import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Plus, Clock, Ban, Flame } from 'lucide-react';
import { MenuItem } from '../../types/menu';
import { formatCurrency } from '../../lib/whatsapp';

interface MenuCardProps {
  item: MenuItem;
}

export const MenuCard: React.FC<MenuCardProps> = ({ item }) => {
  const hasSpecialPrice =
    item.isDailySpecial && typeof item.specialPrice === 'number';

  return (
    <div
      className={`group bg-surface rounded-3xl overflow-hidden border transition-all duration-300 flex flex-col justify-between shadow-card hover:shadow-raised ${
        item.isDailySpecial && item.available
          ? 'border-secondary/50'
          : 'border-oat'
      } ${!item.available ? 'opacity-70 grayscale-[25%]' : ''}`}
    >
      {/* Image Header with Badges */}
      <div className="relative h-52 overflow-hidden bg-chip">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {item.isDailySpecial && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-surface text-[11px] font-bold uppercase tracking-wider shadow-card">
              <Flame className="w-3.5 h-3.5" />
              <span>Daily Special</span>
            </span>
          )}
          {item.popular && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary text-[#ffdbcc] text-[11px] font-bold uppercase tracking-wider shadow-card">
              <Sparkles className="w-3 h-3 text-secondary" />
              <span>Popular</span>
            </span>
          )}
        </div>

        {!item.available && (
          <div className="absolute inset-0 bg-primary/65 backdrop-blur-[2px] flex items-center justify-center text-surface">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/95 text-[#ffdbcc] text-xs font-bold border border-oat/30 shadow-raised">
              <Ban className="w-4 h-4 text-error" />
              <span>Sold Out</span>
            </span>
          </div>
        )}

        {item.prepTimeMinutes && (
          <div className="absolute bottom-3 right-3 bg-primary/85 backdrop-blur-md text-surface px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#ffdbcc]" />
            <span>{item.prepTimeMinutes} mins</span>
          </div>
        )}
      </div>

      {/* Body Content */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          {item.isDailySpecial && item.specialTagline && (
            <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
              {item.specialTagline}
            </p>
          )}

          <div className="flex justify-between items-start gap-3">
            <h3 className="text-xl font-bold font-display text-primary group-hover:text-secondary transition-colors">
              {item.name}
            </h3>

            {hasSpecialPrice ? (
              <div className="flex flex-col items-end shrink-0">
                <span className="text-lg font-extrabold text-secondary font-mono leading-tight">
                  {formatCurrency(item.specialPrice!)}
                </span>
                <span className="text-xs font-mono text-cocoa line-through">
                  {formatCurrency(item.price)}
                </span>
              </div>
            ) : (
              <span className="text-lg font-extrabold text-primary font-mono shrink-0">
                {formatCurrency(item.price)}
              </span>
            )}
          </div>

          <p className="text-cocoa text-xs leading-relaxed line-clamp-2">
            {item.description}
          </p>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          {item.available ? (
            <Link
              to={`/product/${item.id}`}
              className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all duration-200 shadow-card ${
                item.isDailySpecial
                  ? 'bg-secondary text-surface hover:bg-secondary/90'
                  : 'bg-chip hover:bg-secondary text-primary hover:text-surface border border-oat hover:border-secondary'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Customize &amp; Add to Order</span>
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="w-full py-3 px-4 rounded-xl bg-chip text-cocoa/70 border border-oat font-semibold text-xs cursor-not-allowed text-center"
            >
              Currently Sold Out
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
