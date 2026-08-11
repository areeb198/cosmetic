import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';

const cosmeticCategories = ['Skin Care', 'Makeup', 'Hair Care', 'Body Care', 'Fragrances', 'Nail Products', 'Tools'];
const jewelryCategories = ['Necklaces', 'Earrings', 'Rings', 'Bracelets', 'Bangles', 'Anklets', 'Hair Accessories', 'Sets'];
const allCategories = [...cosmeticCategories, ...jewelryCategories];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [form, setForm] = useState({
    name: '', category: '', subcategory: '', brand: '', batch_number: '', sku: '',
    manufacturing_date: '', expiry_date: '', purchase_price: '', sale_price: '',
    stock_quantity: '', min_stock_level: '5', type: 'cosmetic', image: ''
  });

  useEffect(() => { loadProducts(); }, [search, filterType, filterCategory]);

  const loadProducts = async () => {
    const result = await window.api.products.getAll({ search, type: filterType, category: filterCategory });
    if (result.success) setProducts(result.data);
  };

  const categories = form.type === 'jewelry' ? jewelryCategories : cosmeticCategories;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = {
      ...form,
      purchase_price: parseFloat(form.purchase_price) || 0,
      sale_price: parseFloat(form.sale_price) || 0,
      stock_quantity: parseInt(form.stock_quantity) || 0,
      min_stock_level: parseInt(form.min_stock_level) || 5,
    };
    if (editing) {
      data.id = editing.id;
      await window.api.products.update(data);
    } else {
      await window.api.products.create(data);
    }
    setShowModal(false);
    setEditing(null);
    resetForm();
    loadProducts();
  };

  const resetForm = () => {
    setForm({
      name: '', category: '', subcategory: '', brand: '', batch_number: '', sku: '',
      manufacturing_date: '', expiry_date: '', purchase_price: '', sale_price: '',
      stock_quantity: '', min_stock_level: '5', type: 'cosmetic', image: ''
    });
  };

  const handleEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name || '', category: product.category || '', subcategory: product.subcategory || '',
      brand: product.brand || '', batch_number: product.batch_number || '', sku: product.sku || '',
      manufacturing_date: product.manufacturing_date || '', expiry_date: product.expiry_date || '',
      purchase_price: product.purchase_price?.toString() || '', sale_price: product.sale_price?.toString() || '',
      stock_quantity: product.stock_quantity?.toString() || '', min_stock_level: product.min_stock_level?.toString() || '5',
      type: product.type || 'cosmetic', image: product.image || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this product?')) {
      await window.api.products.delete(id);
      loadProducts();
    }
  };

  const getExpiryStatus = (date) => {
    if (!date) return null;
    const d = new Date(date);
    const now = new Date();
    const diff = (d - now) / (1000 * 60 * 60 * 24);
    if (diff < 0) return <span className="badge badge-danger">Expired</span>;
    if (diff <= 30) return <span className="badge badge-warning">Near Expiry</span>;
    return <span className="badge badge-success">Active</span>;
  };

  return (
    <>
      <div className="topbar">
        <h1>Products</h1>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => { resetForm(); setEditing(null); setShowModal(true); }}>
            <FiPlus /> Add Product
          </button>
        </div>
      </div>
      <div className="page-content">
        <div className="filter-bar">
          <div className="search-box">
            <FiSearch />
            <input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-control" style={{ width: 150 }} value={filterType} onChange={e => setFilterType(e.target.value)}>
            <option value="">All Types</option>
            <option value="cosmetic">Cosmetics</option>
            <option value="jewelry">Jewelry</option>
          </select>
          <select className="form-control" style={{ width: 160 }} value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
            <option value="">All Categories</option>
            {allCategories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Brand</th>
                  <th>Batch</th>
                  <th>Purchase Price</th>
                  <th>Sale Price</th>
                  <th>Stock</th>
                  <th>Expiry</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong><br/><span style={{fontSize:11,color:'#999'}}>{p.type === 'cosmetic' ? 'Cosmetic' : 'Jewelry'}</span></td>
                    <td>{p.category}</td>
                    <td>{p.brand}</td>
                    <td>{p.batch_number}</td>
                    <td>PKR {p.purchase_price?.toLocaleString()}</td>
                    <td>PKR {p.sale_price?.toLocaleString()}</td>
                    <td>
                      <span className={p.stock_quantity <= p.min_stock_level ? 'badge badge-warning' : ''}>
                        {p.stock_quantity}
                      </span>
                    </td>
                    <td>{getExpiryStatus(p.expiry_date)}</td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-sm btn-outline" onClick={() => handleEdit(p)}><FiEdit2 /></button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr><td colSpan="9" style={{textAlign:'center',padding:30}}>No products found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? 'Edit Product' : 'Add New Product'}</h3>
              <button className="btn btn-sm btn-outline" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Product Name *</label>
                    <input className="form-control" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Type *</label>
                    <select className="form-control" value={form.type} onChange={e => setForm({...form, type: e.target.value, category: ''})}>
                      <option value="cosmetic">Cosmetic</option>
                      <option value="jewelry">Jewelry</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Category *</label>
                    <select className="form-control" required value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Brand</label>
                    <input className="form-control" value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} />
                  </div>
                </div>
                <div className="form-row-3">
                  <div className="form-group">
                    <label>Batch/Lot Number</label>
                    <input className="form-control" value={form.batch_number} onChange={e => setForm({...form, batch_number: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>SKU</label>
                    <input className="form-control" value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Subcategory</label>
                    <input className="form-control" value={form.subcategory} onChange={e => setForm({...form, subcategory: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Manufacturing Date</label>
                    <input className="form-control" type="date" value={form.manufacturing_date} onChange={e => setForm({...form, manufacturing_date: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Expiry Date</label>
                    <input className="form-control" type="date" value={form.expiry_date} onChange={e => setForm({...form, expiry_date: e.target.value})} />
                  </div>
                </div>
                <div className="form-row-3">
                  <div className="form-group">
                    <label>Purchase Price (PKR)</label>
                    <input className="form-control" type="number" step="0.01" value={form.purchase_price} onChange={e => setForm({...form, purchase_price: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Sale Price (PKR)</label>
                    <input className="form-control" type="number" step="0.01" value={form.sale_price} onChange={e => setForm({...form, sale_price: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Stock Quantity</label>
                    <input className="form-control" type="number" value={form.stock_quantity} onChange={e => setForm({...form, stock_quantity: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Minimum Stock Level</label>
                  <input className="form-control" type="number" value={form.min_stock_level} onChange={e => setForm({...form, min_stock_level: e.target.value})} />
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Add'} Product</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
