const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(process.env.APPDATA, 'CosmeticsJewelryStore', 'store.db');

async function seed() {
  const SQL = await initSqlJs();

  if (!fs.existsSync(DB_PATH)) {
    console.log('Database not found. Open the app first to create it.');
    return;
  }

  const buffer = fs.readFileSync(DB_PATH);
  const db = new SQL.Database(buffer);

  // ====== PRODUCTS (Cosmetics) ======
  const cosmetics = [
    ['L\'Oreal Hydra Genius Moisturizer', 'Skin Care', 'Moisturizer', 'L\'Oreal', 'LOT-001', 'SKU-SK001', '2025-01-15', '2027-01-15', 1200, 2200, 45, 5, 'cosmetic'],
    ['MAC Studio Fix Foundation', 'Makeup', 'Foundation', 'MAC', 'MAC-002', 'SKU-MK002', '2025-03-01', '2027-03-01', 2500, 4500, 30, 5, 'cosmetic'],
    ['Maybelline Hyper Glossy Mascara', 'Makeup', 'Mascara', 'Maybelline', 'MAY-003', 'SKU-MK003', '2025-02-10', '2026-08-10', 600, 1200, 60, 10, 'cosmetic'],
    ['Nivea Soft Moisturizing Cream', 'Skin Care', 'Cream', 'Nivea', 'NIV-004', 'SKU-SK004', '2025-04-01', '2026-04-01', 350, 650, 80, 10, 'cosmetic'],
    ['Garnier Skin Naturals Face Wash', 'Skin Care', 'Cleanser', 'Garnier', 'GAR-005', 'SKU-SK005', '2025-05-01', '2027-05-01', 280, 520, 100, 15, 'cosmetic'],
    ['Revlon ColorStay Lipstick', 'Makeup', 'Lipstick', 'Revlon', 'REV-006', 'SKU-MK006', '2025-01-20', '2026-07-20', 800, 1500, 40, 5, 'cosmetic'],
    ['Dove Hair Therapy Shampoo', 'Hair Care', 'Shampoo', 'Dove', 'DOV-007', 'SKU-HC007', '2025-06-01', '2027-06-01', 450, 850, 70, 10, 'cosmetic'],
    ['Sunsilk Keratin Smooth Conditioner', 'Hair Care', 'Conditioner', 'Sunsilk', 'SUN-008', 'SKU-HC008', '2025-03-15', '2026-09-15', 380, 720, 55, 8, 'cosmetic'],
    ['Body Shop Shea Body Butter', 'Body Care', 'Body Butter', 'Body Shop', 'BDS-009', 'SKU-BC009', '2025-02-01', '2026-02-01', 1800, 3200, 25, 5, 'cosmetic'],
    ['J. perfumes Musk Noir', 'Fragrances', 'Perfume', 'J.', 'JP-010', 'SKU-FR010', '2025-04-10', '2028-04-10', 900, 1800, 35, 5, 'cosmetic'],
    ['Emor French Kiss Body Spray', 'Fragrances', 'Body Spray', 'Emor', 'EMO-011', 'SKU-FR011', '2025-07-01', '2026-07-01', 350, 650, 50, 8, 'cosmetic'],
    ['Rivaj UK Nail Polish Remover', 'Nail Products', 'Remover', 'Rivaj', 'RIV-012', 'SKU-NP012', '2025-01-01', '2026-06-01', 150, 300, 90, 10, 'cosmetic'],
    ['Miss Rose Foundation', 'Makeup', 'Foundation', 'Miss Rose', 'MR-013', 'SKU-MK013', '2024-12-01', '2025-08-01', 500, 950, 35, 5, 'cosmetic'], // near/expired
    ['Olivia Face Powder', 'Makeup', 'Powder', 'Olivia', 'OLI-014', 'SKU-MK014', '2024-06-01', '2025-06-01', 300, 580, 20, 5, 'cosmetic'], // expired
    ['Kashees Kajal', 'Makeup', 'Eye Liner', 'Kashees', 'KAS-015', 'SKU-MK015', '2025-03-01', '2027-03-01', 250, 500, 45, 5, 'cosmetic'],
    ['Luscious Eyeshadow Palette', 'Makeup', 'Eye Shadow', 'Luscious', 'LUS-016', 'SKU-MK016', '2025-02-15', '2027-02-15', 1500, 2800, 15, 3, 'cosmetic'],
    ['Conatural Face Serum', 'Skin Care', 'Serum', 'Conatural', 'CON-017', 'SKU-SK017', '2025-05-01', '2026-11-01', 850, 1600, 40, 5, 'cosmetic'],
    ['Medora Lipstick', 'Makeup', 'Lipstick', 'Medora', 'MED-018', 'SKU-MK018', '2025-01-10', '2026-01-10', 200, 400, 120, 15, 'cosmetic'], // near expiry
    ['Coconut Hair Oil', 'Hair Care', 'Oil', 'Local', 'CHO-019', 'SKU-HC019', '2025-06-01', '2027-06-01', 180, 350, 200, 20, 'cosmetic'],
    ['Nail Enamel Quick Dry', 'Nail Products', 'Polish', 'Rivaj', 'NE-020', 'SKU-NP020', '2025-03-01', '2026-12-01', 120, 250, 75, 10, 'cosmetic'],
  ];

  for (const p of cosmetics) {
    db.run(`INSERT INTO products (name, category, subcategory, brand, batch_number, sku, manufacturing_date, expiry_date, purchase_price, sale_price, stock_quantity, min_stock_level, type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, p);
  }

  // ====== PRODUCTS (Jewelry) ======
  const jewelry = [
    ['Gold Plated Necklace Set', 'Sets', 'Complete Set', 'Local', 'JWL-101', 'SKU-JW101', '', '', 800, 2200, 12, 2, 'jewelry'],
    ['Pearl Drop Earrings', 'Earrings', 'Drop', 'Local', 'JWL-102', 'SKU-JW102', '', '', 300, 800, 25, 3, 'jewelry'],
    ['Kundan Bridal Necklace', 'Necklaces', 'Bridal', 'Lahore', 'JWL-103', 'SKU-JW103', '', '', 2500, 6500, 5, 1, 'jewelry'],
    ['Silver Ring Collection', 'Rings', 'Silver', 'Karachi', 'JWL-104', 'SKU-JW104', '', '', 200, 550, 40, 5, 'jewelry'],
    ['Crystal Bracelet Pink', 'Bracelets', 'Crystal', 'Local', 'JWL-105', 'SKU-JW105', '', '', 150, 400, 30, 5, 'jewelry'],
    ['Gold Bangle Set (6pc)', 'Bangles', 'Gold Plated', 'Local', 'JWL-106', 'SKU-JW106', '', '', 600, 1500, 20, 3, 'jewelry'],
    ['Anklet Chain Silver', 'Anklets', 'Silver', 'Karachi', 'JWL-107', 'SKU-JW107', '', '', 250, 600, 18, 3, 'jewelry'],
    ['Hair Clip Pearl Set', 'Hair Accessories', 'Clips', 'Local', 'JWL-108', 'SKU-JW108', '', '', 100, 280, 50, 8, 'jewelry'],
    ['Choker Necklace Velvet', 'Necklaces', 'Choker', 'Local', 'JWL-109', 'SKU-JW109', '', '', 200, 500, 35, 5, 'jewelry'],
    ['Jhumka Earrings Gold', 'Earrings', 'Jhumka', 'Lahore', 'JWL-110', 'SKU-JW110', '', '', 400, 1000, 22, 3, 'jewelry'],
    ['Bridal Jewelry Set Complete', 'Sets', 'Bridal', 'Lahore', 'JWL-111', 'SKU-JW111', '', '', 5000, 12000, 3, 1, 'jewelry'],
    ['Everyday Wear Ring', 'Rings', 'Casual', 'Local', 'JWL-112', 'SKU-JW112', '', '', 80, 220, 60, 10, 'jewelry'],
  ];

  for (const p of jewelry) {
    db.run(`INSERT INTO products (name, category, subcategory, brand, batch_number, sku, manufacturing_date, expiry_date, purchase_price, sale_price, stock_quantity, min_stock_level, type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, p);
  }

  // ====== CUSTOMERS ======
  const customers = [
    ['Ayesha Khan', '0321-1234567', 'ayesha@email.com', 'Oily', 'L\'Oreal, MAC', 120, '1995-03-15'],
    ['Fatima Malik', '0333-9876543', 'fatima@email.com', 'Dry', 'Nivea, Dove', 85, '1990-07-22'],
    ['Sara Ahmed', '0300-5551234', 'sara@email.com', 'Combination', 'Maybelline, Revlon', 200, '1998-11-10'],
    ['Hira Butt', '0311-2223344', 'hira@email.com', 'Sensitive', 'Garnier, Conatural', 45, '1993-01-05'],
    ['Zainab Raza', '0345-6667788', 'zainab@email.com', 'Normal', 'MAC, J.', 310, '1988-09-30'],
    ['Nadia Hussain', '0322-4445566', 'nadia@email.com', 'Oily', 'Miss Rose, Olivia', 60, '1996-06-18'],
    ['Mehwish Ali', '0334-8889900', 'mehwish@email.com', 'Dry', 'Body Shop, Luscious', 150, '1992-12-25'],
    ['Rabia Siddiqui', '0312-1112233', 'rabia@email.com', 'Combination', 'Dove, Sunsilk', 90, '1994-04-12'],
  ];

  for (const c of customers) {
    db.run(`INSERT INTO customers (name, phone, email, skin_type, brand_preferences, loyalty_points, birthday) VALUES (?, ?, ?, ?, ?, ?, ?)`, c);
  }

  // ====== SUPPLIERS ======
  const suppliers = [
    ['Kashees Cosmetics Wholesaler', '0321-5556677', 'kashees@wholesale.com', 'Karachi, Saddar Market'],
    ['Lahore Beauty Distributors', '0333-7778899', 'lahorebeauty@gmail.com', 'Lahore, Liberty Market'],
    ['Karachi Jewelry Hub', '0300-3334455', 'karachijewelry@trade.com', 'Karachi, Tariq Road'],
    ['Local Supplier - Rawalpindi', '0311-9990011', 'rawalpindisupplier@gmail.com', 'Rawalpindi, Committee Chowk'],
  ];

  for (const s of suppliers) {
    db.run(`INSERT INTO suppliers (name, phone, email, address) VALUES (?, ?, ?, ?)`, s);
  }

  // ====== PROMOS ======
  const promos = [
    ['Eid Mega Sale', 'percentage', 15, 1000, 500, '2026-06-01', '2026-07-15', 'all', '', 1],
    ['Flat Rs.200 Off', 'flat', 200, 1500, 0, '2026-07-01', '2026-08-31', 'all', '', 1],
    ['Lipstick BOGO', 'bogo', 0, 0, 0, '2026-07-01', '2026-07-31', 'category', 'Makeup', 1],
    ['Clearance Sale - Expired Soon', 'percentage', 30, 500, 300, '2026-07-01', '2026-07-31', 'all', '', 1],
    ['Summer Skincare Deal', 'percentage', 10, 800, 200, '2026-06-15', '2026-09-15', 'category', 'Skin Care', 1],
    ['Jewelry Festival', 'flat', 500, 3000, 0, '2026-07-15', '2026-08-15', 'type', 'jewelry', 0], // inactive
  ];

  for (const p of promos) {
    db.run(`INSERT INTO promos (name, type, value, min_purchase, max_discount, start_date, end_date, applicable_to, applicable_ids, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, p);
  }

  // ====== COMBOS ======
  // Combo 1: Bridal Set
  db.run(`INSERT INTO combos (name, combo_price, start_date, end_date, max_per_customer, is_active) VALUES (?, ?, ?, ?, ?, ?)`, ['Bridal Jewelry + Makeup Set', 8000, '2026-07-01', '2026-12-31', 2, 1]);
  db.run(`INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (?, ?, ?)`, [1, 30, 1]); // Bridal Necklace
  db.run(`INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (?, ?, ?)`, [1, 2, 1]); // MAC Foundation
  db.run(`INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (?, ?, ?)`, [1, 6, 1]); // Revlon Lipstick

  // Combo 2: Hair Care Bundle
  db.run(`INSERT INTO combos (name, combo_price, start_date, end_date, max_per_customer, is_active) VALUES (?, ?, ?, ?, ?, ?)`, ['Hair Care Bundle', 1200, '2026-07-01', '2026-12-31', 0, 1]);
  db.run(`INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (?, ?, ?)`, [2, 7, 1]); // Dove Shampoo
  db.run(`INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (?, ?, ?)`, [2, 8, 1]); // Sunsilk Conditioner
  db.run(`INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (?, ?, ?)`, [2, 19, 1]); // Coconut Oil

  // Combo 3: Daily Wear Jewelry
  db.run(`INSERT INTO combos (name, combo_price, start_date, end_date, max_per_customer, is_active) VALUES (?, ?, ?, ?, ?, ?)`, ['Daily Wear Ring + Bracelet', 700, '2026-07-01', '2026-12-31', 5, 1]);
  db.run(`INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (?, ?, ?)`, [3, 35, 1]); // Silver Ring
  db.run(`INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (?, ?, ?)`, [3, 36, 1]); // Crystal Bracelet

  // ====== SALES (sample historical data) ======
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0];

  // Sale 1
  db.run(`INSERT INTO sales (customer_id, subtotal, discount, tax, total, payment_method, promo_id, sale_date, user_role) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [1, 4500, 0, 0, 4500, 'cash', null, twoDaysAgo + ' 10:30:00', 'sales_girl']);
  db.run(`INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, discount, total) VALUES (?, ?, ?, ?, ?, ?)`, [1, 2, 1, 4500, 0, 4500]); // MAC Foundation

  // Sale 2
  db.run(`INSERT INTO sales (customer_id, subtotal, discount, tax, total, payment_method, promo_id, sale_date, user_role) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [2, 1850, 200, 0, 1650, 'cash', 2, yesterday + ' 14:15:00', 'sales_girl']);
  db.run(`INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, discount, total) VALUES (?, ?, ?, ?, ?, ?)`, [2, 1, 1, 2200, 0, 2200]); // L'Oreal
  db.run(`INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, discount, total) VALUES (?, ?, ?, ?, ?, ?)`, [2, 4, 1, 650, 0, 650]); // Nivea

  // Sale 3
  db.run(`INSERT INTO sales (customer_id, subtotal, discount, tax, total, payment_method, promo_id, sale_date, user_role) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [3, 5000, 0, 0, 5000, 'card', null, today + ' 11:00:00', 'sales_girl']);
  db.run(`INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, discount, total) VALUES (?, ?, ?, ?, ?, ?)`, [3, 31, 1, 6500, 0, 6500]); // Bridal Necklace

  // Sale 4
  db.run(`INSERT INTO sales (customer_id, subtotal, discount, tax, total, payment_method, promo_id, sale_date, user_role) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [4, 1200, 0, 0, 1200, 'cash', null, today + ' 15:30:00', 'sales_girl']);
  db.run(`INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, discount, total) VALUES (?, ?, ?, ?, ?, ?)`, [4, 5, 2, 520, 0, 1040]); // Garnier Face Wash x2
  db.run(`INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, discount, total) VALUES (?, ?, ?, ?, ?, ?)`, [4, 12, 1, 300, 0, 300]); // Nail Polish Remover

  // ====== PURCHASES ======
  db.run(`INSERT INTO purchases (supplier_id, total_amount, paid_amount, purchase_date, notes) VALUES (?, ?, ?, ?, ?)`, [1, 25000, 25000, twoDaysAgo + ' 09:00:00', 'Monthly stock order']);
  db.run(`INSERT INTO purchases (supplier_id, total_amount, paid_amount, purchase_date, notes) VALUES (?, ?, ?, ?, ?)`, [2, 15000, 10000, yesterday + ' 11:00:00', 'Skincare restock - partial payment']);

  // Save
  const data = db.export();
  const buffer_out = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer_out);

  console.log('');
  console.log('==========================================');
  console.log('  Sample Data Added Successfully!');
  console.log('==========================================');
  console.log('');
  console.log('  Products:   32 (20 cosmetics + 12 jewelry)');
  console.log('  Customers:  8');
  console.log('  Suppliers:  4');
  console.log('  Promos:     6');
  console.log('  Combos:     3');
  console.log('  Sales:      4');
  console.log('  Purchases:  2');
  console.log('');
  console.log('  Restart the app to see the data!');
  console.log('==========================================');
}

seed().catch(console.error);
