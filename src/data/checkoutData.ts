import { FulfillmentType } from '../types/order';

export interface FulfillmentOption {
  id: FulfillmentType;
  title: string;
  description: string;
}

// Copy is a placeholder until the checkout design screen (design/checkout) is added.
export const FULFILLMENT_OPTIONS: FulfillmentOption[] = [
  { id: 'table', title: 'Table Pickup', description: 'We bring your order to your table.' },
  { id: 'delivery', title: 'Instant Delivery', description: 'We deliver to your address.' },
];

// OPEN DECISION (BRULE-04 / OQ-02): delivery fee, minimum order and cutoff time are not
// confirmed by the client yet. They are NOT applied anywhere. null = undecided.
export const DELIVERY_RULES = {
  fee: null as number | null,
  minimumOrder: null as number | null,
};

export const CHECKOUT_LIMITS = {
  name: 100,
  tableNumber: 20,
  address: 300,
  note: 500,
};
