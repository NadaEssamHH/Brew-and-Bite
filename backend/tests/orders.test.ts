// Needs a Postgres: TEST_DATABASE_URL=postgres://user@localhost:5432/brew_test npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import pg from 'pg';
import { createApp } from '../src/app.js';
import { schemaSql } from '../src/db/migrate.js';

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('Set TEST_DATABASE_URL to run the backend tests.');

const pool = new pg.Pool({ connectionString: url });
let server: ReturnType<ReturnType<typeof createApp>['listen']>;
let base = '';

before(async () => {
  await pool.query('DROP TABLE IF EXISTS order_items, orders CASCADE');
  await pool.query(await schemaSql());
  server = createApp(pool, { taxRate: 0.08 }).listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(async () => {
  server.close();
  await pool.end();
});

const post = (body: unknown) =>
  fetch(`${base}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

const item = { menuItemId: 'm1', name: 'Latte', quantity: 2, unitPrice: 4.5, selectedOptions: { size: 'M' } };

test('table order: stored, totals recomputed server-side', async () => {
  const res = await post({
    fulfillmentType: 'table',
    tableNumber: '4',
    items: [item],
    subtotal: 0.01, // ignored
    totalAmount: 0.01, // ignored
  });
  assert.equal(res.status, 201);
  const o = await res.json();
  assert.match(o.id, /^\d{6}$/);
  assert.equal(o.subtotal, 9);
  assert.equal(o.tax, 0.72);
  assert.equal(o.totalAmount, 9.72);
  assert.equal(o.status, 'pending');

  const got = await (await fetch(`${base}/api/orders/${o.id}`)).json();
  assert.equal(got.tableNumber, '4');
  assert.equal(got.items[0].lineTotal, 9);
  assert.deepEqual(got.items[0].selectedOptions, { size: 'M' });
});

test('table order needs a table number', async () => {
  const res = await post({ fulfillmentType: 'table', items: [item] });
  assert.equal(res.status, 400);
  assert.ok((await res.json()).fields.tableNumber);
});

test('delivery needs name, phone, address', async () => {
  const res = await post({ fulfillmentType: 'delivery', items: [item] });
  assert.equal(res.status, 400);
  const { fields } = await res.json();
  assert.ok(fields.name && fields.phone && fields.deliveryAddress);
});

test('valid delivery order', async () => {
  const res = await post({
    fulfillmentType: 'delivery',
    customer: { name: 'Sara', phone: '+20 100 123 4567' },
    deliveryAddress: '12 Nile St',
    note: 'No sugar',
    items: [item],
  });
  assert.equal(res.status, 201);
  assert.equal((await res.json()).deliveryAddress, '12 Nile St');
});

test('rejects empty cart, bad quantity, bad price, bad phone', async () => {
  assert.equal((await post({ fulfillmentType: 'table', tableNumber: '1', items: [] })).status, 400);
  assert.equal((await post({ fulfillmentType: 'table', tableNumber: '1', items: [{ ...item, quantity: 0 }] })).status, 400);
  assert.equal((await post({ fulfillmentType: 'table', tableNumber: '1', items: [{ ...item, unitPrice: -1 }] })).status, 400);
  assert.equal((await post({ fulfillmentType: 'table', tableNumber: '1', customer: { phone: 'abc' }, items: [item] })).status, 400);
});

test('malformed JSON -> 400, unknown ref -> 404, bad ref -> 400', async () => {
  assert.equal((await post('{nope')).status, 400);
  assert.equal((await fetch(`${base}/api/orders/999999`)).status, 404);
  assert.equal((await fetch(`${base}/api/orders/abc`)).status, 400);
});

test('failed validation writes nothing', async () => {
  const before = (await pool.query('SELECT count(*)::int AS n FROM orders')).rows[0].n;
  await post({ fulfillmentType: 'table', items: [item] });
  const after = (await pool.query('SELECT count(*)::int AS n FROM orders')).rows[0].n;
  assert.equal(after, before);
});
