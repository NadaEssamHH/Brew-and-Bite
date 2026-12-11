import React from 'react';
import { CartItem } from '../../types/cart';
import { PickupDetails } from '../../types/order';
import { FULFILLMENT_OPTIONS } from '../../data/checkoutData';
import { formatCurrency } from '../../lib/whatsapp';

interface CheckoutSummaryProps {
  items: CartItem[];
  pickup: PickupDetails;
  subtotal: number;
  tax: number;
  totalAmount: number;
  isSubmitting?: boolean;
  submitError?: string | null;
}

// FR-12: the customer reviews the full order here before submitting.
export const CheckoutSummary: React.FC<CheckoutSummaryProps> = ({
  items,
  pickup,
  subtotal,
  tax,
  totalAmount,
  isSubmitting = false,
  submitError = null,
}) => {
  const fulfillmentTitle = FULFILLMENT_OPTIONS.find((o) => o.id === pickup.type)?.title;
  const fulfillmentDetail = pickup.type === 'table' ? pickup.tableNumber?.trim() && `Table ${pickup.tableNumber.trim()}` : pickup.address?.trim();

  return (
    <aside className="bg-surface rounded-xl p-5 sm:p-8 border border-oat shadow-raised space-y-6 lg:sticky lg:top-24">
      <h2 className="font-display text-xl text-primary border-b border-oat pb-4">Review your order</h2>

      <p className="text-sm text-cocoa">
        <span className="font-semibold text-primary">{fulfillmentTitle}</span>
        {fulfillmentDetail ? <> · {fulfillmentDetail}</> : null}
      </p>

      <ul className="space-y-3 max-h-60 overflow-y-auto">
        {items.map((item) => (
          <li key={item.cartItemId} className="flex justify-between gap-3 text-sm">
            <div>
              <span className="font-semibold text-primary">{item.quantity}× {item.product.name}</span>
              {item.selectedOptions.size && (
                <span className="block text-xs text-cocoa">{item.selectedOptions.size.name}</span>
              )}
            </div>
            <span className="font-semibold text-primary">{formatCurrency(item.totalPrice)}</span>
          </li>
        ))}
      </ul>

      <dl className="space-y-2 text-sm border-t border-oat pt-4">
        <div className="flex justify-between text-cocoa">
          <dt>Subtotal</dt>
          <dd>{formatCurrency(subtotal)}</dd>
        </div>
        <div className="flex justify-between text-cocoa">
          <dt>Tax (8%)</dt>
          <dd>{formatCurrency(tax)}</dd>
        </div>
        <div className="flex justify-between text-base font-bold text-primary pt-2 border-t border-oat">
          <dt>Total</dt>
          <dd>{formatCurrency(totalAmount)}</dd>
        </div>
      </dl>

      {submitError && (
        <p role="alert" className="text-sm text-error border border-error rounded-md p-3">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-4 px-6 rounded-lg bg-primary text-surface font-bold hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-secondary/40"
      >
        {isSubmitting ? 'Placing order…' : 'Place order'}
      </button>
      {/* TODO: confirm button copy with the design; hand-off to WhatsApp happens on the confirmation screen. */}
    </aside>
  );
};
