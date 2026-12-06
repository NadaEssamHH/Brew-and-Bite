import React, { useMemo, useState } from 'react';
import { MenuItem } from '../../types/menu';
import { formatCurrency } from '../../lib/whatsapp';
import {
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  Sparkles,
  Flame,
  Search,
  Coffee,
} from 'lucide-react';

export type CatalogFilterTab = 'all' | 'specials' | 'sold_out';

interface ProductTableProps {
  products: MenuItem[];
  onEditProduct: (product: MenuItem) => void;
  onDeleteProduct: (id: string) => void;
  onToggleAvailability: (id: string) => void;
  onToggleDailySpecial: (id: string) => void;
  busyItemId?: string | null;
}

export const ProductTable: React.FC<ProductTableProps> = ({
  products,
  onEditProduct,
  onDeleteProduct,
  onToggleAvailability,
  onToggleDailySpecial,
  busyItemId = null,
}) => {
  const [activeTab, setActiveTab] = useState<CatalogFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const counts = useMemo(
    () => ({
      all: products.length,
      specials: products.filter((p) => p.isDailySpecial).length,
      sold_out: products.filter((p) => !p.available).length,
    }),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (activeTab === 'specials' && !product.isDailySpecial) return false;
      if (activeTab === 'sold_out' && product.available) return false;

      if (query) {
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesDesc = product.description.toLowerCase().includes(query);
        const matchesCat = product.category
          .replace('_', ' ')
          .toLowerCase()
          .includes(query);
        const matchesTagline = (product.specialTagline || '')
          .toLowerCase()
          .includes(query);
        return matchesName || matchesDesc || matchesCat || matchesTagline;
      }
      return true;
    });
  }, [products, activeTab, searchQuery]);

  const tabs: { id: CatalogFilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All Items', count: counts.all },
    { id: 'specials', label: 'Daily Specials', count: counts.specials },
    { id: 'sold_out', label: 'Sold Out', count: counts.sold_out },
  ];

  return (
    <div className="bg-surface rounded-3xl border border-oat shadow-card overflow-hidden">
      {/* Filter Tabs + Search Bar */}
      <div className="p-4 sm:p-5 border-b border-oat bg-canvas/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-primary text-surface shadow-card'
                    : 'bg-surface text-cocoa border border-oat hover:bg-chip hover:text-primary'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                    isActive
                      ? 'bg-surface/20 text-surface'
                      : 'bg-chip text-primary'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-cocoa absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search menu items..."
            aria-label="Search owner catalog"
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface border border-oat text-xs font-medium text-primary placeholder:text-cocoa/70 focus:outline-none focus:border-secondary"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {filteredProducts.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-chip text-secondary flex items-center justify-center mx-auto">
              <Coffee className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-display text-primary">
              No matching menu items
            </h3>
            <p className="text-xs text-cocoa max-w-sm mx-auto">
              Try switching catalog tabs or clearing your search query.
            </p>
            {(activeTab !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-chip text-primary text-xs font-bold hover:bg-oat transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-primary text-oat text-xs uppercase tracking-wider font-semibold border-b border-oat/20">
                <th className="py-4 px-5">Product</th>
                <th className="py-4 px-4">Category</th>
                <th className="py-4 px-4">Price</th>
                <th className="py-4 px-4 text-center">Special</th>
                <th className="py-4 px-4 text-center">Status</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-oat/70 text-sm">
              {filteredProducts.map((product) => {
                const isBusy = busyItemId === product.id;
                const hasSpecialPrice =
                  product.isDailySpecial &&
                  typeof product.specialPrice === 'number';

                return (
                  <tr
                    key={product.id}
                    className={`hover:bg-canvas/70 transition-colors ${
                      isBusy ? 'opacity-60' : ''
                    }`}
                  >
                    {/* Product Thumbnail & Name */}
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-12 h-12 rounded-xl object-cover border border-oat shrink-0 bg-chip"
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-primary text-sm font-display">
                            {product.name}
                          </h4>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            {product.isDailySpecial && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-surface bg-secondary px-2 py-0.5 rounded-full">
                                <Flame className="w-3 h-3" />
                                <span>Daily Special</span>
                              </span>
                            )}
                            {product.popular && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary bg-chip border border-oat px-2 py-0.5 rounded-full">
                                <Sparkles className="w-3 h-3 text-secondary" />
                                <span>Popular</span>
                              </span>
                            )}
                          </div>
                          {product.isDailySpecial && product.specialTagline && (
                            <p className="text-[11px] text-secondary font-medium mt-1 truncate max-w-xs">
                              {product.specialTagline}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-cocoa bg-chip px-2.5 py-1 rounded-lg border border-oat/70">
                        {product.category.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Price (with specialPrice + crossed-out regular price when active) */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      {hasSpecialPrice ? (
                        <div className="flex flex-col">
                          <span className="font-mono font-bold text-secondary text-sm">
                            {formatCurrency(product.specialPrice!)}
                          </span>
                          <span className="font-mono text-xs text-cocoa line-through">
                            {formatCurrency(product.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-primary">
                          {formatCurrency(product.price)}
                        </span>
                      )}
                    </td>

                    {/* Quick Daily Special Toggle */}
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onToggleDailySpecial(product.id)}
                        title="Click to toggle Daily Special"
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-50 ${
                          product.isDailySpecial
                            ? 'bg-secondary text-surface hover:bg-secondary/90 shadow-card'
                            : 'bg-chip text-cocoa border border-oat hover:border-secondary hover:text-secondary'
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5" />
                        <span>
                          {product.isDailySpecial ? 'Special On' : 'Set Special'}
                        </span>
                      </button>
                    </td>

                    {/* Status Toggle */}
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onToggleAvailability(product.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-50 ${
                          product.available
                            ? 'bg-tertiary/15 text-tertiary hover:bg-tertiary/25'
                            : 'bg-error/10 text-error hover:bg-error/20'
                        }`}
                        title="Click to toggle availability"
                      >
                        {product.available ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>In Stock</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Sold Out</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Action Buttons */}
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onEditProduct(product)}
                          className="p-2 text-cocoa hover:text-secondary hover:bg-chip rounded-xl transition-all cursor-pointer disabled:opacity-50"
                          title="Edit Product"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            if (
                              window.confirm(
                                `Are you sure you want to delete "${product.name}"?`
                              )
                            ) {
                              onDeleteProduct(product.id);
                            }
                          }}
                          className="p-2 text-cocoa hover:text-error hover:bg-error/10 rounded-xl transition-all cursor-pointer disabled:opacity-50"
                          title="Delete Product"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
