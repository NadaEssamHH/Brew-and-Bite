-- Orders placed by guests (no accounts, no payment data: FR-13, FR-19, BRULE-03).
CREATE TABLE IF NOT EXISTS orders (
  id               SERIAL PRIMARY KEY,
  order_ref        VARCHAR(12) NOT NULL UNIQUE,          -- short code shown to customer / in WhatsApp
  fulfillment_type VARCHAR(10) NOT NULL CHECK (fulfillment_type IN ('table', 'delivery')),
  customer_name    VARCHAR(100),
  customer_phone   VARCHAR(30),
  table_number     VARCHAR(20),
  delivery_address VARCHAR(300),
  note             VARCHAR(500),
  subtotal         NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0),
  tax              NUMERIC(10,2) NOT NULL CHECK (tax >= 0),
  total            NUMERIC(10,2) NOT NULL CHECK (total >= 0),
  status           VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- BRULE-02: table pickup needs a table number; delivery needs name, phone, address
  CONSTRAINT table_requires_number CHECK (fulfillment_type <> 'table' OR table_number IS NOT NULL),
  CONSTRAINT delivery_requires_details CHECK (
    fulfillment_type <> 'delivery'
    OR (customer_name IS NOT NULL AND customer_phone IS NOT NULL AND delivery_address IS NOT NULL)
  )
);

CREATE TABLE IF NOT EXISTS order_items (
  id           SERIAL PRIMARY KEY,
  order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id VARCHAR(50) NOT NULL,   -- TODO: add FK to menu_items once the catalog table exists
  name         VARCHAR(150) NOT NULL,  -- snapshot at order time
  quantity     INTEGER NOT NULL CHECK (quantity > 0),
  unit_price   NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),
  line_total   NUMERIC(10,2) NOT NULL CHECK (line_total >= 0),
  options      JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
