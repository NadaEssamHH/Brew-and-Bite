// Hand-written validation (no extra library). Enforces BRULE-02 and FR-10..FR-13.

export type FulfillmentType = 'table' | 'delivery';

export interface OrderItemInput {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  selectedOptions: Record<string, unknown>;
}

export interface OrderInput {
  fulfillmentType: FulfillmentType;
  customer: { name: string | null; phone: string | null };
  tableNumber: string | null;
  deliveryAddress: string | null;
  note: string | null;
  items: OrderItemInput[];
}

export type FieldErrors = Record<string, string>;

const PHONE_RE = /^\+?[\d\s\-().]{7,25}$/;
const MAX_ITEMS = 50;
const MAX_QTY = 99;
const MAX_UNIT_PRICE = 1000;

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const cleanString = (v: unknown): string | null => {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t.length ? t : null;
};

export const validateOrder = (
  body: unknown,
): { ok: true; value: OrderInput } | { ok: false; errors: FieldErrors } => {
  const errors: FieldErrors = {};
  if (!isObject(body)) return { ok: false, errors: { body: 'Request body must be a JSON object.' } };

  const fulfillmentType = body.fulfillmentType;
  if (fulfillmentType !== 'table' && fulfillmentType !== 'delivery') {
    errors.fulfillmentType = 'Choose Table Pickup or Instant Delivery.';
  }

  const customer = isObject(body.customer) ? body.customer : {};
  const name = cleanString(customer.name);
  const phone = cleanString(customer.phone);
  const tableNumber = cleanString(body.tableNumber);
  const deliveryAddress = cleanString(body.deliveryAddress);
  const note = cleanString(body.note);

  if (name && name.length > 100) errors.name = 'Name is too long (max 100 characters).';
  if (phone && !PHONE_RE.test(phone)) errors.phone = 'Enter a valid phone number.';
  if (tableNumber && tableNumber.length > 20) errors.tableNumber = 'Table number is too long.';
  if (deliveryAddress && deliveryAddress.length > 300) errors.deliveryAddress = 'Address is too long (max 300 characters).';
  if (note && note.length > 500) errors.note = 'Note is too long (max 500 characters).';

  if (fulfillmentType === 'table' && !tableNumber) {
    errors.tableNumber = 'Table number is required for Table Pickup.';
  }
  if (fulfillmentType === 'delivery') {
    if (!name) errors.name = 'Name is required for delivery.';
    if (!phone) errors.phone = 'Phone is required for delivery.';
    if (!deliveryAddress) errors.deliveryAddress = 'Delivery address is required.';
  }

  const items: OrderItemInput[] = [];
  if (!Array.isArray(body.items) || body.items.length === 0) {
    errors.items = 'Your cart is empty.';
  } else if (body.items.length > MAX_ITEMS) {
    errors.items = `Too many items (max ${MAX_ITEMS}).`;
  } else {
    body.items.forEach((raw, i) => {
      const it = isObject(raw) ? raw : {};
      const menuItemId = cleanString(it.menuItemId);
      const itemName = cleanString(it.name);
      const quantity = it.quantity;
      const unitPrice = it.unitPrice;
      const opts = isObject(it.selectedOptions) ? it.selectedOptions : {};

      if (!menuItemId || menuItemId.length > 50) errors[`items.${i}.menuItemId`] = 'Invalid item.';
      if (!itemName || itemName.length > 150) errors[`items.${i}.name`] = 'Invalid item name.';
      if (!Number.isInteger(quantity) || (quantity as number) < 1 || (quantity as number) > MAX_QTY) {
        errors[`items.${i}.quantity`] = `Quantity must be a whole number from 1 to ${MAX_QTY}.`;
      }
      if (typeof unitPrice !== 'number' || !Number.isFinite(unitPrice) || unitPrice < 0 || unitPrice > MAX_UNIT_PRICE) {
        errors[`items.${i}.unitPrice`] = 'Invalid price.';
      }
      if (JSON.stringify(opts).length > 2000) errors[`items.${i}.selectedOptions`] = 'Options too large.';

      if (menuItemId && itemName && typeof quantity === 'number' && typeof unitPrice === 'number') {
        items.push({ menuItemId, name: itemName, quantity, unitPrice, selectedOptions: opts });
      }
    });
  }

  if (Object.keys(errors).length) return { ok: false, errors };

  return {
    ok: true,
    value: {
      fulfillmentType: fulfillmentType as FulfillmentType,
      customer: { name, phone },
      tableNumber: fulfillmentType === 'table' ? tableNumber : null,
      deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress : null,
      note,
      items,
    },
  };
};
