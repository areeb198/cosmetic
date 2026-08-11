const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { initDatabase, getDb, saveDatabase } = require('./database');

let mainWindow;
let saveTimeout = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'Cosmetics & Jewelry Store Manager',
    icon: path.join(__dirname, '..', 'public', 'icon.png'),
  });

  if (process.env.NODE_ENV === 'development' || process.argv.includes('--dev')) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(async () => {
  await initDatabase();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// Debounced save - batches multiple writes into one disk save
function debouncedSave() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    saveDatabase();
    saveTimeout = null;
  }, 200);
}

// Get local date string YYYY-MM-DD
function getLocalDate() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// FIX: Use prepared statements for parameterized queries (sql.js db.exec ignores params)
function runQuery(sql, params = []) {
  const db = getDb();
  try {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    stmt.step();
    stmt.free();
    debouncedSave();
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

function getAll(sql, params = []) {
  const db = getDb();
  try {
    const stmt = db.prepare(sql);
    if (params.length > 0) {
      stmt.bind(params);
    }
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    stmt.free();
    return { success: true, data: rows };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

function getOne(sql, params = []) {
  const result = getAll(sql, params);
  if (result.success && result.data.length > 0) {
    return { success: true, data: result.data[0] };
  }
  return { success: true, data: null };
}

// Run multiple queries in a transaction-like batch (single save at end)
function runBatch(queries) {
  const db = getDb();
  try {
    for (const { sql, params } of queries) {
      const stmt = db.prepare(sql);
      if (params && params.length > 0) stmt.bind(params);
      stmt.step();
      stmt.free();
    }
    debouncedSave();
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

function getLastInsertId() {
  const db = getDb();
  const result = db.exec('SELECT last_insert_rowid()');
  if (result.length > 0 && result[0].values.length > 0) {
    return result[0].values[0][0];
  }
  return null;
}

// ====== PRODUCTS ======
ipcMain.handle('products:getAll', (_, filters = {}) => {
  let sql = 'SELECT * FROM products WHERE 1=1';
  const params = [];
  if (filters.category) { sql += ' AND category = ?'; params.push(filters.category); }
  if (filters.brand) { sql += ' AND brand = ?'; params.push(filters.brand); }
  if (filters.type) { sql += ' AND type = ?'; params.push(filters.type); }
  if (filters.search) {
    sql += ' AND (name LIKE ? OR brand LIKE ? OR sku LIKE ?)';
    params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
  }
  sql += ' ORDER BY id DESC';
  return getAll(sql, params);
});

ipcMain.handle('products:getById', (_, id) => {
  return getOne('SELECT * FROM products WHERE id = ?', [id]);
});

ipcMain.handle('products:create', (_, product) => {
  if (!product.name || !product.category) {
    return { success: false, error: 'Name and category are required' };
  }
  const sql = `INSERT INTO products (name, category, subcategory, brand, batch_number, sku, manufacturing_date, expiry_date, purchase_price, sale_price, stock_quantity, min_stock_level, type, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const params = [product.name, product.category, product.subcategory || '', product.brand || '', product.batch_number || '', product.sku || '', product.manufacturing_date || '', product.expiry_date || '', product.purchase_price || 0, product.sale_price || 0, product.stock_quantity || 0, product.min_stock_level || 5, product.type || 'cosmetic', product.image || ''];
  return runQuery(sql, params);
});

ipcMain.handle('products:update', (_, product) => {
  if (!product.name || !product.category) {
    return { success: false, error: 'Name and category are required' };
  }
  const sql = `UPDATE products SET name=?, category=?, subcategory=?, brand=?, batch_number=?, sku=?, manufacturing_date=?, expiry_date=?, purchase_price=?, sale_price=?, stock_quantity=?, min_stock_level=?, type=?, image=?, updated_at=datetime('now','localtime') WHERE id=?`;
  const params = [product.name, product.category, product.subcategory || '', product.brand || '', product.batch_number || '', product.sku || '', product.manufacturing_date || '', product.expiry_date || '', product.purchase_price || 0, product.sale_price || 0, product.stock_quantity || 0, product.min_stock_level || 5, product.type || 'cosmetic', product.image || '', product.id];
  return runQuery(sql, params);
});

ipcMain.handle('products:delete', (_, id) => {
  return runQuery('DELETE FROM products WHERE id = ?', [id]);
});

// FIX: Include out-of-stock items in low stock alerts
ipcMain.handle('products:getLowStock', () => {
  return getAll('SELECT * FROM products WHERE stock_quantity <= min_stock_level ORDER BY stock_quantity ASC');
});

ipcMain.handle('products:getNearExpiry', () => {
  return getAll(`SELECT * FROM products WHERE expiry_date != '' AND expiry_date IS NOT NULL AND date(expiry_date) <= date('now', '+30 days') AND date(expiry_date) >= date('now') ORDER BY expiry_date ASC`);
});

ipcMain.handle('products:getExpired', () => {
  return getAll(`SELECT * FROM products WHERE expiry_date != '' AND expiry_date IS NOT NULL AND date(expiry_date) < date('now') ORDER BY expiry_date ASC`);
});

// ====== SUPPLIERS ======
ipcMain.handle('suppliers:getAll', () => {
  return getAll('SELECT * FROM suppliers ORDER BY id DESC');
});

ipcMain.handle('suppliers:create', (_, supplier) => {
  if (!supplier.name) return { success: false, error: 'Supplier name is required' };
  return runQuery('INSERT INTO suppliers (name, phone, email, address) VALUES (?, ?, ?, ?)', [supplier.name, supplier.phone || '', supplier.email || '', supplier.address || '']);
});

ipcMain.handle('suppliers:update', (_, supplier) => {
  return runQuery('UPDATE suppliers SET name=?, phone=?, email=?, address=? WHERE id=?', [supplier.name, supplier.phone || '', supplier.email || '', supplier.address || '', supplier.id]);
});

ipcMain.handle('suppliers:delete', (_, id) => {
  return runQuery('DELETE FROM suppliers WHERE id = ?', [id]);
});

// ====== PURCHASES ======
ipcMain.handle('purchases:getAll', () => {
  return getAll(`SELECT p.*, s.name as supplier_name FROM purchases p LEFT JOIN suppliers s ON p.supplier_id = s.id ORDER BY p.id DESC`);
});

ipcMain.handle('purchases:create', (_, purchase) => {
  if (!purchase.items || purchase.items.length === 0) {
    return { success: false, error: 'At least one item is required' };
  }
  const queries = [
    { sql: 'INSERT INTO purchases (supplier_id, total_amount, paid_amount, notes) VALUES (?, ?, ?, ?)', params: [purchase.supplier_id, purchase.total_amount, purchase.paid_amount || 0, purchase.notes || ''] }
  ];
  for (const item of purchase.items) {
    queries.push({ sql: 'INSERT INTO purchase_items (purchase_id, product_id, quantity, batch_number, purchase_price, expiry_date) VALUES (last_insert_rowid(), ?, ?, ?, ?, ?)', params: [item.product_id, item.quantity, item.batch_number || '', item.purchase_price, item.expiry_date || ''] });
    queries.push({ sql: 'UPDATE products SET stock_quantity = stock_quantity + ?, purchase_price = ? WHERE id = ?', params: [item.quantity, item.purchase_price, item.product_id] });
  }
  return runBatch(queries);
});

// ====== CUSTOMERS ======
ipcMain.handle('customers:getAll', () => {
  return getAll('SELECT * FROM customers ORDER BY id DESC');
});

ipcMain.handle('customers:getById', (_, id) => {
  return getOne('SELECT * FROM customers WHERE id = ?', [id]);
});

ipcMain.handle('customers:create', (_, customer) => {
  if (!customer.name) return { success: false, error: 'Customer name is required' };
  return runQuery('INSERT INTO customers (name, phone, email, skin_type, brand_preferences, loyalty_points, birthday) VALUES (?, ?, ?, ?, ?, ?, ?)', [customer.name, customer.phone || '', customer.email || '', customer.skin_type || '', customer.brand_preferences || '', customer.loyalty_points || 0, customer.birthday || '']);
});

ipcMain.handle('customers:update', (_, customer) => {
  return runQuery('UPDATE customers SET name=?, phone=?, email=?, skin_type=?, brand_preferences=?, loyalty_points=?, birthday=? WHERE id=?', [customer.name, customer.phone || '', customer.email || '', customer.skin_type || '', customer.brand_preferences || '', customer.loyalty_points || 0, customer.birthday || '', customer.id]);
});

ipcMain.handle('customers:delete', (_, id) => {
  return runQuery('DELETE FROM customers WHERE id = ?', [id]);
});

ipcMain.handle('customers:addPoints', (_, { id, points }) => {
  return runQuery('UPDATE customers SET loyalty_points = loyalty_points + ? WHERE id = ?', [points, id]);
});

// ====== PROMOS ======
ipcMain.handle('promos:getAll', () => {
  return getAll('SELECT * FROM promos ORDER BY id DESC');
});

ipcMain.handle('promos:getActive', () => {
  const today = getLocalDate();
  return getAll(`SELECT * FROM promos WHERE is_active = 1 AND start_date <= ? AND end_date >= ?`, [today, today]);
});

ipcMain.handle('promos:create', (_, promo) => {
  if (!promo.name) return { success: false, error: 'Promo name is required' };
  return runQuery('INSERT INTO promos (name, type, value, min_purchase, max_discount, start_date, end_date, applicable_to, applicable_ids, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [promo.name, promo.type, promo.value || 0, promo.min_purchase || 0, promo.max_discount || 0, promo.start_date || '', promo.end_date || '', promo.applicable_to || 'all', promo.applicable_ids || '', promo.is_active !== undefined ? promo.is_active : 1]);
});

ipcMain.handle('promos:update', (_, promo) => {
  return runQuery('UPDATE promos SET name=?, type=?, value=?, min_purchase=?, max_discount=?, start_date=?, end_date=?, applicable_to=?, applicable_ids=?, is_active=? WHERE id=?', [promo.name, promo.type, promo.value || 0, promo.min_purchase || 0, promo.max_discount || 0, promo.start_date || '', promo.end_date || '', promo.applicable_to || 'all', promo.applicable_ids || '', promo.is_active !== undefined ? promo.is_active : 1, promo.id]);
});

ipcMain.handle('promos:delete', (_, id) => {
  return runQuery('DELETE FROM promos WHERE id = ?', [id]);
});

ipcMain.handle('promos:toggle', (_, id) => {
  return runQuery('UPDATE promos SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE id = ?', [id]);
});

// ====== COMBOS ======
ipcMain.handle('combos:getAll', () => {
  const combos = getAll('SELECT * FROM combos ORDER BY id DESC');
  if (!combos.success) return combos;
  for (let combo of combos.data) {
    const items = getAll('SELECT ci.*, p.name as product_name, p.sale_price as individual_price FROM combo_items ci JOIN products p ON ci.product_id = p.id WHERE ci.combo_id = ?', [combo.id]);
    combo.items = items.success ? items.data : [];
  }
  return combos;
});

ipcMain.handle('combos:create', (_, combo) => {
  if (!combo.name) return { success: false, error: 'Combo name is required' };
  const queries = [
    { sql: 'INSERT INTO combos (name, combo_price, start_date, end_date, max_per_customer, is_active) VALUES (?, ?, ?, ?, ?, ?)', params: [combo.name, combo.combo_price || 0, combo.start_date || '', combo.end_date || '', combo.max_per_customer || 0, combo.is_active !== undefined ? combo.is_active : 1] }
  ];
  if (combo.items) {
    for (const item of combo.items) {
      queries.push({ sql: 'INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (last_insert_rowid(), ?, ?)', params: [item.product_id, item.quantity || 1] });
    }
  }
  return runBatch(queries);
});

ipcMain.handle('combos:update', (_, combo) => {
  const queries = [
    { sql: 'UPDATE combos SET name=?, combo_price=?, start_date=?, end_date=?, max_per_customer=?, is_active=? WHERE id=?', params: [combo.name, combo.combo_price || 0, combo.start_date || '', combo.end_date || '', combo.max_per_customer || 0, combo.is_active !== undefined ? combo.is_active : 1, combo.id] },
    { sql: 'DELETE FROM combo_items WHERE combo_id = ?', params: [combo.id] }
  ];
  if (combo.items) {
    for (const item of combo.items) {
      queries.push({ sql: 'INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (?, ?, ?)', params: [combo.id, item.product_id, item.quantity || 1] });
    }
  }
  return runBatch(queries);
});

ipcMain.handle('combos:delete', (_, id) => {
  return runBatch([
    { sql: 'DELETE FROM combo_items WHERE combo_id = ?', params: [id] },
    { sql: 'DELETE FROM combos WHERE id = ?', params: [id] }
  ]);
});

// ====== SALES ======
ipcMain.handle('sales:create', (_, sale) => {
  if (!sale.items || sale.items.length === 0) {
    return { success: false, error: 'At least one item is required' };
  }

  // FIX: Validate stock availability before creating sale
  const db = getDb();
  for (const item of sale.items) {
    const stockCheck = getOne('SELECT stock_quantity FROM products WHERE id = ?', [item.product_id]);
    if (!stockCheck.success || !stockCheck.data) {
      return { success: false, error: `Product ID ${item.product_id} not found` };
    }
    if (stockCheck.data.stock_quantity < item.quantity) {
      return { success: false, error: `Insufficient stock for product ID ${item.product_id}. Available: ${stockCheck.data.stock_quantity}` };
    }
  }

  const queries = [
    { sql: 'INSERT INTO sales (customer_id, subtotal, discount, tax, total, payment_method, promo_id, user_role) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', params: [sale.customer_id || null, sale.subtotal || 0, sale.discount || 0, sale.tax || 0, sale.total || 0, sale.payment_method || 'cash', sale.promo_id || null, sale.user_role || 'sales_girl'] }
  ];
  for (const item of sale.items) {
    queries.push({ sql: 'INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, discount, total) VALUES (last_insert_rowid(), ?, ?, ?, ?, ?)', params: [item.product_id, item.quantity, item.unit_price, item.discount || 0, item.total] });
    queries.push({ sql: 'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?', params: [item.quantity, item.product_id] });
  }
  // FIX: Only award loyalty points for actual sales, not returns
  if (sale.customer_id && sale.total && sale.user_role !== 'return') {
    const points = Math.floor(sale.total / 100);
    queries.push({ sql: 'UPDATE customers SET loyalty_points = loyalty_points + ? WHERE id = ?', params: [points, sale.customer_id] });
  }
  const result = runBatch(queries);
  if (result.success) {
    const saleId = getLastInsertId();
    result.data = { id: saleId };
  }
  return result;
});

ipcMain.handle('sales:getAll', (_, filters = {}) => {
  let sql = 'SELECT s.*, c.name as customer_name FROM sales s LEFT JOIN customers c ON s.customer_id = c.id WHERE 1=1';
  const params = [];
  if (filters.from_date) { sql += ' AND date(s.sale_date) >= ?'; params.push(filters.from_date); }
  if (filters.to_date) { sql += ' AND date(s.sale_date) <= ?'; params.push(filters.to_date); }
  sql += ' ORDER BY s.id DESC';
  return getAll(sql, params);
});

ipcMain.handle('sales:getById', (_, id) => {
  const sale = getOne('SELECT s.*, c.name as customer_name FROM sales s LEFT JOIN customers c ON s.customer_id = c.id WHERE s.id = ?', [id]);
  if (sale.success && sale.data) {
    const items = getAll('SELECT si.*, p.name as product_name FROM sale_items si JOIN products p ON si.product_id = p.id WHERE si.sale_id = ?', [id]);
    sale.data.items = items.success ? items.data : [];
  }
  return sale;
});

// FIX: Use local date instead of UTC
ipcMain.handle('sales:getDailySummary', () => {
  const today = getLocalDate();
  return getOne(`SELECT COUNT(*) as total_sales, COALESCE(SUM(total), 0) as total_revenue, COALESCE(SUM(discount), 0) as total_discount FROM sales WHERE date(sale_date) = ? AND user_role != 'return'`, [today]);
});

ipcMain.handle('sales:getMonthlySummary', () => {
  const today = getLocalDate();
  return getAll(`SELECT date(sale_date) as date, COUNT(*) as total_sales, SUM(total) as total_revenue FROM sales WHERE date(sale_date) >= ? AND user_role != 'return' GROUP BY date(sale_date) ORDER BY date ASC`, [today.substring(0, 7) + '-01']);
});

ipcMain.handle('sales:getByBrand', () => {
  return getAll(`SELECT p.brand, SUM(si.total) as total_sales, SUM(si.quantity) as total_qty FROM sale_items si JOIN products p ON si.product_id = p.id JOIN sales s ON si.sale_id = s.id WHERE s.user_role != 'return' GROUP BY p.brand ORDER BY total_sales DESC`);
});

ipcMain.handle('sales:getByCategory', () => {
  return getAll(`SELECT p.category, SUM(si.total) as total_sales, SUM(si.quantity) as total_qty FROM sale_items si JOIN products p ON si.product_id = p.id JOIN sales s ON si.sale_id = s.id WHERE s.user_role != 'return' GROUP BY p.category ORDER BY total_sales DESC`);
});

// ====== RETURNS ======
// FIX: Added null/empty check for items
ipcMain.handle('sales:return', (_, { saleId, items, reason }) => {
  if (!items || items.length === 0) {
    return { success: false, error: 'No items to return' };
  }
  const queries = [];
  for (const item of items) {
    queries.push({ sql: 'UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?', params: [item.quantity, item.product_id] });
  }
  const totalReturn = items.reduce((s, i) => s + (i.total || 0), 0);
  queries.push({ sql: `INSERT INTO sales (subtotal, discount, tax, total, payment_method, user_role) VALUES (?, 0, 0, ?, 'cash', 'return')`, params: [totalReturn, -totalReturn] });
  return runBatch(queries);
});

// ====== DASHBOARD ======
ipcMain.handle('dashboard:getStats', () => {
  const today = getLocalDate();

  const todaySales = getAll(`SELECT COUNT(*) as cnt, COALESCE(SUM(total), 0) as revenue FROM sales WHERE date(sale_date) = ? AND user_role != 'return'`, [today]);
  const totalProducts = getAll('SELECT COUNT(*) as cnt FROM products');
  const lowStock = getAll('SELECT COUNT(*) as cnt FROM products WHERE stock_quantity <= min_stock_level');
  const nearExpiry = getAll(`SELECT COUNT(*) as cnt FROM products WHERE expiry_date != '' AND expiry_date IS NOT NULL AND date(expiry_date) <= date('now', '+30 days') AND date(expiry_date) >= date('now')`);
  const expired = getAll(`SELECT COUNT(*) as cnt FROM products WHERE expiry_date != '' AND expiry_date IS NOT NULL AND date(expiry_date) < date('now')`);
  const totalCustomers = getAll('SELECT COUNT(*) as cnt FROM customers');
  const activePromos = getAll('SELECT COUNT(*) as cnt FROM promos WHERE is_active = 1');

  return {
    success: true,
    data: {
      todaySales: todaySales.data?.[0]?.cnt || 0,
      todayRevenue: todaySales.data?.[0]?.revenue || 0,
      totalProducts: totalProducts.data?.[0]?.cnt || 0,
      lowStock: lowStock.data?.[0]?.cnt || 0,
      nearExpiry: nearExpiry.data?.[0]?.cnt || 0,
      expired: expired.data?.[0]?.cnt || 0,
      totalCustomers: totalCustomers.data?.[0]?.cnt || 0,
      activePromos: activePromos.data?.[0]?.cnt || 0,
    }
  };
});

// ====== AUTH ======
ipcMain.handle('auth:login', (_, { username, password }) => {
  return getOne('SELECT id, username, role FROM users WHERE username = ? AND password = ?', [username, password]);
});

// ====== EXPORTS ======
ipcMain.handle('export:products', () => {
  return getAll('SELECT * FROM products');
});

ipcMain.handle('export:sales', (_, filters = {}) => {
  let sql = 'SELECT s.*, c.name as customer_name FROM sales s LEFT JOIN customers c ON s.customer_id = c.id WHERE 1=1';
  const params = [];
  if (filters.from_date) { sql += ' AND date(s.sale_date) >= ?'; params.push(filters.from_date); }
  if (filters.to_date) { sql += ' AND date(sale_date) <= ?'; params.push(filters.to_date); }
  return getAll(sql, params);
});
