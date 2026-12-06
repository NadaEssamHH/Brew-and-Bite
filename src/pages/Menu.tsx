import React, { useState, useMemo } from 'react';
import { Flame } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { CategoryId } from '../types/menu';
import { MenuHeader } from '../components/menu/MenuHeader';
import { CategoryTabs } from '../components/menu/CategoryTabs';
import { MenuFilters } from '../components/menu/MenuFilters';
import { MenuGrid } from '../components/menu/MenuGrid';
import { MenuCard } from '../components/menu/MenuCard';
import { Loader } from '../components/common/Loader';
import { getEffectivePrice } from '../lib/menuApi';

export const Menu: React.FC = () => {
  const { menuItems, isMenuLoading } = useCart();
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPopularOnly, setShowPopularOnly] = useState(false);
  const [showSpecialsOnly, setShowSpecialsOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_low' | 'price_high'>(
    'featured'
  );

  const dailySpecials = useMemo(
    () => menuItems.filter((item) => item.isDailySpecial),
    [menuItems]
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return menuItems
      .filter((item) => {
        if (activeCategory !== 'all' && item.category !== activeCategory) {
          return false;
        }
        if (
          query &&
          !item.name.toLowerCase().includes(query) &&
          !item.description.toLowerCase().includes(query) &&
          !(item.specialTagline || '').toLowerCase().includes(query)
        ) {
          return false;
        }
        if (showPopularOnly && !item.popular) {
          return false;
        }
        if (showSpecialsOnly && !item.isDailySpecial) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_low') {
          return getEffectivePrice(a) - getEffectivePrice(b);
        }
        if (sortBy === 'price_high') {
          return getEffectivePrice(b) - getEffectivePrice(a);
        }
        // Featured sort: keep Daily Specials highlighted first
        if (a.isDailySpecial !== b.isDailySpecial) {
          return a.isDailySpecial ? -1 : 1;
        }
        return 0;
      });
  }, [
    menuItems,
    activeCategory,
    searchQuery,
    showPopularOnly,
    showSpecialsOnly,
    sortBy,
  ]);

  const showSpecialsSpotlight =
    dailySpecials.length > 0 &&
    activeCategory === 'all' &&
    !searchQuery.trim() &&
    !showSpecialsOnly &&
    !showPopularOnly;

  return (
    <div className="bg-canvas min-h-[calc(100vh-5rem)]">
      <MenuHeader searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <CategoryTabs
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {showSpecialsSpotlight && (
          <section className="rounded-3xl bg-chip/80 border border-secondary/30 p-6 sm:p-8 space-y-6 shadow-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-secondary">
                  <Flame className="w-4 h-4" />
                  <span>Today&apos;s Daily Specials</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold font-display text-primary">
                  Limited-Time Pairings &amp; Brews
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSpecialsOnly(true)}
                className="self-start sm:self-auto px-4 py-2 rounded-xl bg-secondary text-surface text-xs font-bold hover:bg-secondary/90 transition-colors cursor-pointer"
              >
                Filter Specials Only ({dailySpecials.length})
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dailySpecials.map((special) => (
                <MenuCard key={`spotlight-${special.id}`} item={special} />
              ))}
            </div>
          </section>
        )}

        <MenuFilters
          showPopularOnly={showPopularOnly}
          onTogglePopularOnly={() => setShowPopularOnly((prev) => !prev)}
          showSpecialsOnly={showSpecialsOnly}
          onToggleSpecialsOnly={() => setShowSpecialsOnly((prev) => !prev)}
          specialsCount={dailySpecials.length}
          sortBy={sortBy}
          onSortChange={setSortBy}
          resultCount={filteredItems.length}
        />

        {isMenuLoading && menuItems.length === 0 ? (
          <Loader text="Loading fresh menu..." />
        ) : (
          <MenuGrid items={filteredItems} />
        )}
      </main>
    </div>
  );
};
