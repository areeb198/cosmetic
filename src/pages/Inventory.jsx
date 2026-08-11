import React, { useState, useEffect } from 'react';
import { FiPackage, FiAlertTriangle, FiSearch, FiEdit2 } from 'react-icons/fi';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('all');
  const [editingStock, setEditingStock] = useState(null);
  const [newQty, setNewQty] = useState('');

  useEffect(() => { loadProducts(); }, [search]);

  const loadProducts = async () => {
    const result = await window.api.products.getAll({ search });
    if (result.success) setProducts(result.data);
    const low = await window.api.products.getLowStock();
    if (low.success) setLowStock(low.data);
  };

  const handleUpdateStock = async (product) => {
    const qty = parseInt(newQty);
    if (isNaN(qty) || qty < 0) return;
    await window.api.products.update({ ...product, stock_quantity: qty });
    setEditingStock(null);
    setNewQty('');
    loadProducts();
  };

  const filteredProducts = tab === 'low' ? lowStock : products;

  const getStockStatus = (p) => {
    if (p.stock_quantity === 0) return <span className="badge badge-danger">Out of Stock</span>;
    if (p.stock_quantity <= p.min_stock_level) return <span className="badge badge-warning">Low Stock</span>;
    return <span className="badge badge-success">In Stock</span>;
  };

  const getTotalValue = () => {
    return products.reduce((sum, p) => sum + (p.purchase_price || 0) * (p.stock_quantity || 0), 0);
  };

  return (
    <>
      <div className="topbar">
        <h1><FiPackage style={{verticalAlign:'middle',marginRight:8}}/> Stock Management</h1>
        <div className="topbar-actions">
          <span style={{ fontSize: 13 }}>Total Stock Value: <strong>PKR {getTotalValue().toLocaleString()}</strong></span>
        </div>
      </div>
      <div className="page-content">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue"><FiPackage /></div>
            <div className="stat-info">
              <h4>{products.length}</h4>
              <p>Total Products</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange"><FiAlertTriangle /></div>
            <div className="stat-info">
              <h4>{lowStock.length}</h4>
              <p>Low Stock Items</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon red"><FiPackage /></div>
            <div className="stat-info">
              <h4>{products.filter(p => p.stock_quantity === 0).length}</h4>
              <p>Out of Stock</p>
            </div>
          </div>
        </div>

        <div className="tabs">
          <button className={`tab ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>
            All Stock ({products.length})
          </button>
          <button className={`tab ${tab === 'low' ? 'active' : ''}`} onClick={() => setTab('low')}>
            Low Stock ({lowStock.length})
          </button>
        </div>

        <div className="filter-bar">
          <div className="search-box">
            <FiSearch />
            <input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Brand</th>
                  <th>Batch</th>
                  <th>Current Stock</th>
                  <th>Min Level</th>
                  <th>Status</th>
                  <th>Value</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map(p => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.category}</td>
                    <td>{p.brand}</td>
                    <td>{p.batch_number}</td>
                    <td>
                      {editingStock === p.id ? (
                        <div style={{ display: 'flex', gap: 4 }}>
                          <input className="form-control" style={{ width: 80 }} type="number" value={newQty} onChange={e => setNewQty(e.target.value)} />
                          <button className="btn btn-sm btn-success" onClick={() => handleUpdateStock(p)}><FiEdit2 /></button>
                          <button className="btn btn-sm btn-outline" onClick={() => { setEditingStock(null); setNewQty(''); }}>X</button>
                        </div>
                      ) : (
                        <strong style={{ color: p.stock_quantity === 0 ? 'red' : 'inherit' }}>{p.stock_quantity}</strong>
                      )}
                    </td>
                    <td>{p.min_stock_level}</td>
                    <td>{getStockStatus(p)}</td>
                    <td>PKR {((p.purchase_price || 0) * (p.stock_quantity || 0)).toLocaleString()}</td>
                    <td>
                      <button className="btn btn-sm btn-outline" onClick={() => { setEditingStock(p.id); setNewQty(p.stock_quantity?.toString() || '0'); }}>
                        <FiEdit2 /> Update
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr><td colSpan="9" style={{textAlign:'center',padding:30}}>No products found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
