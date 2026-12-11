import React from 'react';
import { Utensils, Bike } from 'lucide-react';
import { PickupDetails, FulfillmentType } from '../../types/order';
import { FULFILLMENT_OPTIONS } from '../../data/checkoutData';
import { CHECKOUT_LIMITS } from '../../data/checkoutData';
import { CheckoutErrors } from './validateCheckout';

interface PickupOptionsProps {
  pickup: PickupDetails;
  errors: CheckoutErrors;
  onChange: (pickup: PickupDetails) => void;
}

const ICONS: Record<FulfillmentType, React.ReactNode> = {
  table: <Utensils className="w-5 h-5" aria-hidden="true" />,
  delivery: <Bike className="w-5 h-5" aria-hidden="true" />,
};

const inputClass = (hasError: boolean) =>
  `w-full px-4 py-3 rounded-md border bg-surface text-primary text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30 ${
    hasError ? 'border-error' : 'border-oat focus:border-secondary'
  }`;

export const PickupOptions: React.FC<PickupOptionsProps> = ({ pickup, errors, onChange }) => {
  return (
    <section className="bg-surface rounded-xl p-5 sm:p-8 border border-oat shadow-card space-y-6">
      <fieldset className="space-y-4">
        <legend className="font-display text-xl text-primary mb-4">How would you like your order?</legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FULFILLMENT_OPTIONS.map((option) => {
            const selected = pickup.type === option.id;
            return (
              <label
                key={option.id}
                className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-secondary/30 ${
                  selected ? 'border-secondary bg-chip' : 'border-oat bg-surface hover:border-cocoa'
                }`}
              >
                <input
                  type="radio"
                  name="fulfillmentType"
                  value={option.id}
                  checked={selected}
                  onChange={() => onChange({ ...pickup, type: option.id })}
                  className="sr-only"
                />
                <span
                  className={`p-2.5 rounded-md ${selected ? 'bg-secondary text-surface' : 'bg-chip text-primary'}`}
                >
                  {ICONS[option.id]}
                </span>
                <span>
                  <span className="block font-semibold text-primary">{option.title}</span>
                  <span className="block text-sm text-cocoa">{option.description}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {pickup.type === 'table' ? (
        <div className="space-y-2">
          <label htmlFor="tableNumber" className="block text-sm font-semibold text-primary">
            Table number <span className="text-error" aria-hidden="true">*</span>
          </label>
          <input
            id="tableNumber"
            type="text"
            value={pickup.tableNumber ?? ''}
            maxLength={CHECKOUT_LIMITS.tableNumber}
            onChange={(e) => onChange({ ...pickup, tableNumber: e.target.value })}
            aria-required="true"
            aria-invalid={!!errors.tableNumber}
            aria-describedby={errors.tableNumber ? 'tableNumber-error' : undefined}
            className={inputClass(!!errors.tableNumber)}
          />
          {errors.tableNumber && (
            <p id="tableNumber-error" className="text-sm text-error">{errors.tableNumber}</p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <label htmlFor="address" className="block text-sm font-semibold text-primary">
            Delivery address <span className="text-error" aria-hidden="true">*</span>
          </label>
          <textarea
            id="address"
            rows={3}
            value={pickup.address ?? ''}
            maxLength={CHECKOUT_LIMITS.address}
            onChange={(e) => onChange({ ...pickup, address: e.target.value })}
            aria-required="true"
            aria-invalid={!!errors.address}
            aria-describedby={errors.address ? 'address-error' : undefined}
            className={inputClass(!!errors.address)}
          />
          {errors.address && <p id="address-error" className="text-sm text-error">{errors.address}</p>}
        </div>
      )}
    </section>
  );
};
