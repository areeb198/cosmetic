import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiUsers, FiSearch, FiGift } from 'react-icons/fi';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    name: '', phone: '', email: '', skin_type: '', brand_preferences: '', loyalty_points: '', birthday: ''
  });

  useEffect(() => { loadCustomers(); }, []);

  const loadCustomers = async () => {
    const result = await window.api.customers.getAll();
    if (result.success) setCustomers(result.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = { ...form, loyalty_points: parseInt(form.loyalty_points) || 0 };
    if (editing) {
      data.id = editing.id;
      await window.api.customers.update(data);
    } else {
      await window.api.customers.create(data);
    }
    setShowModal(false);
    setEditing(null);
    loadCustomers();
  };

  const handleEdit = (customer) => {
    setEditing(customer);
    setForm({
      name: customer.name || '', phone: customer.phone || '', email: customer.email || '',
      skin_type: customer.skin_type || '', brand_preferences: customer.brand_preferences || '',
      loyalty_points: customer.loyalty_points?.toString() || '0', birthday: customer.birthday || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this customer?')) {
      await window.api.customers.delete(id);
      loadCustomers();
    }
  };

  const filtered = customers.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  return (
    <>
      <div className="topbar">
        <h1><FiUsers style={{verticalAlign:'middle',marginRight:8}}/> Customers</h1>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => { setEditing(null); setForm({ name: '', phone: '', email: '', skin_type: '', brand_preferences: '', loyalty_points: '', birthday: '' }); setShowModal(true); }}>
            <FiPlus /> Add Customer
          </button>
        </div>
      </div>
      <div className="page-content">
        <div className="filter-bar">
          <div className="search-box">
            <FiSearch />
            <input placeholder="Search customers..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Skin Type</th>
                  <th>Brand Preferences</th>
                  <th>Loyalty Points</th>
                  <th>Birthday</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.phone}</td>
                    <td>{c.email}</td>
                    <td>{c.skin_type}</td>
                    <td>{c.brand_preferences}</td>
                    <td>
                      <span className="badge badge-primary">
                        <FiGift style={{ verticalAlign: 'middle', marginRight: 4 }} /> {c.loyalty_points}
                      </span>
                    </td>
                    <td>{c.birthday}</td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-sm btn-outline" onClick={() => handleEdit(c)}><FiEdit2 /></button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.id)}><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan="8" style={{textAlign:'center',padding:30}}>No customers found</td></tr>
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
              <h3>{editing ? 'Edit Customer' : 'Add New Customer'}</h3>
              <button className="btn btn-sm btn-outline" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Customer Name *</label>
                    <input className="form-control" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input className="form-control" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Email</label>
                    <input className="form-control" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Birthday</label>
                    <input className="form-control" type="date" value={form.birthday} onChange={e => setForm({...form, birthday: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Skin Type</label>
                  <select className="form-control" value={form.skin_type} onChange={e => setForm({...form, skin_type: e.target.value})}>
                    <option value="">Select</option>
                    <option value="Oily">Oily</option>
                    <option value="Dry">Dry</option>
                    <option value="Combination">Combination</option>
                    <option value="Sensitive">Sensitive</option>
                    <option value="Normal">Normal</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Brand Preferences</label>
                  <input className="form-control" value={form.brand_preferences} onChange={e => setForm({...form, brand_preferences: e.target.value})} placeholder="e.g., L'Oreal, MAC, local brands" />
                </div>
                <div className="form-group">
                  <label>Loyalty Points</label>
                  <input className="form-control" type="number" value={form.loyalty_points} onChange={e => setForm({...form, loyalty_points: e.target.value})} />
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Add'} Customer</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
