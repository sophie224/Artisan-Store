-- Money is stored as whole cents, so totals never pick up rounding errors.
CREATE TABLE products (
  id          text    PRIMARY KEY,
  slug        text    NOT NULL UNIQUE,
  name        text    NOT NULL,
  description text    NOT NULL,
  category    text    NOT NULL,
  price_cents integer NOT NULL CHECK (price_cents >= 0),
  stock       integer NOT NULL CHECK (stock >= 0),
  image_src   text    NOT NULL,
  image_alt   text    NOT NULL,
  details     text[]  NOT NULL DEFAULT '{}',
  position    integer NOT NULL DEFAULT 0
);

CREATE INDEX products_category_idx ON products (category);
