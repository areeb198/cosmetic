import React, { useState, useEffect } from 'react';
import { FiPlus, FiArchive, FiSearch } from 'react-icons/fi';

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [supplierForm, setSupplierForm] = useState({ name: '', phone: '', email: '', address: '' });
  const [form, setForm] = useState({ supplier_id: '', notes: '', items: [{ product_id: '', quantity: '', batch_number: '', purchase_price: '', expiry_date: '' }] });

  useEffect(() => { loadPurchases(); loadSuppliers(); loadProducts(); }, []);

  const loadPurchases = async () => {
    const result = await window.api.purchases.getAll();
    if (result.success) setPurchases(result.data);
  };

  const loadSuppliers = async () => {
    const result = await window.api.suppliers.getAll();
    if (result.success) setSuppliers(result.data);
  };

  const loadProducts = async () => {
    const result = await window.api.products.getAll({});
    if (result.success) setProducts(result.data);
  };

  const handleSupplierSubmit = async (e) => {
    e.preventDefault();
    await window.api.suppliers.create(supplierForm);
    setShowSupplierModal(false);
    setSupplierForm({ name: '', phone: '', email: '', address: '' });
    loadSuppliers();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const items = form.items.filter(i => i.product_id).map(i => ({
      product_id: parseInt(i.product_id),
      quantity: parseInt(i.quantity) || 0,
      batch_number: i.batch_number,
      purchase_price: parseFloat(i.purchase_price) || 0,
      expiry_date: i.expiry_date,
    }));
    const total = items.reduce((sum, i) => sum + i.quantity * i.purchase_price, 0);
    const data = {
      supplier_id: form.supplier_id ? parseInt(form.supplier_id) : null,
      total_amount: total,
      paid_amount: total,
      notes: form.notes,
      items,
    };
    await window.api.purchases.create(data);
    setShowModal(false);
    setForm({ supplier_id: '', notes: '', items: [{ product_id: '', quantity: '', batch_number: '', purchase_price: '', expiry_date: '' }] });
    loadPurchases();
    loadProducts();
  };

  const addItem = () => {
    setForm({
      ...form,
      items: [...form.items, { product_id: '', quantity: '', batch_number: '', purchase_price: '', expiry_date: '' }]
    });
  };

  const updateItem = (idx, field, value) => {
    const items = [...form.items];
    items[idx][field] = value;
    setForm({ ...form, items });
  };

  const removeItem = (idx) => {
    setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });
  };

  return (
    <>
      <div className="topbar">
        <h1><FiArchive style={{verticalAlign:'middle',marginRight:8}}/> Purchases</h1>
        <div className="topbar-actions">
          <button className="btn btn-outline" onClick={() => setShowSupplierModal(true)}>Add Supplier</button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><FiPlus /> New Purchase</button>
        </div>
      </div>
      <div className="page-content">
        <div className="card">
          <div className="card-header">
            <h3>Purchase History</h3>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Purchase #</th>
                  <th>Date</th>
                  <th>Supplier</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map(p => (
                  <tr key={p.id}>
                    <td><strong>#{p.id}</strong></td>
                    <td>{p.purchase_date}</td>
                    <td>{p.supplier_name || 'N/A'}</td>
                    <td>PKR {p.total_amount?.toLocaleString()}</td>
                    <td>PKR {p.paid_amount?.toLocaleString()}</td>
                    <td>{p.notes}</td>
                  </tr>
                ))}
                {purchases.length === 0 && (
                  <tr><td colSpan="6" style={{textAlign:'center',padding:30}}>No purchases yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 800 }}>
            <div className="modal-header">
              <h3>New Purchase</h3>
              <button className="btn btn-sm btn-outline" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Supplier</label>
                    <select className="form-control" value={form.supplier_id} onChange={e => setForm({...form, supplier_id: e.target.value})}>
                      <option value="">Select Supplier</option>
                      {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Notes</label>
                    <input className="form-control" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
                  </div>
                </div>

                <h4 style={{ margin: '16px 0 8px' }}>Items</h4>
                {form.items.map((item, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr auto', gap: 6, marginBottom: 8, alignItems: 'end' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <select className="form-control" value={item.product_id} onChange={e => updateItem(idx, 'product_id', e.target.value)}>
                        <option value="">Select Product</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <input className="form-control" type="number" placeholder="Qty" value={item.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <input className="form-control" placeholder="Batch#" value={item.batch_number} onChange={e => updateItem(idx, 'batch_number', e.target.value)} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <input className="form-control" type="number" step="0.01" placeholder="Price" value={item.purchase_price} onChange={e => updateItem(idx, 'purchase_price', e.target.value)} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <input className="form-control" type="date" value={item.expiry_date} onChange={e => updateItem(idx, 'expiry_date', e.target.value)} />
                    </div>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => removeItem(idx)}>&times;</button>
                  </div>
                ))}
                <button type="button" className="btn btn-sm btn-outline" onClick={addItem}>+ Add Item</button>

                <div className="modal-footer" style={{ marginTop: 16 }}>
                  <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Purchase</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showSupplierModal && (
        <div className="modal-overlay" onClick={() => setShowSupplierModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Supplier</h3>
              <button className="btn btn-sm btn-outline" onClick={() => setShowSupplierModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSupplierSubmit}>
                <div className="form-group">
                  <label>Supplier Name *</label>
                  <input className="form-control" required value={supplierForm.name} onChange={e => setSupplierForm({...supplierForm, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input className="form-control" value={supplierForm.phone} onChange={e => setSupplierForm({...supplierForm, phone: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input className="form-control" value={supplierForm.email} onChange={e => setSupplierForm({...supplierForm, email: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <textarea className="form-control" value={supplierForm.address} onChange={e => setSupplierForm({...supplierForm, address: e.target.value})} />
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline" onClick={() => setShowSupplierModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Add Supplier</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
