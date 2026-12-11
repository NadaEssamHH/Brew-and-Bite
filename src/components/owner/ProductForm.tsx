import React, { useState, useEffect } from 'react';
import { MenuItem, CategoryId } from '../../types/menu';
import {
  DEFAULT_SIZES,
  DEFAULT_MILKS,
  DEFAULT_SUGAR_LEVELS,
  DEFAULT_EXTRAS,
} from '../../data/menuData';
import { X, Flame, AlertCircle } from 'lucide-react';

interface ProductFormProps {
  product?: MenuItem | null; // null if creating new item
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: MenuItem | Omit<MenuItem, 'id'>) => Promise<void> | void;
}

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80';

export const ProductForm: React.FC<ProductFormProps> = ({
  product,
  isOpen,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId>('espresso');
  const [price, setPrice] = useState('4.50');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [popular, setPopular] = useState(false);
  const [available, setAvailable] = useState(true);
  const [prepTimeMinutes, setPrepTimeMinutes] = useState('4');
  const [isDailySpecial, setIsDailySpecial] = useState(false);
  const [specialPrice, setSpecialPrice] = useState('');
  const [specialTagline, setSpecialTagline] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setFormError(null);
    setIsSubmitting(false);
    if (product) {
      setName(product.name);
      setCategory(product.category);
      setPrice(product.price.toString());
      setDescription(product.description);
      setImage(product.image);
      setPopular(Boolean(product.popular));
      setAvailable(product.available !== false);
      setPrepTimeMinutes(
        product.prepTimeMinutes ? product.prepTimeMinutes.toString() : '4'
      );
      setIsDailySpecial(Boolean(product.isDailySpecial));
      setSpecialPrice(
        product.specialPrice !== undefined ? product.specialPrice.toString() : ''
      );
      setSpecialTagline(product.specialTagline || '');
    } else {
      setName('');
      setCategory('espresso');
      setPrice('4.50');
      setDescription('');
      setImage(DEFAULT_IMAGE);
      setPopular(false);
      setAvailable(true);
      setPrepTimeMinutes('4');
      setIsDailySpecial(false);
      setSpecialPrice('');
      setSpecialTagline('');
    }
  }, [product, isOpen]);

  if (!isOpen) return null;

  const parsedRegularPrice = parseFloat(price);
  const parsedSpecialPrice = specialPrice.trim() ? parseFloat(specialPrice) : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Product title is required.');
      return;
    }

    if (!Number.isFinite(parsedRegularPrice) || parsedRegularPrice < 0) {
      setFormError('Please enter a valid regular price.');
      return;
    }

    if (isDailySpecial && specialPrice.trim()) {
      if (parsedSpecialPrice === undefined || !Number.isFinite(parsedSpecialPrice) || parsedSpecialPrice < 0) {
        setFormError('Special price must be a valid non-negative number.');
        return;
      }
    }

    const isBeverage = ['espresso', 'cold_brew', 'tea'].includes(category);

    const itemData: Omit<MenuItem, 'id'> = {
      name: name.trim(),
      category,
      price: Math.round(parsedRegularPrice * 100) / 100,
      description: description.trim(),
      image: image.trim() || DEFAULT_IMAGE,
      popular,
      available,
      isDailySpecial,
      specialPrice:
        isDailySpecial && parsedSpecialPrice !== undefined
          ? Math.round(parsedSpecialPrice * 100) / 100
          : undefined,
      specialTagline:
        isDailySpecial && specialTagline.trim() ? specialTagline.trim() : undefined,
      prepTimeMinutes: parseInt(prepTimeMinutes, 10) || 3,
      sizeOptions: isBeverage ? product?.sizeOptions ?? DEFAULT_SIZES : undefined,
      milkOptions: isBeverage ? product?.milkOptions ?? DEFAULT_MILKS : undefined,
      sugarOptions: isBeverage
        ? product?.sugarOptions ?? DEFAULT_SUGAR_LEVELS
        : undefined,
      extraOptions: isBeverage ? product?.extraOptions ?? DEFAULT_EXTRAS : undefined,
    };

    try {
      setIsSubmitting(true);
      if (product) {
        await onSave({ ...itemData, id: product.id });
      } else {
        await onSave(itemData);
      }
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save menu item.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-sm">
      <div className="bg-surface rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-modal border border-oat max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-oat pb-4">
          <div>
            <h3 className="text-2xl font-bold font-display text-primary">
              {product ? 'Edit Menu Item' : 'Add New Menu Item'}
            </h3>
            <p className="text-xs text-cocoa mt-0.5">
              Changes sync immediately to the public menu.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-cocoa hover:text-primary rounded-xl hover:bg-chip transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {formError && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-error/10 border border-error/30 text-error text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 text-xs font-semibold text-primary"
        >
          <div className="space-y-1.5">
            <label className="block uppercase tracking-wider text-cocoa">
              Product Title *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Vanilla Cold Foam Latte"
              className="w-full p-3 rounded-xl bg-canvas border border-oat focus:outline-none focus:border-secondary text-sm font-medium text-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5 sm:col-span-1">
              <label className="block uppercase tracking-wider text-cocoa">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
                className="w-full p-3 rounded-xl bg-canvas border border-oat focus:outline-none focus:border-secondary text-sm font-medium text-primary cursor-pointer"
              >
                <option value="espresso">Hot &amp; Espresso</option>
                <option value="cold_brew">Cold Brew &amp; Iced</option>
                <option value="tea">Teas &amp; Specialty</option>
                <option value="bakery">Artisan Bakery</option>
                <option value="dessert">Sweet Treats</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block uppercase tracking-wider text-cocoa">
                Regular Price ($) *
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full p-3 rounded-xl bg-canvas border border-oat focus:outline-none focus:border-secondary text-sm font-mono font-bold text-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block uppercase tracking-wider text-cocoa">
                Prep Time (mins)
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={prepTimeMinutes}
                onChange={(e) => setPrepTimeMinutes(e.target.value)}
                className="w-full p-3 rounded-xl bg-canvas border border-oat focus:outline-none focus:border-secondary text-sm font-mono font-bold text-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block uppercase tracking-wider text-cocoa">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of flavors and ingredients..."
              rows={3}
              className="w-full p-3 rounded-xl bg-canvas border border-oat focus:outline-none focus:border-secondary text-sm font-medium text-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block uppercase tracking-wider text-cocoa">
              Image URL
            </label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full p-3 rounded-xl bg-canvas border border-oat focus:outline-none focus:border-secondary text-xs font-mono text-primary"
            />
          </div>

          {/* Daily Special Section */}
          <div className="rounded-2xl border border-secondary/30 bg-chip/70 p-4 space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-secondary text-surface flex items-center justify-center shrink-0">
                  <Flame className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-sm font-bold text-primary block">
                    Feature as Daily Special
                  </span>
                  <span className="text-[11px] font-normal text-cocoa">
                    Highlight on Home &amp; Menu with an optional special price
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isDailySpecial}
                onChange={(e) => setIsDailySpecial(e.target.checked)}
                className="w-5 h-5 accent-secondary rounded cursor-pointer"
              />
            </label>

            {isDailySpecial && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-oat">
                <div className="space-y-1.5">
                  <label className="block uppercase tracking-wider text-cocoa">
                    Special Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    value={specialPrice}
                    onChange={(e) => setSpecialPrice(e.target.value)}
                    placeholder={
                      Number.isFinite(parsedRegularPrice)
                        ? Math.max(0, parsedRegularPrice - 0.75).toFixed(2)
                        : '3.95'
                    }
                    className="w-full p-2.5 rounded-xl bg-surface border border-oat focus:outline-none focus:border-secondary text-sm font-mono font-bold text-secondary"
                  />
                  {parsedSpecialPrice !== undefined &&
                    Number.isFinite(parsedRegularPrice) &&
                    parsedSpecialPrice >= parsedRegularPrice && (
                      <p className="text-[11px] font-normal text-secondary">
                        Tip: Special price is usually lower than regular price ($
                        {parsedRegularPrice.toFixed(2)}).
                      </p>
                    )}
                </div>

                <div className="space-y-1.5">
                  <label className="block uppercase tracking-wider text-cocoa">
                    Special Tagline
                  </label>
                  <input
                    type="text"
                    maxLength={48}
                    value={specialTagline}
                    onChange={(e) => setSpecialTagline(e.target.value)}
                    placeholder="e.g. Today Only • Morning Pick"
                    className="w-full p-2.5 rounded-xl bg-surface border border-oat focus:outline-none focus:border-secondary text-sm font-medium text-primary"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer p-3 rounded-xl bg-canvas border border-oat">
              <input
                type="checkbox"
                checked={popular}
                onChange={(e) => setPopular(e.target.checked)}
                className="w-4 h-4 accent-secondary rounded"
              />
              <span>Mark as Popular</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer p-3 rounded-xl bg-canvas border border-oat">
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
                className="w-4 h-4 accent-tertiary rounded"
              />
              <span>Currently In Stock</span>
            </label>
          </div>

          {/* Buttons */}
          <div className="pt-4 flex justify-end gap-3 border-t border-oat">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl border border-oat text-primary hover:bg-chip font-bold cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-secondary hover:bg-secondary/90 text-surface font-bold shadow-card cursor-pointer disabled:opacity-50"
            >
              {isSubmitting
                ? 'Saving...'
                : product
                ? 'Save Changes'
                : 'Create Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
