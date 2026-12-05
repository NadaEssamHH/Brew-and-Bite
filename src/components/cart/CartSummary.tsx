import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Leaf } from 'lucide-react';
import { formatCurrency } from '../../lib/whatsapp';

export type TipSelection = 15 | 18 | 20 | 'custom';

interface CartSummaryProps {
  subtotal: number;
  tax: number;
  tipAmount: number;
  tipOption: TipSelection;
  customTip: string;
  totalAmount: number;
  disabled?: boolean;
  onSelectTip: (option: TipSelection) => void;
  onCustomTipChange: (value: string) => void;
  onReviewSoldOut?: () => void;
  soldOutCount?: number;
}

export const CartSummary: React.FC<CartSummaryProps> = ({
  subtotal,
  tax,
  tipAmount,
  tipOption,
  customTip,
  totalAmount,
  disabled = false,
  onSelectTip,
  onCustomTipChange,
  onReviewSoldOut,
  soldOutCount = 0,
}) => {
  return (
    <div className="space-y-4">
      {/* Barista Tip Selector */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#9A3412]" />
            <h4 className="font-serif text-base font-bold text-stone-900">
              Support the Craft (Barista Tip)
            </h4>
          </div>
          <span className="text-[11px] text-stone-400">100% shared by staff</span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {([15, 18, 20] as const).map((pct) => {
            const active = tipOption === pct;
            return (
              <button
                key={pct}
                type="button"
                onClick={() => onSelectTip(pct)}
                className={`py-2 px-2 rounded-xl border text-center transition ${
                  active
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-[#FAF7F2] text-stone-800 border-stone-200 hover:bg-stone-100'
                }`}
              >
                <div className="text-xs font-bold">{pct}%</div>
                <div className={`text-[10px] ${active ? 'text-stone-300' : 'text-stone-500'}`}>
                  {formatCurrency(subtotal * (pct / 100))}
                </div>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onSelectTip('custom')}
            className={`py-2 px-2 rounded-xl border text-center transition ${
              tipOption === 'custom'
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-[#FAF7F2] text-stone-800 border-stone-200 hover:bg-stone-100'
            }`}
          >
            <div className="text-xs font-bold">Custom</div>
            <div
              className={`text-[10px] ${
                tipOption === 'custom' ? 'text-stone-300' : 'text-stone-500'
              }`}
            >
              Other
            </div>
          </button>
        </div>

        {tipOption === 'custom' && (
          <input
            type="number"
            min="0"
            step="0.5"
            value={customTip}
            onChange={(e) => onCustomTipChange(e.target.value)}
            placeholder="Enter custom tip amount"
            className="w-full rounded-xl bg-[#FAF7F2] border border-stone-200 px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-stone-400"
          />
        )}
      </div>

      {/* Order Summary Card */}
      <div className="bg-white text-stone-900 rounded-2xl p-5 shadow-sm border border-stone-200/80 space-y-4">
        <h3 className="text-lg font-bold font-serif text-stone-900 border-b border-stone-100 pb-3">
          Order Summary
        </h3>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between text-stone-600">
            <span>Cart Subtotal</span>
            <span className="font-mono font-semibold text-stone-900">
              {formatCurrency(subtotal)}
            </span>
          </div>

          <div className="flex justify-between text-stone-600">
            <span>Roastery Taxes &amp; Local Fee</span>
            <span className="font-mono font-semibold text-stone-900">
              {formatCurrency(tax)}
            </span>
          </div>

          <div className="flex justify-between text-stone-600">
            <span className="inline-flex items-center gap-1">
              <span>Compostable Packaging</span>
              <Leaf className="w-3.5 h-3.5 text-[#9A3412]" />
            </span>
            <span className="font-bold text-[#9A3412] uppercase text-[11px]">FREE INCLUDED</span>
          </div>

          <div className="flex justify-between text-stone-600">
            <span>Barista Team Tip</span>
            <span className="font-mono font-semibold text-stone-900">
              {formatCurrency(tipAmount)}
            </span>
          </div>

          <div className="border-t border-stone-100 pt-3 flex items-baseline justify-between">
            <div>
              <p className="font-serif text-base font-bold text-stone-900">Estimated Total</p>
              <p className="text-[11px] text-stone-400">Includes taxes and gratuity</p>
            </div>
            <span className="font-mono text-amber-700 text-xl font-extrabold">
              {formatCurrency(totalAmount)}
            </span>
          </div>
        </div>

        {soldOutCount > 0 && onReviewSoldOut && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 flex items-center justify-between text-xs text-red-900">
            <span>
              {soldOutCount} sold out item{soldOutCount > 1 ? 's' : ''} requires action
            </span>
            <button
              type="button"
              onClick={onReviewSoldOut}
              className="font-bold underline text-red-700 hover:text-red-900"
            >
              Review
            </button>
          </div>
        )}

        <Link
          to={disabled ? '#' : '/checkout'}
          onClick={(e) => {
            if (disabled) e.preventDefault();
          }}
          className={`w-full py-3.5 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
            disabled
              ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
              : 'bg-stone-900 hover:bg-stone-800 text-white active:scale-[0.99]'
          }`}
        >
          <span>{soldOutCount > 0 ? 'Resolve Sold Out Item' : 'Proceed to Checkout'}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
