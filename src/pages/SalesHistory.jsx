import React, { useState, useEffect } from 'react';
import { FiTag, FiEye, FiRotateCcw } from 'react-icons/fi';

export default function SalesHistory() {
  const [sales, setSales] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedSale, setSelectedSale] = useState(null);

  useEffect(() => { loadSales(); }, [fromDate, toDate]);

  const loadSales = async () => {
    const result = await window.api.sales.getAll({ from_date: fromDate, to_date: toDate });
    if (result.success) setSales(result.data);
  };

  const viewSale = async (id) => {
    const result = await window.api.sales.getById(id);
    if (result.success) setSelectedSale(result.data);
  };

  const handleReturn = async (sale) => {
    if (!sale.items || sale.items.length === 0) {
      const result = await window.api.sales.getById(sale.id);
      if (!result.success || !result.data?.items) {
        alert('Cannot load sale items for return');
        return;
      }
      sale = result.data;
    }
    const reason = prompt('Enter return reason:');
    if (!reason) return;
    if (!confirm(`Return all items from Sale #${sale.id}?`)) return;
    const items = sale.items.map(item => ({
      product_id: item.product_id,
      quantity: item.quantity,
      total: item.total,
    }));
    const result = await window.api.sales.return({ saleId: sale.id, items, reason });
    if (result.success) {
      alert('Return processed successfully! Stock has been restored.');
      loadSales();
    } else {
      alert('Return failed: ' + (result.error || 'Unknown error'));
    }
  };

  const getVisibleSales = () => sales.filter(s => s.user_role !== 'return');
  const getReturns = () => sales.filter(s => s.user_role === 'return');
  const getTotalRevenue = () => getVisibleSales().reduce((sum, s) => sum + (s.total || 0), 0);
  const getTotalDiscount = () => getVisibleSales().reduce((sum, s) => sum + (s.discount || 0), 0);

  return (
    <>
      <div className="topbar">
        <h1><FiTag style={{verticalAlign:'middle',marginRight:8}}/> Sales History</h1>
        <div className="topbar-actions">
          <span style={{ fontSize: 13 }}>
            Total: <strong style={{ color: '#e91e63' }}>PKR {getTotalRevenue().toLocaleString()}</strong>
            {getTotalDiscount() > 0 && <span style={{ color: '#4caf50', marginLeft: 12 }}>Discounts: PKR {getTotalDiscount().toLocaleString()}</span>}
          </span>
        </div>
      </div>
      <div className="page-content">
        <div className="filter-bar">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>From Date</label>
            <input className="form-control" type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>To Date</label>
            <input className="form-control" type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
          </div>
          <button className="btn btn-outline" onClick={() => { setFromDate(''); setToDate(''); }}>Clear Filter</button>
        </div>

        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Sale #</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Subtotal</th>
                  <th>Discount</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {getVisibleSales().map(s => (
                  <tr key={s.id}>
                    <td><strong>#{s.id}</strong></td>
                    <td>{s.sale_date}</td>
                    <td>{s.customer_name || 'Walk-in'}</td>
                    <td>PKR {s.subtotal?.toLocaleString()}</td>
                    <td>{s.discount > 0 ? <span style={{color:'#4caf50'}}>-PKR {s.discount?.toLocaleString()}</span> : '-'}</td>
                    <td><strong>PKR {s.total?.toLocaleString()}</strong></td>
                    <td><span className="badge badge-info">{s.payment_method}</span></td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-sm btn-outline" onClick={() => viewSale(s.id)}>
                          <FiEye /> View
                        </button>
                        <button className="btn btn-sm btn-outline" onClick={() => handleReturn(s)} title="Return items">
                          <FiRotateCcw /> Return
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {getVisibleSales().length === 0 && (
                  <tr><td colSpan="8" style={{textAlign:'center',padding:30}}>No sales found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {getReturns().length > 0 && (
          <div className="card" style={{ marginTop: 16 }}>
            <div className="card-header">
              <h3>Returns</h3>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr><th>#</th><th>Date</th><th>Total Refund</th></tr>
                </thead>
                <tbody>
                  {getReturns().map(s => (
                    <tr key={s.id}>
                      <td>#{s.id}</td>
                      <td>{s.sale_date}</td>
                      <td><span style={{color:'red'}}>PKR {Math.abs(s.total || 0).toLocaleString()}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {selectedSale && (
        <div className="modal-overlay" onClick={() => setSelectedSale(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Sale #{selectedSale.id} Details</h3>
              <button className="btn btn-sm btn-outline" onClick={() => setSelectedSale(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ fontSize: 13, marginBottom: 12 }}>
                <p><strong>Date:</strong> {selectedSale.sale_date}</p>
                <p><strong>Customer:</strong> {selectedSale.customer_name || 'Walk-in'}</p>
                <p><strong>Payment:</strong> {selectedSale.payment_method}</p>
              </div>
              <table>
                <thead>
                  <tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr>
                </thead>
                <tbody>
                  {selectedSale.items?.map((item, idx) => (
                    <tr key={idx}>
                      <td>{item.product_name}</td>
                      <td>{item.quantity}</td>
                      <td>PKR {item.unit_price}</td>
                      <td>PKR {item.total?.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ marginTop: 12, textAlign: 'right', fontSize: 13 }}>
                <p>Subtotal: PKR {selectedSale.subtotal?.toLocaleString()}</p>
                {selectedSale.discount > 0 && <p style={{color:'green'}}>- Discount: PKR {selectedSale.discount?.toLocaleString()}</p>}
                <p style={{ fontSize: 18, fontWeight: 700, color: '#e91e63' }}>Total: PKR {selectedSale.total?.toLocaleString()}</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setSelectedSale(null)}>Close</button>
              {selectedSale.user_role !== 'return' && (
                <button className="btn btn-danger" onClick={() => { setSelectedSale(null); handleReturn(selectedSale); }}>
                  <FiRotateCcw /> Process Return
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
