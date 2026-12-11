import { CartItem } from '../types/cart';
import { CustomerInfo, PickupDetails } from '../types/order';

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:4000';

export interface SubmittedOrder {
  id: string;
  createdAt: string;
  subtotal: number;
  tax: number;
  totalAmount: number;
}

export class OrderApiError extends Error {
  fields: Record<string, string>;
  constructor(message: string, fields: Record<string, string> = {}) {
    super(message);
    this.fields = fields;
  }
}

export const submitOrder = async (
  items: CartItem[],
  customer: CustomerInfo,
  pickup: PickupDetails,
): Promise<SubmittedOrder> => {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fulfillmentType: pickup.type,
        customer: { name: customer.name, phone: customer.phone },
        tableNumber: pickup.tableNumber ?? '',
        deliveryAddress: pickup.address ?? '',
        note: customer.notes ?? '',
        items: items.map((i) => ({
          menuItemId: i.product.id,
          name: i.product.name,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          selectedOptions: i.selectedOptions,
        })),
      }),
    });
  } catch {
    throw new OrderApiError('Could not reach the server. Check your connection and try again.');
  }

  if (res.status === 400) {
    const data = await res.json().catch(() => ({}));
    throw new OrderApiError('Please fix the highlighted fields.', data.fields ?? {});
  }
  if (res.status === 429) {
    throw new OrderApiError('Too many attempts. Please wait a minute and try again.');
  }
  if (!res.ok) {
    throw new OrderApiError('Something went wrong placing your order. Please try again.');
  }
  return res.json();
};
