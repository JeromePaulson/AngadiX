-- AngadiX POS Database Schema
-- Migration: 001_initial_schema
-- Date: 2026-04-21

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- STORE CONFIG (single row)
-- ============================================
CREATE TABLE store (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(255) NOT NULL,
    address         TEXT,
    phone           VARCHAR(20),
    currency        VARCHAR(3) NOT NULL DEFAULT 'INR',
    tax_rate        DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    receipt_header  TEXT,
    receipt_footer  TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- USERS (staff accounts)
-- ============================================
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username        VARCHAR(50) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(100) NOT NULL,
    role            VARCHAR(20) NOT NULL CHECK (role IN ('owner', 'manager', 'cashier')),
    is_active       BOOLEAN NOT NULL DEFAULT true,
    last_login      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);

-- ============================================
-- CATEGORIES
-- ============================================
CREATE TABLE categories (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(100) NOT NULL UNIQUE,
    description     VARCHAR(255),
    color           VARCHAR(7) DEFAULT '#6366F1',
    sort_order      INTEGER DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- PRODUCTS
-- ============================================
CREATE TABLE products (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    barcode             VARCHAR(50) UNIQUE,
    name                VARCHAR(255) NOT NULL,
    description         TEXT,
    cost_price          DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    selling_price       DECIMAL(12,2) NOT NULL,
    stock_quantity      INTEGER NOT NULL DEFAULT 0,
    low_stock_threshold INTEGER NOT NULL DEFAULT 10,
    category_id         UUID REFERENCES categories(id) ON DELETE SET NULL,
    unit                VARCHAR(20) DEFAULT 'piece',
    is_active           BOOLEAN NOT NULL DEFAULT true,
    image_url           VARCHAR(500),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_barcode ON products(barcode);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_active ON products(is_active);

-- ============================================
-- TRANSACTIONS (completed sales)
-- ============================================
CREATE TABLE transactions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    receipt_number  VARCHAR(20) NOT NULL UNIQUE,
    cashier_id      UUID REFERENCES users(id) ON DELETE SET NULL,
    subtotal        DECIMAL(12,2) NOT NULL,
    tax_amount      DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_amount    DECIMAL(12,2) NOT NULL,
    amount_paid     DECIMAL(12,2) NOT NULL,
    change_given    DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    payment_method  VARCHAR(10) NOT NULL DEFAULT 'cash' CHECK (payment_method IN ('cash')),
    status          VARCHAR(20) NOT NULL DEFAULT 'completed'
                    CHECK (status IN ('completed', 'refunded', 'partially_refunded')),
    notes           TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_transactions_receipt ON transactions(receipt_number);
CREATE INDEX idx_transactions_cashier ON transactions(cashier_id);
CREATE INDEX idx_transactions_created ON transactions(created_at DESC);
CREATE INDEX idx_transactions_status ON transactions(status);

-- ============================================
-- TRANSACTION ITEMS (line items in a sale)
-- ============================================
CREATE TABLE transaction_items (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id  UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    product_id      UUID REFERENCES products(id) ON DELETE SET NULL,
    product_name    VARCHAR(255) NOT NULL,
    unit_price      DECIMAL(12,2) NOT NULL,
    quantity        INTEGER NOT NULL CHECK (quantity > 0),
    subtotal        DECIMAL(12,2) NOT NULL
);

CREATE INDEX idx_txn_items_transaction ON transaction_items(transaction_id);
CREATE INDEX idx_txn_items_product ON transaction_items(product_id);

-- ============================================
-- REFUNDS
-- ============================================
CREATE TABLE refunds (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    refund_number   VARCHAR(20) NOT NULL UNIQUE,
    transaction_id  UUID NOT NULL REFERENCES transactions(id),
    processed_by    UUID REFERENCES users(id) ON DELETE SET NULL,
    refund_amount   DECIMAL(12,2) NOT NULL,
    reason          TEXT NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'completed'
                    CHECK (status IN ('completed', 'cancelled')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_refunds_transaction ON refunds(transaction_id);
CREATE INDEX idx_refunds_created ON refunds(created_at DESC);

-- ============================================
-- REFUND ITEMS
-- ============================================
CREATE TABLE refund_items (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    refund_id           UUID NOT NULL REFERENCES refunds(id) ON DELETE CASCADE,
    transaction_item_id UUID NOT NULL REFERENCES transaction_items(id),
    quantity            INTEGER NOT NULL CHECK (quantity > 0),
    amount              DECIMAL(12,2) NOT NULL
);

CREATE INDEX idx_refund_items_refund ON refund_items(refund_id);

-- ============================================
-- TRIGGER: auto-update updated_at on products
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_store_updated_at
    BEFORE UPDATE ON store
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
