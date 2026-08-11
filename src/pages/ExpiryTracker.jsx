import React, { useState, useEffect } from 'react';
import { FiClock, FiAlertTriangle, FiXOctagon, FiCheck } from 'react-icons/fi';

export default function ExpiryTracker() {
  const [nearExpiry, setNearExpiry] = useState([]);
  const [expired, setExpired] = useState([]);
  const [tab, setTab] = useState('near');

  useEffect(() => { loadExpiry(); }, []);

  const loadExpiry = async () => {
    const near = await window.api.products.getNearExpiry();
    const exp = await window.api.products.getExpired();
    if (near.success) setNearExpiry(near.data);
    if (exp.success) setExpired(exp.data);
  };

  const getDaysLeft = (date) => {
    const d = new Date(date);
    const now = new Date();
    return Math.ceil((d - now) / (1000 * 60 * 60 * 24));
  };

  const items = tab === 'near' ? nearExpiry : expired;

  return (
    <>
      <div className="topbar">
        <h1><FiClock style={{verticalAlign:'middle',marginRight:8}}/> Expiry Tracker</h1>
        <div className="topbar-actions">
          <span className="badge badge-warning" style={{fontSize:13,padding:'6px 12px'}}>
            <FiAlertTriangle /> {nearExpiry.length} Near Expiry
          </span>
          <span className="badge badge-danger" style={{fontSize:13,padding:'6px 12px'}}>
            <FiXOctagon /> {expired.length} Expired
          </span>
        </div>
      </div>
      <div className="page-content">
        <div className="tabs">
          <button className={`tab ${tab === 'near' ? 'active' : ''}`} onClick={() => setTab('near')}>
            Near Expiry (30 days) ({nearExpiry.length})
          </button>
          <button className={`tab ${tab === 'expired' ? 'active' : ''}`} onClick={() => setTab('expired')}>
            Expired ({expired.length})
          </button>
        </div>

        <div className="card">
          {items.length === 0 ? (
            <div className="empty-state">
              <FiCheck />
              <p>{tab === 'near' ? 'No products near expiry. All good!' : 'No expired products found.'}</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Brand</th>
                    <th>Batch</th>
                    <th>Stock</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(p => {
                    const days = getDaysLeft(p.expiry_date);
                    return (
                      <tr key={p.id}>
                        <td><strong>{p.name}</strong></td>
                        <td>{p.brand}</td>
                        <td>{p.batch_number}</td>
                        <td>{p.stock_quantity}</td>
                        <td>{p.expiry_date}</td>
                        <td>
                          {days < 0 ? (
                            <span className="badge badge-danger">Expired {Math.abs(days)} days ago</span>
                          ) : days <= 7 ? (
                            <span className="badge badge-danger">{days} days left</span>
                          ) : days <= 14 ? (
                            <span className="badge badge-warning">{days} days left</span>
                          ) : (
                            <span className="badge badge-info">{days} days left</span>
                          )}
                        </td>
                        <td>
                          {days < 0 ? (
                            <button className="btn btn-sm btn-danger" onClick={async () => {
                              if (confirm(`Write off "${p.name}"? Stock will be set to 0.`)) {
                                await window.api.products.update({ ...p, stock_quantity: 0 });
                                loadExpiry();
                              }
                            }}>Mark Write-off</button>
                          ) : (
                            <button className="btn btn-sm btn-outline" onClick={async () => {
                              const discount = prompt(`Apply discount on "${p.name}"\nCurrent price: PKR ${p.sale_price}\nEnter discounted price:`);
                              if (discount && !isNaN(discount)) {
                                await window.api.products.update({ ...p, sale_price: parseFloat(discount) });
                                loadExpiry();
                                alert(`Price updated to PKR ${discount}`);
                              }
                            }}>Apply Discount</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-header">
            <h3>Expiry Summary</h3>
          </div>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon green"><FiCheck /></div>
              <div className="stat-info">
                <h4>{nearExpiry.filter(p => getDaysLeft(p.expiry_date) > 14).length}</h4>
                <p>Safe (15-30 days)</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange"><FiAlertTriangle /></div>
              <div className="stat-info">
                <h4>{nearExpiry.filter(p => getDaysLeft(p.expiry_date) <= 14 && getDaysLeft(p.expiry_date) > 0).length}</h4>
                <p>Warning (1-14 days)</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon red"><FiXOctagon /></div>
              <div className="stat-info">
                <h4>{expired.length}</h4>
                <p>Expired</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
