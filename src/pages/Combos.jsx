import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiLayers } from 'react-icons/fi';

export default function Combos() {
  const [combos, setCombos] = useState([]);
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '', combo_price: '', start_date: '', end_date: '', max_per_customer: '', is_active: 1
  });
  const [comboItems, setComboItems] = useState([{ product_id: '', quantity: 1 }]);

  useEffect(() => { loadCombos(); loadProducts(); }, []);

  const loadCombos = async () => {
    const result = await window.api.combos.getAll();
    if (result.success) setCombos(result.data);
  };

  const loadProducts = async () => {
    const result = await window.api.products.getAll({});
    if (result.success) setProducts(result.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = {
      ...form,
      combo_price: parseFloat(form.combo_price) || 0,
      max_per_customer: parseInt(form.max_per_customer) || 0,
      items: comboItems.filter(i => i.product_id).map(i => ({
        product_id: parseInt(i.product_id),
        quantity: parseInt(i.quantity) || 1,
      })),
    };
    if (editing) {
      data.id = editing.id;
      await window.api.combos.update(data);
    } else {
      await window.api.combos.create(data);
    }
    setShowModal(false);
    setEditing(null);
    loadCombos();
  };

  const handleEdit = (combo) => {
    setEditing(combo);
    setForm({
      name: combo.name || '', combo_price: combo.combo_price?.toString() || '',
      start_date: combo.start_date || '', end_date: combo.end_date || '',
      max_per_customer: combo.max_per_customer?.toString() || '', is_active: combo.is_active
    });
    setComboItems(combo.items?.length > 0 ? combo.items.map(i => ({ product_id: i.product_id?.toString() || '', quantity: i.quantity || 1 })) : [{ product_id: '', quantity: 1 }]);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this combo?')) {
      await window.api.combos.delete(id);
      loadCombos();
    }
  };

  const getIndividualTotal = (items) => {
    return items.reduce((sum, item) => {
      const product = products.find(p => p.id === item.product_id);
      return sum + (product ? product.sale_price * (item.quantity || 1) : 0);
    }, 0);
  };

  return (
    <>
      <div className="topbar">
        <h1><FiLayers style={{verticalAlign:'middle',marginRight:8}}/> Combo Deals</h1>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => {
            setEditing(null);
            setForm({ name: '', combo_price: '', start_date: '', end_date: '', max_per_customer: '', is_active: 1 });
            setComboItems([{ product_id: '', quantity: 1 }]);
            setShowModal(true);
          }}>
            <FiPlus /> Create Combo
          </button>
        </div>
      </div>
      <div className="page-content">
        <div className="stats-grid">
          {combos.map(combo => {
            const individual = getIndividualTotal(combo.items || []);
            const savings = individual - combo.combo_price;
            return (
              <div key={combo.id} className="card" style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 6 }}>
                  <button className="btn btn-sm btn-outline" onClick={() => handleEdit(combo)}><FiEdit2 /></button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(combo.id)}><FiTrash2 /></button>
                </div>
                <h3 style={{ fontSize: 16, marginBottom: 8 }}>{combo.name}</h3>
                <div style={{ fontSize: 13, color: '#666', marginBottom: 12 }}>
                  <p>Items: {combo.items?.length || 0}</p>
                  <p>Individual Total: <s>PKR {individual.toLocaleString()}</s></p>
                  <p style={{ color: '#4caf50', fontWeight: 700, fontSize: 18 }}>Combo: PKR {combo.combo_price?.toLocaleString()}</p>
                  {savings > 0 && <p style={{ color: '#e91e63', fontWeight: 600 }}>Save PKR {savings.toLocaleString()}</p>}
                </div>
                <div style={{ fontSize: 12, color: '#999' }}>
                  {combo.start_date && <p>Valid: {combo.start_date} to {combo.end_date}</p>}
                  {combo.max_per_customer > 0 && <p>Max per customer: {combo.max_per_customer}</p>}
                  <span className={combo.is_active ? 'badge badge-success' : 'badge badge-danger'}>
                    {combo.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            );
          })}
          {combos.length === 0 && (
            <div className="empty-state" style={{ gridColumn: '1/-1' }}>
              <FiLayers />
              <p>No combos created yet. Create your first combo deal!</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 700 }}>
            <div className="modal-header">
              <h3>{editing ? 'Edit Combo' : 'Create New Combo'}</h3>
              <button className="btn btn-sm btn-outline" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Combo Name *</label>
                  <input className="form-control" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g., Bridal Set Special" />
                </div>
                <div className="form-row-3">
                  <div className="form-group">
                    <label>Combo Price (PKR) *</label>
                    <input className="form-control" type="number" step="0.01" required value={form.combo_price} onChange={e => setForm({...form, combo_price: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Start Date</label>
                    <input className="form-control" type="date" value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>End Date</label>
                    <input className="form-control" type="date" value={form.end_date} onChange={e => setForm({...form, end_date: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Max Quantity Per Customer</label>
                  <input className="form-control" type="number" value={form.max_per_customer} onChange={e => setForm({...form, max_per_customer: e.target.value})} />
                </div>

                <h4 style={{ marginBottom: 12 }}>Combo Items</h4>
                {comboItems.map((item, idx) => (
                  <div key={idx} className="form-row" style={{ marginBottom: 8, alignItems: 'end' }}>
                    <div className="form-group">
                      <label>Product</label>
                      <select className="form-control" value={item.product_id} onChange={e => {
                        const newItems = [...comboItems];
                        newItems[idx].product_id = e.target.value;
                        setComboItems(newItems);
                      }}>
                        <option value="">Select Product</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name} (PKR {p.sale_price})</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Qty</label>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input className="form-control" type="number" min="1" value={item.quantity} onChange={e => {
                          const newItems = [...comboItems];
                          newItems[idx].quantity = parseInt(e.target.value) || 1;
                          setComboItems(newItems);
                        }} />
                        {comboItems.length > 1 && (
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => {
                            setComboItems(comboItems.filter((_, i) => i !== idx));
                          }}>&times;</button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="btn btn-sm btn-outline" onClick={() => setComboItems([...comboItems, { product_id: '', quantity: 1 }])}>
                  + Add Item
                </button>

                <div className="modal-footer" style={{ marginTop: 20 }}>
                  <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Create'} Combo</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
