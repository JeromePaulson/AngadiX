-- AngadiX Seed Data
-- Run after migration to populate development data

-- Insert sample store config
INSERT INTO store (name, address, phone, currency, tax_rate, receipt_header, receipt_footer)
VALUES (
    'AngadiX Demo',
    '123 Market Street, Mumbai, MH 400001',
    '+91 98765 43210',
    'INR',
    18.00,
    'Thank you for shopping with us!',
    'Visit us again soon!'
);

-- Insert sample categories
INSERT INTO categories (name, description, color, sort_order) VALUES
    ('Beverages', 'Soft drinks, juices, water', '#3B82F6', 1),
    ('Snacks', 'Chips, biscuits, namkeen', '#F59E0B', 2),
    ('Dairy', 'Milk, curd, cheese, butter', '#10B981', 3),
    ('Personal Care', 'Soaps, shampoos, toothpaste', '#8B5CF6', 4),
    ('Grocery', 'Rice, flour, pulses, spices', '#EF4444', 5),
    ('Stationery', 'Pens, notebooks, office supplies', '#EC4899', 6);

-- Insert simple products (no variants)
INSERT INTO products (id, barcode, sku, name, description, cost_price, selling_price, category_id, unit, has_variants) VALUES
    ('00000000-0000-0000-0000-000000000001', '8901234567890', 'SKU-001', 'Coca-Cola 500ml', 'Coca-Cola soft drink 500ml bottle',
     30.00, 40.00, (SELECT id FROM categories WHERE name = 'Beverages'), 'piece', false),
    ('00000000-0000-0000-0000-000000000002', '8901234567891', 'SKU-002', 'Lays Classic 52g', 'Lays classic salted potato chips',
     15.00, 20.00, (SELECT id FROM categories WHERE name = 'Snacks'), 'piece', false);

-- Insert variant product
INSERT INTO products (id, name, description, cost_price, selling_price, category_id, unit, has_variants) VALUES
    ('00000000-0000-0000-0000-000000000003', 'Basmati Rice', 'Premium basmati rice in various sizes',
     0, 0, (SELECT id FROM categories WHERE name = 'Grocery'), 'piece', true);

-- Insert variants for Basmati Rice
INSERT INTO variants (id, product_id, barcode, sku, name, cost_price, selling_price, attributes, sort_order) VALUES
    ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', '8901234567801', 'Rice-1KG', '1kg Bag', 70.00, 85.00, '{"weight":"1kg"}', 1),
    ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', '8901234567805', 'Rice-5KG', '5kg Bag', 330.00, 400.00, '{"weight":"5kg"}', 2);

-- Insert inventory for simple products
INSERT INTO inventory (product_id, quantity, low_stock_threshold) VALUES
    ('00000000-0000-0000-0000-000000000001', 48, 12),
    ('00000000-0000-0000-0000-000000000002', 36, 10);

-- Insert inventory for variants
INSERT INTO inventory (product_id, variant_id, quantity, low_stock_threshold) VALUES
    ('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 20, 5),
    ('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', 10, 2);

-- Note: The owner account is created via the /api/v1/store/setup endpoint
-- during the first-time setup flow. Do NOT seed user passwords here.
