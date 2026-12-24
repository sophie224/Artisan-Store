CREATE TABLE orders (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number    integer     GENERATED ALWAYS AS IDENTITY (START WITH 1001) UNIQUE,
  -- Null for guest orders.
  user_id         uuid        REFERENCES users (id) ON DELETE SET NULL,
  status          text        NOT NULL DEFAULT 'placed'
                              CHECK (status IN ('placed', 'shipped', 'delivered', 'cancelled')),
  -- The browser sends the same key when it retries, so a retry cannot create a second order.
  idempotency_key uuid        NOT NULL UNIQUE,
  request_hash    text        NOT NULL,
  customer_name   text        NOT NULL,
  customer_email  text        NOT NULL,
  address_line    text        NOT NULL,
  city            text        NOT NULL,
  postal_code     text        NOT NULL,
  country         text        NOT NULL,
  subtotal_cents  integer     NOT NULL CHECK (subtotal_cents >= 0),
  shipping_cents  integer     NOT NULL CHECK (shipping_cents >= 0),
  total_cents     integer     NOT NULL CHECK (total_cents = subtotal_cents + shipping_cents),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX orders_user_id_idx ON orders (user_id, created_at DESC);

-- Name and price are copied from the product, so later catalog edits do not rewrite past orders.
CREATE TABLE order_items (
  order_id         uuid    NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  product_id       text    NOT NULL REFERENCES products (id),
  product_name     text    NOT NULL,
  unit_price_cents integer NOT NULL CHECK (unit_price_cents >= 0),
  quantity         integer NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, product_id)
);

CREATE INDEX order_items_product_id_idx ON order_items (product_id);
