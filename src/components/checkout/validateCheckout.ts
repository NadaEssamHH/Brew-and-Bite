import { CustomerInfo, PickupDetails } from '../../types/order';
import { CHECKOUT_LIMITS } from '../../data/checkoutData';

export type CheckoutErrors = Partial<Record<'name' | 'phone' | 'tableNumber' | 'address' | 'notes', string>>;

const PHONE_RE = /^\+?[\d\s\-().]{7,25}$/;

// BRULE-02: table needs a table number; delivery needs name, phone and address.
export const validateCheckout = (customer: CustomerInfo, pickup: PickupDetails): CheckoutErrors => {
  const errors: CheckoutErrors = {};
  const name = customer.name.trim();
  const phone = customer.phone.trim();

  if (name.length > CHECKOUT_LIMITS.name) errors.name = `Name is too long (max ${CHECKOUT_LIMITS.name}).`;
  if (phone && !PHONE_RE.test(phone)) errors.phone = 'Enter a valid phone number.';
  if ((customer.notes ?? '').length > CHECKOUT_LIMITS.note) errors.notes = `Note is too long (max ${CHECKOUT_LIMITS.note}).`;

  if (pickup.type === 'table') {
    if (!pickup.tableNumber?.trim()) errors.tableNumber = 'Enter your table number.';
  } else {
    if (!name) errors.name = 'Enter your name.';
    if (!phone) errors.phone = 'Enter your phone number.';
    if (!pickup.address?.trim()) errors.address = 'Enter your delivery address.';
  }
  return errors;
};
