-- Migration: 002_variants_inventory
-- Date: 2026-04-21

BEGIN;

-- 1. Add location_id to store
ALTER TABLE store ADD COLUMN location_id UUID;

-- 2. Add new columns to products
ALTER TABLE products ADD COLUMN sku VARCHAR(50) UNIQUE;
ALTER TABLE products ADD COLUMN has_variants BOOLEAN NOT NULL DEFAULT false;

-- 3. Create variants table
CREATE TABLE variants (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    barcode         VARCHAR(50) UNIQUE,
    sku             VARCHAR(50) UNIQUE,
    name            VARCHAR(255) NOT NULL,
    cost_price      DECIMAL(12,2) NOT NULL,
    selling_price   DECIMAL(12,2) NOT NULL,
    attributes      JSONB DEFAULT '{}',
    sort_order      INTEGER DEFAULT 0,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_variants_product ON variants(product_id);
CREATE INDEX idx_variants_barcode ON variants(barcode);
CREATE INDEX idx_variants_sku ON variants(sku);
CREATE INDEX idx_variants_active ON variants(is_active);

-- trigger for updated_at
CREATE TRIGGER update_variants_updated_at
    BEFORE UPDATE ON variants
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 4. Create inventory table
CREATE TABLE inventory (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_id          UUID REFERENCES variants(id) ON DELETE CASCADE,
    location_id         UUID,
    quantity            INTEGER NOT NULL DEFAULT 0,
    low_stock_threshold INTEGER NOT NULL DEFAULT 10,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_inventory_product_variant_location
        UNIQUE (product_id, variant_id, location_id)
);

CREATE INDEX idx_inventory_product ON inventory(product_id);
CREATE INDEX idx_inventory_variant ON inventory(variant_id);
CREATE INDEX idx_inventory_location ON inventory(location_id);
CREATE INDEX idx_inventory_low_stock ON inventory(quantity, low_stock_threshold);

-- 5. Migrate existing stock data from products to inventory
INSERT INTO inventory (product_id, quantity, low_stock_threshold)
SELECT id, stock_quantity, low_stock_threshold FROM products;

-- 6. Drop obsolete columns from products
ALTER TABLE products DROP COLUMN stock_quantity;
ALTER TABLE products DROP COLUMN low_stock_threshold;

-- 7. Rename transactions -> orders
ALTER TABLE transactions RENAME TO orders;
ALTER INDEX idx_transactions_receipt RENAME TO idx_orders_number;
ALTER INDEX idx_transactions_cashier RENAME TO idx_orders_cashier;
ALTER INDEX idx_transactions_created RENAME TO idx_orders_created;
ALTER INDEX idx_transactions_status RENAME TO idx_orders_status;

-- Handle constraints manually: renaming check constraints isn't strictly necessary but dropping and recreating is safer if modifying
ALTER TABLE orders RENAME COLUMN receipt_number TO order_number;
ALTER TABLE orders ADD COLUMN location_id UUID;
ALTER TABLE orders ADD COLUMN discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00;

-- Drop old status check (it might have an auto-generated name so we find and drop it or just leave it and add a new one, but postgres restricts it. Let's do it cleanly by dropping the check constraint)
ALTER TABLE orders DROP CONSTRAINT IF EXISTS transactions_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK (status IN ('completed', 'refunded', 'partially_refunded', 'voided'));

-- Drop payment_method check from orders since we will move it
ALTER TABLE orders DROP CONSTRAINT IF EXISTS transactions_payment_method_check;

-- 8. Create payments table
CREATE TABLE payments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    payment_method  VARCHAR(20) NOT NULL DEFAULT 'cash' CHECK (payment_method IN ('cash')),
    amount_tendered DECIMAL(12,2) NOT NULL,
    amount_due      DECIMAL(12,2) NOT NULL,
    change_given    DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_order ON payments(order_id);
CREATE INDEX idx_payments_method ON payments(payment_method);

-- 9. Migrate payment data
INSERT INTO payments (order_id, payment_method, amount_tendered, amount_due, change_given)
SELECT id, payment_method, amount_paid, total_amount, change_given FROM orders;

-- 10. Drop payment columns from orders
ALTER TABLE orders DROP COLUMN amount_paid;
ALTER TABLE orders DROP COLUMN change_given;
ALTER TABLE orders DROP COLUMN payment_method;

-- 11. Rename transaction_items -> order_items
ALTER TABLE transaction_items RENAME TO order_items;
ALTER INDEX idx_txn_items_transaction RENAME TO idx_order_items_order;
ALTER INDEX idx_txn_items_product RENAME TO idx_order_items_product;

ALTER TABLE order_items RENAME COLUMN transaction_id TO order_id;
ALTER TABLE order_items ADD COLUMN variant_id UUID REFERENCES variants(id) ON DELETE SET NULL;
ALTER TABLE order_items ADD COLUMN variant_name VARCHAR(255);
ALTER TABLE order_items ADD COLUMN discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00;

CREATE INDEX idx_order_items_variant ON order_items(variant_id);

-- 12. Fix refunds and refund_items references
ALTER TABLE refunds RENAME COLUMN transaction_id TO order_id;
ALTER INDEX idx_refunds_transaction RENAME TO idx_refunds_order;
-- Because the table renamed, the constraint name was transaction_id in the create script
-- It depends if there is a constraint name. We rely on postgres auto-handling FK renaming if the target table was renamed. 
-- Wait, we just renamed transactions -> orders. The FOREIGN KEY constraint on refunds points to transactions, which is now orders. Postgres automatically updates the FK relation name internally.
-- Same for refund_items -> transaction_item_id -> order_item_id
ALTER TABLE refund_items RENAME COLUMN transaction_item_id TO order_item_id;

COMMIT;
