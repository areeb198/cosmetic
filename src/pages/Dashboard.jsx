import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiDollarSign, FiShoppingBag, FiBox, FiAlertTriangle, FiClock, FiXOctagon, FiUsers, FiPercent } from 'react-icons/fi';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const result = await window.api.dashboard.getStats();
    if (result.success) setStats(result.data);
  };

  if (!stats) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100%'}}><p>Loading...</p></div>;

  return (
    <>
      <div className="topbar">
        <h1>Dashboard</h1>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => navigate('/pos')}>Open POS</button>
        </div>
      </div>
      <div className="page-content">
        <div className="stats-grid">
          <div className="stat-card" onClick={() => navigate('/sales')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon pink"><FiDollarSign /></div>
            <div className="stat-info">
              <h4>PKR {stats.todayRevenue?.toLocaleString() || 0}</h4>
              <p>Today's Revenue</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple"><FiShoppingBag /></div>
            <div className="stat-info">
              <h4>{stats.todaySales}</h4>
              <p>Today's Sales</p>
            </div>
          </div>
          <div className="stat-card" onClick={() => navigate('/products')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon blue"><FiBox /></div>
            <div className="stat-info">
              <h4>{stats.totalProducts}</h4>
              <p>Total Products</p>
            </div>
          </div>
          <div className="stat-card" onClick={() => navigate('/inventory')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon orange"><FiAlertTriangle /></div>
            <div className="stat-info">
              <h4>{stats.lowStock}</h4>
              <p>Low Stock Items</p>
            </div>
          </div>
          <div className="stat-card" onClick={() => navigate('/expiry')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon red"><FiClock /></div>
            <div className="stat-info">
              <h4>{stats.nearExpiry}</h4>
              <p>Near Expiry (30 days)</p>
            </div>
          </div>
          <div className="stat-card" onClick={() => navigate('/expiry')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon red"><FiXOctagon /></div>
            <div className="stat-info">
              <h4>{stats.expired}</h4>
              <p>Expired Items</p>
            </div>
          </div>
          <div className="stat-card" onClick={() => navigate('/customers')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon green"><FiUsers /></div>
            <div className="stat-info">
              <h4>{stats.totalCustomers}</h4>
              <p>Customers</p>
            </div>
          </div>
          <div className="stat-card" onClick={() => navigate('/promos')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon purple"><FiPercent /></div>
            <div className="stat-info">
              <h4>{stats.activePromos}</h4>
              <p>Active Promos</p>
            </div>
          </div>
        </div>

        <div className="report-grid">
          <div className="card">
            <div className="card-header">
              <h3>Quick Actions</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" onClick={() => navigate('/pos')} style={{ width: '100%', justifyContent: 'center' }}>Open POS Terminal</button>
              <button className="btn btn-outline" onClick={() => navigate('/products')} style={{ width: '100%', justifyContent: 'center' }}>Manage Products</button>
              <button className="btn btn-outline" onClick={() => navigate('/promos')} style={{ width: '100%', justifyContent: 'center' }}>Create Promo</button>
              <button className="btn btn-outline" onClick={() => navigate('/expiry')} style={{ width: '100%', justifyContent: 'center' }}>Check Expiry</button>
              <button className="btn btn-outline" onClick={() => navigate('/customers')} style={{ width: '100%', justifyContent: 'center' }}>Add Customer</button>
            </div>
          </div>
          <div className="card">
            <div className="card-header">
              <h3>Alerts</h3>
            </div>
            <div style={{ fontSize: 13 }}>
              {stats.lowStock > 0 && (
                <div style={{ padding: '8px 0', borderBottom: '1px solid #eee', color: '#e65100' }}>
                  <FiAlertTriangle style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  {stats.lowStock} items are running low on stock
                </div>
              )}
              {stats.nearExpiry > 0 && (
                <div style={{ padding: '8px 0', borderBottom: '1px solid #eee', color: '#ff9800' }}>
                  <FiClock style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  {stats.nearExpiry} items near expiry (30 days)
                </div>
              )}
              {stats.expired > 0 && (
                <div style={{ padding: '8px 0', borderBottom: '1px solid #eee', color: '#f44336' }}>
                  <FiXOctagon style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  {stats.expired} items have expired!
                </div>
              )}
              {stats.lowStock === 0 && stats.nearExpiry === 0 && stats.expired === 0 && (
                <div style={{ padding: '8px 0', color: '#4caf50' }}>All good! No alerts at the moment.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
