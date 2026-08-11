import React, { useState, useEffect } from 'react';
import { FiFileText, FiDownload } from 'react-icons/fi';

export default function Reports() {
  const [brandSales, setBrandSales] = useState([]);
  const [categorySales, setCategorySales] = useState([]);
  const [monthlySales, setMonthlySales] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => { loadReports(); }, []);

  const loadReports = async () => {
    const brands = await window.api.sales.getByBrand();
    const categories = await window.api.sales.getByCategory();
    const monthly = await window.api.sales.getMonthlySummary();
    const dashStats = await window.api.dashboard.getStats();
    if (brands.success) setBrandSales(brands.data);
    if (categories.success) setCategorySales(categories.data);
    if (monthly.success) setMonthlySales(monthly.data);
    if (dashStats.success) setStats(dashStats.data);
  };

  return (
    <>
      <div className="topbar">
        <h1><FiFileText style={{verticalAlign:'middle',marginRight:8}}/> Reports</h1>
      </div>
      <div className="page-content">
        <div className="report-grid">
          <div className="card">
            <div className="card-header">
              <h3>Sales by Brand</h3>
            </div>
            {brandSales.length === 0 ? (
              <p style={{fontSize:13,color:'#999'}}>No data yet</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead><tr><th>Brand</th><th>Sales</th><th>Qty</th></tr></thead>
                  <tbody>
                    {brandSales.map(b => (
                      <tr key={b.brand}>
                        <td>{b.brand || 'Unknown'}</td>
                        <td>PKR {b.total_sales?.toLocaleString()}</td>
                        <td>{b.total_qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Sales by Category</h3>
            </div>
            {categorySales.length === 0 ? (
              <p style={{fontSize:13,color:'#999'}}>No data yet</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead><tr><th>Category</th><th>Sales</th><th>Qty</th></tr></thead>
                  <tbody>
                    {categorySales.map(c => (
                      <tr key={c.category}>
                        <td>{c.category || 'Unknown'}</td>
                        <td>PKR {c.total_sales?.toLocaleString()}</td>
                        <td>{c.total_qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Monthly Sales</h3>
            </div>
            {monthlySales.length === 0 ? (
              <p style={{fontSize:13,color:'#999'}}>No data yet</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead><tr><th>Date</th><th>Sales</th><th>Revenue</th></tr></thead>
                  <tbody>
                    {monthlySales.map(m => (
                      <tr key={m.date}>
                        <td>{m.date}</td>
                        <td>{m.total_sales}</td>
                        <td>PKR {m.total_revenue?.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Store Overview</h3>
            </div>
            <div style={{ fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #eee' }}>
                <span>Total Products</span>
                <strong>{stats?.totalProducts || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #eee' }}>
                <span>Total Customers</span>
                <strong>{stats?.totalCustomers || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #eee' }}>
                <span>Active Promos</span>
                <strong>{stats?.activePromos || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #eee' }}>
                <span>Today's Revenue</span>
                <strong>PKR {stats?.todayRevenue?.toLocaleString() || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #eee' }}>
                <span>Today's Sales</span>
                <strong>{stats?.todaySales || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #eee', color: stats?.lowStock > 0 ? '#e65100' : 'inherit' }}>
                <span>Low Stock Items</span>
                <strong>{stats?.lowStock || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', color: stats?.expired > 0 ? '#c62828' : 'inherit' }}>
                <span>Expired Items</span>
                <strong>{stats?.expired || 0}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
