const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // Products
  products: {
    getAll: (filters) => ipcRenderer.invoke('products:getAll', filters),
    getById: (id) => ipcRenderer.invoke('products:getById', id),
    create: (product) => ipcRenderer.invoke('products:create', product),
    update: (product) => ipcRenderer.invoke('products:update', product),
    delete: (id) => ipcRenderer.invoke('products:delete', id),
    getLowStock: () => ipcRenderer.invoke('products:getLowStock'),
    getNearExpiry: () => ipcRenderer.invoke('products:getNearExpiry'),
    getExpired: () => ipcRenderer.invoke('products:getExpired'),
  },
  // Suppliers
  suppliers: {
    getAll: () => ipcRenderer.invoke('suppliers:getAll'),
    create: (supplier) => ipcRenderer.invoke('suppliers:create', supplier),
    update: (supplier) => ipcRenderer.invoke('suppliers:update', supplier),
    delete: (id) => ipcRenderer.invoke('suppliers:delete', id),
  },
  // Purchases
  purchases: {
    getAll: () => ipcRenderer.invoke('purchases:getAll'),
    create: (purchase) => ipcRenderer.invoke('purchases:create', purchase),
  },
  // Customers
  customers: {
    getAll: () => ipcRenderer.invoke('customers:getAll'),
    getById: (id) => ipcRenderer.invoke('customers:getById', id),
    create: (customer) => ipcRenderer.invoke('customers:create', customer),
    update: (customer) => ipcRenderer.invoke('customers:update', customer),
    delete: (id) => ipcRenderer.invoke('customers:delete', id),
    addPoints: (data) => ipcRenderer.invoke('customers:addPoints', data),
  },
  // Promos
  promos: {
    getAll: () => ipcRenderer.invoke('promos:getAll'),
    getActive: () => ipcRenderer.invoke('promos:getActive'),
    create: (promo) => ipcRenderer.invoke('promos:create', promo),
    update: (promo) => ipcRenderer.invoke('promos:update', promo),
    delete: (id) => ipcRenderer.invoke('promos:delete', id),
    toggle: (id) => ipcRenderer.invoke('promos:toggle', id),
  },
  // Combos
  combos: {
    getAll: () => ipcRenderer.invoke('combos:getAll'),
    create: (combo) => ipcRenderer.invoke('combos:create', combo),
    update: (combo) => ipcRenderer.invoke('combos:update', combo),
    delete: (id) => ipcRenderer.invoke('combos:delete', id),
  },
  // Sales
  sales: {
    create: (sale) => ipcRenderer.invoke('sales:create', sale),
    getAll: (filters) => ipcRenderer.invoke('sales:getAll', filters),
    getById: (id) => ipcRenderer.invoke('sales:getById', id),
    getDailySummary: () => ipcRenderer.invoke('sales:getDailySummary'),
    getMonthlySummary: () => ipcRenderer.invoke('sales:getMonthlySummary'),
    getByBrand: () => ipcRenderer.invoke('sales:getByBrand'),
    getByCategory: () => ipcRenderer.invoke('sales:getByCategory'),
    return: (data) => ipcRenderer.invoke('sales:return', data),
  },
  // Dashboard
  dashboard: {
    getStats: () => ipcRenderer.invoke('dashboard:getStats'),
  },
  // Auth
  auth: {
    login: (data) => ipcRenderer.invoke('auth:login', data),
  },
  // Export
  export: {
    products: () => ipcRenderer.invoke('export:products'),
    sales: (filters) => ipcRenderer.invoke('export:sales', filters),
  },
});
