import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Pencil, AlertCircle, RefreshCw } from 'lucide-react';
import { CartItem as CartItemType } from '../../types/cart';
import { MenuItem } from '../../types/menu';
import { QuantitySelector } from '../product/QuantitySelector';
import { formatCurrency } from '../../lib/whatsapp';

interface CartItemProps {
  item: CartItemType;
  isSoldOut?: boolean;
  availableMenuItems?: MenuItem[];
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
  onSwapItem?: (replacement: MenuItem) => void;
}

export const CartItem: React.FC<CartItemProps> = ({
  item,
  isSoldOut = false,
  availableMenuItems = [],
  onUpdateQuantity,
  onRemove,
  onSwapItem,
}) => {
  const navigate = useNavigate();

  const optionsList: string[] = [];
  if (item.selectedOptions?.size) optionsList.push(item.selectedOptions.size.name);
  if (item.selectedOptions?.milk) optionsList.push(item.selectedOptions.milk.name);
  if (item.selectedOptions?.sugar) optionsList.push(item.selectedOptions.sugar.name);
  if (item.selectedOptions?.extras && item.selectedOptions.extras.length > 0) {
    item.selectedOptions.extras.forEach((e) => optionsList.push(`+${e.name}`));
  }

  const soldOutState = isSoldOut || item.product.available === false;
  const fallbackReplacement = availableMenuItems.find(
    (m) => m.available !== false && m.id !== item.product.id
  );

  if (soldOutState) {
    return (
      <div className="bg-white rounded-2xl p-4 border border-red-200 shadow-sm space-y-3">
        <div className="bg-red-50/90 border border-red-200/80 rounded-xl p-3 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-red-900">Item Sold Out at Roastery</p>
            <p className="text-red-800/90 mt-0.5">
              {item.product.name} just ran out. Please resolve below to continue checkout.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 opacity-80">
          <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-stone-200 shrink-0">
            <img
              src={item.product.image}
              alt={item.product.name}
              className="w-full h-full object-cover grayscale"
            />
            <span className="absolute inset-0 bg-black/35 flex items-center justify-center text-[10px] font-bold text-white uppercase">
              OUT
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-serif font-bold text-sm line-through text-stone-700 truncate">
                {item.product.name}
              </h4>
              <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded">
                SOLD OUT
              </span>
            </div>
            <p className="text-xs line-through text-stone-400">
              {formatCurrency(item.totalPrice)}
            </p>
            <p className="text-[11px] text-stone-500 truncate">{item.product.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onRemove}
            className="py-2.5 px-3 rounded-xl border border-stone-200 bg-white text-red-700 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-red-50 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Remove Item</span>
          </button>

          <button
            type="button"
            disabled={!fallbackReplacement || !onSwapItem}
            onClick={() => {
              if (fallbackReplacement && onSwapItem) {
                onSwapItem(fallbackReplacement);
              }
            }}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              fallbackReplacement && onSwapItem
                ? 'bg-[#9A3412] text-white hover:bg-[#7C2D12]'
                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Swap Available</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-stone-200/80 shadow-sm">
      <div className="flex items-start gap-4 min-w-0">
        <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-stone-100 bg-stone-100">
          <img
            src={item.product.image}
            alt={item.product.name}
            className="w-full h-full object-cover"
          />
          {item.product.popular && (
            <span className="absolute bottom-1 left-1 bg-stone-900/85 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
              Popular
            </span>
          )}
        </div>

        <div className="space-y-1 min-w-0">
          <h4 className="text-base font-bold text-stone-900 font-serif truncate">
            {item.product.name}
          </h4>

          {optionsList.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {optionsList.map((opt, idx) => (
                <span
                  key={`${item.cartItemId}-opt-${idx}`}
                  className="bg-[#FAF7F2] border border-stone-200/80 text-stone-700 text-[10px] font-medium px-2 py-0.5 rounded-md"
                >
                  {opt}
                </span>
              ))}
            </div>
          )}

          {item.selectedOptions?.specialInstructions && (
            <p className="text-[11px] text-amber-700 italic">
              Note: “{item.selectedOptions.specialInstructions}”
            </p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <span className="text-xs font-mono font-semibold text-stone-600">
              {formatCurrency(item.unitPrice)} each
            </span>
            <button
              type="button"
              onClick={() => navigate(`/product/${item.product.id}`)}
              className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-stone-900 underline"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-5 pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-100">
        <QuantitySelector
          quantity={item.quantity}
          onIncrease={() => onUpdateQuantity(item.quantity + 1)}
          onDecrease={() => onUpdateQuantity(item.quantity - 1)}
        />

        <div className="text-right min-w-[68px]">
          <div className="text-base font-extrabold text-amber-700 font-mono">
            {formatCurrency(item.totalPrice)}
          </div>
        </div>

        <button
          type="button"
          onClick={onRemove}
          className="p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
          title="Remove from cart"
          aria-label="Remove item"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
