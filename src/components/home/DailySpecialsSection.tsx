import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Sparkles } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { MenuCard } from '../menu/MenuCard';

export const DailySpecialsSection: React.FC = () => {
  const { menuItems } = useCart();

  const dailySpecials = useMemo(
    () => menuItems.filter((item) => item.isDailySpecial),
    [menuItems]
  );

  const featuredItems = useMemo(() => {
    if (dailySpecials.length > 0) return dailySpecials;
    return menuItems.filter((item) => item.popular).slice(0, 3);
  }, [dailySpecials, menuItems]);

  if (featuredItems.length === 0) return null;

  const showingSpecials = dailySpecials.length > 0;

  return (
    <section className="py-20 bg-canvas">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-chip border border-oat text-secondary text-xs font-bold uppercase tracking-wider">
              {showingSpecials ? (
                <>
                  <Flame className="w-3.5 h-3.5" />
                  <span>Fresh Today • Limited Batch</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Guest Favorites</span>
                </>
              )}
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-primary">
              {showingSpecials
                ? "Today's Daily Specials"
                : 'Featured From Our Counter'}
            </h2>
            <p className="text-cocoa text-sm sm:text-base max-w-2xl">
              {showingSpecials
                ? 'Handpicked seasonal brews and warm bakery pairings curated by our roaster and head baker today.'
                : 'Explore our most-loved single-origin drinks and stone-oven pastries, updated live from our kitchen.'}
            </p>
          </div>

          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-secondary text-surface font-bold text-xs shadow-card transition-colors self-start md:self-auto"
          >
            <span>Explore Full Menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredItems.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
};
