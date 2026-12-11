import { randomInt } from 'node:crypto';
import type pg from 'pg';
import type { OrderInput } from '../validation/orderValidation.js';

export interface OrderRecord {
  id: string; // order_ref shown to the customer
  fulfillmentType: 'table' | 'delivery';
  customer: { name: string | null; phone: string | null };
  tableNumber: string | null;
  deliveryAddress: string | null;
  note: string | null;
  items: {
    menuItemId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    selectedOptions: Record<string, unknown>;
  }[];
  subtotal: number;
  tax: number;
  totalAmount: number;
  status: string;
  createdAt: string;
}

const toCents = (n: number) => Math.round(n * 100);
const fromCents = (c: number) => c / 100;

// Totals are always recomputed on the server; client-sent totals are ignored.
export const computeTotals = (items: OrderInput['items'], taxRate: number) => {
  const lines = items.map((i) => ({ ...i, lineCents: i.quantity * toCents(i.unitPrice) }));
  const subtotalCents = lines.reduce((s, l) => s + l.lineCents, 0);
  const taxCents = Math.round(subtotalCents * taxRate);
  return { lines, subtotalCents, taxCents, totalCents: subtotalCents + taxCents };
};

const newRef = () => String(randomInt(100000, 1000000));

export const createOrder = async (
  db: pg.Pool,
  input: OrderInput,
  taxRate: number,
): Promise<OrderRecord> => {
  const { lines, subtotalCents, taxCents, totalCents } = computeTotals(input.items, taxRate);
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    let orderRow: Record<string, any> | undefined;
    for (let attempt = 0; attempt < 5 && !orderRow; attempt++) {
      await client.query('SAVEPOINT ins');
      try {
        const res = await client.query(
          `INSERT INTO orders
             (order_ref, fulfillment_type, customer_name, customer_phone, table_number,
              delivery_address, note, subtotal, tax, total)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
           RETURNING id, order_ref, status, created_at`,
          [
            newRef(),
            input.fulfillmentType,
            input.customer.name,
            input.customer.phone,
            input.tableNumber,
            input.deliveryAddress,
            input.note,
            fromCents(subtotalCents),
            fromCents(taxCents),
            fromCents(totalCents),
          ],
        );
        orderRow = res.rows[0];
      } catch (err: any) {
        await client.query('ROLLBACK TO SAVEPOINT ins');
        if (err.code !== '23505') throw err; // retry only on order_ref collision
      }
    }
    if (!orderRow) throw new Error('Could not allocate a unique order reference.');

    for (const l of lines) {
      await client.query(
        `INSERT INTO order_items (order_id, menu_item_id, name, quantity, unit_price, line_total, options)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [
          orderRow.id,
          l.menuItemId,
          l.name,
          l.quantity,
          l.unitPrice,
          fromCents(l.lineCents),
          JSON.stringify(l.selectedOptions),
        ],
      );
    }

    await client.query('COMMIT');

    return {
      id: orderRow.order_ref,
      fulfillmentType: input.fulfillmentType,
      customer: input.customer,
      tableNumber: input.tableNumber,
      deliveryAddress: input.deliveryAddress,
      note: input.note,
      items: lines.map((l) => ({
        menuItemId: l.menuItemId,
        name: l.name,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
        lineTotal: fromCents(l.lineCents),
        selectedOptions: l.selectedOptions,
      })),
      subtotal: fromCents(subtotalCents),
      tax: fromCents(taxCents),
      totalAmount: fromCents(totalCents),
      status: orderRow.status,
      createdAt: new Date(orderRow.created_at).toISOString(),
    };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
};

export const findOrderByRef = async (db: pg.Pool, ref: string): Promise<OrderRecord | null> => {
  const o = await db.query('SELECT * FROM orders WHERE order_ref = $1', [ref]);
  if (!o.rows.length) return null;
  const row = o.rows[0];
  const items = await db.query('SELECT * FROM order_items WHERE order_id = $1 ORDER BY id', [row.id]);
  return {
    id: row.order_ref,
    fulfillmentType: row.fulfillment_type,
    customer: { name: row.customer_name, phone: row.customer_phone },
    tableNumber: row.table_number,
    deliveryAddress: row.delivery_address,
    note: row.note,
    items: items.rows.map((r) => ({
      menuItemId: r.menu_item_id,
      name: r.name,
      quantity: r.quantity,
      unitPrice: Number(r.unit_price),
      lineTotal: Number(r.line_total),
      selectedOptions: r.options,
    })),
    subtotal: Number(row.subtotal),
    tax: Number(row.tax),
    totalAmount: Number(row.total),
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
  };
};
