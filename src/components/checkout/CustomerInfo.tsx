import React from 'react';
import { CustomerInfo as CustomerInfoType, FulfillmentType } from '../../types/order';
import { CHECKOUT_LIMITS } from '../../data/checkoutData';
import { CheckoutErrors } from './validateCheckout';

interface CustomerInfoProps {
  info: CustomerInfoType;
  fulfillment: FulfillmentType;
  errors: CheckoutErrors;
  onChange: (info: CustomerInfoType) => void;
}

const inputClass = (hasError: boolean) =>
  `w-full px-4 py-3 rounded-md border bg-surface text-primary text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30 ${
    hasError ? 'border-error' : 'border-oat focus:border-secondary'
  }`;

export const CustomerInfo: React.FC<CustomerInfoProps> = ({ info, fulfillment, errors, onChange }) => {
  const required = fulfillment === 'delivery'; // BRULE-02: only delivery requires name + phone

  return (
    <section className="bg-surface rounded-xl p-5 sm:p-8 border border-oat shadow-card space-y-6">
      <h2 className="font-display text-xl text-primary">Your details</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <label htmlFor="name" className="block text-sm font-semibold text-primary">
            Name {required ? <span className="text-error" aria-hidden="true">*</span> : <span className="text-cocoa font-normal">(optional)</span>}
          </label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            value={info.name}
            maxLength={CHECKOUT_LIMITS.name}
            onChange={(e) => onChange({ ...info, name: e.target.value })}
            aria-required={required}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-error' : undefined}
            className={inputClass(!!errors.name)}
          />
          {errors.name && <p id="name-error" className="text-sm text-error">{errors.name}</p>}
        </div>

        <div className="space-y-2">
          <label htmlFor="phone" className="block text-sm font-semibold text-primary">
            Phone {required ? <span className="text-error" aria-hidden="true">*</span> : <span className="text-cocoa font-normal">(optional)</span>}
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            value={info.phone}
            onChange={(e) => onChange({ ...info, phone: e.target.value })}
            aria-required={required}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            className={inputClass(!!errors.phone)}
          />
          {errors.phone && <p id="phone-error" className="text-sm text-error">{errors.phone}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="notes" className="block text-sm font-semibold text-primary">
          Order note <span className="text-cocoa font-normal">(optional)</span>
        </label>
        <textarea
          id="notes"
          rows={3}
          value={info.notes ?? ''}
          maxLength={CHECKOUT_LIMITS.note}
          onChange={(e) => onChange({ ...info, notes: e.target.value })}
          aria-invalid={!!errors.notes}
          aria-describedby={errors.notes ? 'notes-error' : undefined}
          className={inputClass(!!errors.notes)}
        />
        {errors.notes && <p id="notes-error" className="text-sm text-error">{errors.notes}</p>}
      </div>
    </section>
  );
};
