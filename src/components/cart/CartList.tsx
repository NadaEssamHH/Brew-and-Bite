import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  ArrowRight,
  Store,
  Utensils,
  Sparkles,
  Pencil,
  Leaf,
} from 'lucide-react';
import { CartItem as CartItemType } from '../../types/cart';
import { MenuItem } from '../../types/menu';
import { CartItem } from './CartItem';
import { formatCurrency } from '../../lib/whatsapp';

export type FulfillmentType = 'pickup' | 'dine-in';

interface CartListProps {
  items: CartItemType[];
  soldOutIds?: string[];
  availableMenuItems?: MenuItem[];
  recommendedItems?: MenuItem[];
  fulfillment: FulfillmentType;
  notes: string;
  onFulfillmentChange: (mode: FulfillmentType) => void;
  onNotesChange: (value: string) => void;
  onUpdateQuantity: (cartItemId: string, quantity: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onSwapItem?: (cartItemId: string, replacement: MenuItem) => void;
  onAddRecommended?: (item: MenuItem) => void;
  onClearCart: () => void;
}

export const CartList: React.FC<CartListProps> = ({
  items,
  soldOutIds = [],
  availableMenuItems = [],
  recommendedItems = [],
  fulfillment,
  notes,
  onFulfillmentChange,
  onNotesChange,
  onUpdateQuantity,
  onRemoveItem,
  onSwapItem,
  onAddRecommended,
  onClearCart,
}) => {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-6 shadow-sm">
        <div className="w-20 h-20 rounded-full bg-amber-100/70 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-10 h-10 text-amber-700" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-bold font-serif text-stone-900">Your Cart is Empty</h3>
          <p className="text-stone-500 text-sm max-w-md mx-auto">
            Looks like you haven't added any coffee or bakery treats to your order yet.
          </p>
        </div>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold transition-all"
        >
          <span>Browse Artisan Menu</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  let firstSoldOutAssigned = false;

  return (
    <div className="space-y-6">
      {/* Fulfillment Card */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700">
              <Store className="w-3.5 h-3.5" />
              <span>FULFILLMENT</span>
              <span>•</span>
              <span className="text-[#9A3412]">Ready in 10–15 mins</span>
            </div>
            <h3 className="font-serif text-lg font-bold text-stone-900 mt-0.5">
              Mill District Specialty Roastery
            </h3>
            <p className="text-xs text-stone-500">
              {fulfillment === 'pickup'
                ? 'Counter Pickup • 412 S 2nd Street'
                : 'Dine-In Service • Table #4 • 412 S 2nd Street'}
            </p>
          </div>
          <Link
            to="/location"
            className="text-xs font-semibold underline text-stone-600 hover:text-stone-900 shrink-0"
          >
            Change
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onFulfillmentChange('pickup')}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition border ${
              fulfillment === 'pickup'
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-[#FAF7F2] text-stone-800 border-stone-200 hover:bg-stone-100'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Pickup (To-Go)</span>
          </button>

          <button
            type="button"
            onClick={() => onFulfillmentChange('dine-in')}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition border ${
              fulfillment === 'dine-in'
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-[#FAF7F2] text-stone-800 border-stone-200 hover:bg-stone-100'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Dine-In (Table #4)</span>
          </button>
        </div>
      </div>

      {/* Order Items List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center pb-2">
          <h3 className="text-xl font-bold font-serif text-stone-900">
            Order Items ({items.length})
          </h3>
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-semibold text-rose-600 hover:underline"
          >
            Clear All Items
          </button>
        </div>

        <div className="space-y-4">
          {items.map((item) => {
            const isSoldOut =
              soldOutIds.includes(item.cartItemId) || item.product.available === false;
            const shouldAttachScrollId = isSoldOut && !firstSoldOutAssigned;
            if (shouldAttachScrollId) firstSoldOutAssigned = true;

            return (
              <div
                key={item.cartItemId}
                id={shouldAttachScrollId ? 'sold-out-section' : undefined}
              >
                <CartItem
                  item={item}
                  isSoldOut={isSoldOut}
                  availableMenuItems={availableMenuItems}
                  onUpdateQuantity={(qty) => onUpdateQuantity(item.cartItemId, qty)}
                  onRemove={() => onRemoveItem(item.cartItemId)}
                  onSwapItem={
                    onSwapItem
                      ? (replacement) => onSwapItem(item.cartItemId, replacement)
                      : undefined
                  }
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommended Pairing */}
      {recommendedItems.length > 0 && onAddRecommended && (
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700">
                RECOMMENDED PAIRING
              </p>
              <h4 className="font-serif text-lg font-bold text-stone-900">
                Pair with your morning brew
              </h4>
            </div>
            <Sparkles className="w-4 h-4 text-amber-700" />
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1">
            {recommendedItems.map((rec) => (
              <div
                key={rec.id}
                className="min-w-[220px] bg-white rounded-2xl p-2.5 border border-stone-200/80 shadow-sm flex items-center gap-2.5"
              >
                <img
                  src={rec.image}
                  alt={rec.name}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 bg-stone-100"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-serif font-bold text-xs text-stone-900 truncate">
                    {rec.name}
                  </p>
                  <p className="text-[10px] text-stone-500 truncate">{rec.description}</p>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-xs font-bold font-mono text-stone-900">
                      {formatCurrency(rec.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddRecommended(rec)}
                      className="text-[10px] font-bold bg-[#FAF7F2] border border-stone-200 px-2 py-0.5 rounded-lg hover:bg-stone-100 transition"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Barista & Bakery Notes */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm space-y-2.5">
        <div className="flex items-center gap-2">
          <Pencil className="w-4 h-4 text-[#9A3412]" />
          <h4 className="font-serif text-base font-bold text-stone-900">
            Barista & Bakery Notes
          </h4>
        </div>

        <textarea
          rows={2}
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="e.g., Please steam milk warm, extra napkin, allergic to walnuts..."
          className="w-full rounded-xl bg-[#FAF7F2] border border-stone-200/80 p-3 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-stone-400"
        />

        <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500 pt-0.5">
          <span>We take allergies and custom temps seriously.</span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#9A3412] shrink-0">
            <Leaf className="w-3.5 h-3.5" />
            <span>100% Compostable Bag</span>
          </span>
        </div>
      </div>
    </div>
  );
};
