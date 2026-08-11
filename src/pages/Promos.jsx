import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiToggleLeft, FiToggleRight } from 'react-icons/fi';

const promoTypes = [
  { value: 'percentage', label: 'Percentage Discount' },
  { value: 'flat', label: 'Flat Amount Discount' },
  { value: 'bogo', label: 'Buy One Get One (BOGO)' },
  { value: 'buy_x_get_y', label: 'Buy X Get Y Free' },
  { value: 'seasonal', label: 'Seasonal Sale' },
  { value: 'clearance', label: 'Clearance Sale' },
];

export default function Promos() {
  const [promos, setPromos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '', type: 'percentage', value: '', min_purchase: '', max_discount: '',
    start_date: '', end_date: '', applicable_to: 'all', applicable_ids: '', is_active: 1
  });

  useEffect(() => { loadPromos(); }, []);

  const loadPromos = async () => {
    const result = await window.api.promos.getAll();
    if (result.success) setPromos(result.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = {
      ...form,
      value: parseFloat(form.value) || 0,
      min_purchase: parseFloat(form.min_purchase) || 0,
      max_discount: parseFloat(form.max_discount) || 0,
    };
    if (editing) {
      data.id = editing.id;
      await window.api.promos.update(data);
    } else {
      await window.api.promos.create(data);
    }
    setShowModal(false);
    setEditing(null);
    loadPromos();
  };

  const handleEdit = (promo) => {
    setEditing(promo);
    setForm({
      name: promo.name || '', type: promo.type || 'percentage', value: promo.value?.toString() || '',
      min_purchase: promo.min_purchase?.toString() || '', max_discount: promo.max_discount?.toString() || '',
      start_date: promo.start_date || '', end_date: promo.end_date || '',
      applicable_to: promo.applicable_to || 'all', applicable_ids: promo.applicable_ids || '',
      is_active: promo.is_active
    });
    setShowModal(true);
  };

  const handleToggle = async (id) => {
    await window.api.promos.toggle(id);
    loadPromos();
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this promo?')) {
      await window.api.promos.delete(id);
      loadPromos();
    }
  };

  const formatType = (type) => {
    return promoTypes.find(t => t.value === type)?.label || type;
  };

  return (
    <>
      <div className="topbar">
        <h1>Promos</h1>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => { setEditing(null); setForm({ name: '', type: 'percentage', value: '', min_purchase: '', max_discount: '', start_date: '', end_date: '', applicable_to: 'all', applicable_ids: '', is_active: 1 }); setShowModal(true); }}>
            <FiPlus /> Create Promo
          </button>
        </div>
      </div>
      <div className="page-content">
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Value</th>
                  <th>Min Purchase</th>
                  <th>Max Discount</th>
                  <th>Validity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {promos.map(p => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td>{formatType(p.type)}</td>
                    <td>
                      {p.type === 'percentage' ? `${p.value}%` : `PKR ${p.value}`}
                    </td>
                    <td>PKR {p.min_purchase}</td>
                    <td>{p.max_discount > 0 ? `PKR ${p.max_discount}` : 'Unlimited'}</td>
                    <td>{p.start_date || 'N/A'} to {p.end_date || 'N/A'}</td>
                    <td>
                      <button onClick={() => handleToggle(p.id)} style={{border:'none',background:'none',cursor:'pointer'}}>
                        {p.is_active ? <FiToggleRight size={22} color="#4caf50" /> : <FiToggleLeft size={22} color="#ccc" />}
                      </button>
                    </td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-sm btn-outline" onClick={() => handleEdit(p)}><FiEdit2 /></button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {promos.length === 0 && (
                  <tr><td colSpan="8" style={{textAlign:'center',padding:30}}>No promos created yet</td></tr>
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
              <h3>{editing ? 'Edit Promo' : 'Create New Promo'}</h3>
              <button className="btn btn-sm btn-outline" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Promo Name *</label>
                  <input className="form-control" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g., Summer Sale 2026" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Promo Type *</label>
                    <select className="form-control" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                      {promoTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Value *</label>
                    <input className="form-control" type="number" step="0.01" value={form.value} onChange={e => setForm({...form, value: e.target.value})} placeholder={form.type === 'percentage' ? '% discount' : 'Amount in PKR'} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Minimum Purchase (PKR)</label>
                    <input className="form-control" type="number" step="0.01" value={form.min_purchase} onChange={e => setForm({...form, min_purchase: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Maximum Discount (PKR)</label>
                    <input className="form-control" type="number" step="0.01" value={form.max_discount} onChange={e => setForm({...form, max_discount: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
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
                  <label>Applicable To</label>
                  <select className="form-control" value={form.applicable_to} onChange={e => setForm({...form, applicable_to: e.target.value})}>
                    <option value="all">All Products</option>
                    <option value="category">Specific Category</option>
                    <option value="brand">Specific Brand</option>
                  </select>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Create'} Promo</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
