import React from 'react';
import { MenuItem } from '../../types/menu';
import { Clock, Sparkles, CheckCircle2, Flame } from 'lucide-react';
import { formatCurrency } from '../../lib/whatsapp';

interface ProductDetailsProps {
  product: MenuItem;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({ product }) => {
  const hasSpecialPrice =
    product.isDailySpecial && typeof product.specialPrice === 'number';

  return (
    <div className="space-y-6">
      {/* Category & Badges */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-bold uppercase tracking-widest text-primary bg-chip border border-oat px-3.5 py-1 rounded-full">
          {product.category.replace('_', ' ')}
        </span>
        {product.isDailySpecial && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-surface bg-secondary px-3 py-1 rounded-full">
            <Flame className="w-3.5 h-3.5" />
            <span>
              Daily Special
              {product.specialTagline ? ` • ${product.specialTagline}` : ''}
            </span>
          </span>
        )}
        {product.popular && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary bg-chip px-3 py-1 rounded-full border border-oat">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Customer Favorite</span>
          </span>
        )}
      </div>

      {/* Title & Base Price */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-oat pb-4">
        <h1 className="text-3xl sm:text-4xl font-bold font-display text-primary">
          {product.name}
        </h1>
        {hasSpecialPrice ? (
          <div className="flex items-baseline gap-2.5 shrink-0">
            <span className="text-2xl font-extrabold text-secondary font-mono">
              {formatCurrency(product.specialPrice!)}
            </span>
            <span className="text-sm font-mono text-cocoa line-through">
              {formatCurrency(product.price)}
            </span>
            <span className="text-xs font-normal text-cocoa">special base</span>
          </div>
        ) : (
          <div className="text-2xl font-extrabold text-primary font-mono shrink-0">
            {formatCurrency(product.price)}
            <span className="text-xs font-normal text-cocoa ml-1">base price</span>
          </div>
        )}
      </div>

      {/* Description */}
      <p className="text-cocoa text-base leading-relaxed">
        {product.description}
      </p>

      {/* Quick Specs */}
      <div className="flex flex-wrap gap-6 text-xs text-cocoa pt-2 border-t border-oat">
        {product.prepTimeMinutes && (
          <div className="flex items-center gap-1.5 font-medium">
            <Clock className="w-4 h-4 text-secondary" />
            <span>Prep Time: ~{product.prepTimeMinutes} mins</span>
          </div>
        )}
        {product.calories && (
          <div className="flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4 text-tertiary" />
            <span>Est. {product.calories} kcal</span>
          </div>
        )}
      </div>
    </div>
  );
};
