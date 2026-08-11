import React, { useState, useEffect, useRef } from 'react';
import { FiSearch, FiPlus, FiMinus, FiTrash2, FiShoppingCart, FiCreditCard, FiCheck } from 'react-icons/fi';

export default function POS() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [promos, setPromos] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedPromo, setSelectedPromo] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState(null);
  const searchRef = useRef(null);

  useEffect(() => { loadProducts(); }, [search, categoryFilter]);
  useEffect(() => { loadCustomers(); loadPromos(); }, []);

  const loadProducts = async () => {
    const result = await window.api.products.getAll({ search, category: categoryFilter });
    if (result.success) setProducts(result.data);
  };

  const loadCustomers = async () => {
    const result = await window.api.customers.getAll();
    if (result.success) setCustomers(result.data);
  };

  const loadPromos = async () => {
    const result = await window.api.promos.getActive();
    if (result.success) setPromos(result.data);
  };

  const addToCart = (product) => {
    if (product.stock_quantity <= 0) return;
    const existing = cart.find(item => item.product_id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock_quantity) return;
      setCart(cart.map(item =>
        item.product_id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, {
        product_id: product.id,
        name: product.name,
        price: product.sale_price,
        quantity: 1,
        stock: product.stock_quantity,
      }]);
    }
  };

  const updateQty = (productId, delta) => {
    setCart(cart.map(item => {
      if (item.product_id === productId) {
        const newQty = item.quantity + delta;
        if (newQty <= 0) return null;
        if (newQty > item.stock) return item;
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(Boolean));
  };

  const removeItem = (productId) => {
    setCart(cart.filter(item => item.product_id !== productId));
  };

  const getSubtotal = () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const getPromoDiscount = () => {
    if (!selectedPromo) return 0;
    const subtotal = getSubtotal();
    if (subtotal < (selectedPromo.min_purchase || 0)) return 0;
    let discount = 0;
    if (selectedPromo.type === 'percentage') {
      discount = (subtotal * selectedPromo.value) / 100;
    } else if (selectedPromo.type === 'flat') {
      discount = selectedPromo.value;
    }
    if (selectedPromo.max_discount > 0 && discount > selectedPromo.max_discount) {
      discount = selectedPromo.max_discount;
    }
    return discount;
  };

  const getTotal = () => {
    const sub = getSubtotal();
    const disc = getPromoDiscount();
    return Math.max(0, sub - disc);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    const sale = {
      customer_id: selectedCustomer,
      subtotal: getSubtotal(),
      discount: getPromoDiscount(),
      tax: 0,
      total: getTotal(),
      payment_method: paymentMethod,
      promo_id: selectedPromo?.id || null,
      user_role: 'sales_girl',
      items: cart.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.price,
        discount: 0,
        total: item.price * item.quantity,
      })),
    };
    const result = await window.api.sales.create(sale);
    if (result.success) {
      setLastSale({ ...sale, items: [...cart], id: result.data?.id, date: new Date().toLocaleString() });
      setShowReceipt(true);
      setCart([]);
      setSelectedCustomer(null);
      setSelectedPromo(null);
      loadProducts();
    } else {
      alert('Sale failed: ' + (result.error || 'Unknown error'));
    }
  };

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

  return (
    <>
      <div className="topbar">
        <h1><FiShoppingCart style={{verticalAlign:'middle',marginRight:8}}/> POS Terminal</h1>
        <div className="topbar-actions">
          <span style={{ fontSize: 13, color: '#999' }}>
            Cart: {cart.length} items | Total: <strong style={{ color: '#e91e63' }}>PKR {getTotal().toLocaleString()}</strong>
          </span>
        </div>
      </div>
      <div className="page-content" style={{ paddingBottom: 0 }}>
        <div className="pos-layout">
          <div className="pos-products">
            <div className="filter-bar">
              <div className="search-box">
                <FiSearch />
                <input ref={searchRef} placeholder="Search product..." value={search} onChange={e => setSearch(e.target.value)} autoFocus />
              </div>
            </div>
            <div className="category-tabs">
              <button className={`category-tab ${categoryFilter === '' ? 'active' : ''}`} onClick={() => setCategoryFilter('')}>All</button>
              {categories.map(c => (
                <button key={c} className={`category-tab ${categoryFilter === c ? 'active' : ''}`} onClick={() => setCategoryFilter(c)}>{c}</button>
              ))}
            </div>
            <div className="product-grid">
              {products.filter(p => p.stock_quantity > 0).map(product => (
                <div key={product.id} className="product-tile" onClick={() => addToCart(product)}>
                  <div className="product-icon">{product.type === 'jewelry' ? '💍' : '💄'}</div>
                  <div className="product-name">{product.name}</div>
                  <div className="product-price">PKR {product.sale_price?.toLocaleString()}</div>
                  <div className="product-stock">Stock: {product.stock_quantity}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="pos-cart">
            <div style={{ padding: 12, borderBottom: '1px solid #eee', fontWeight: 600, fontSize: 14 }}>
              Shopping Cart
            </div>

            <div style={{ padding: '8px 12px', borderBottom: '1px solid #eee' }}>
              <select className="form-control" value={selectedCustomer || ''} onChange={e => setSelectedCustomer(e.target.value ? parseInt(e.target.value) : null)}>
                <option value="">Walk-in Customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
              </select>
            </div>

            <div className="cart-items">
              {cart.length === 0 ? (
                <div className="empty-state" style={{ padding: 20 }}>
                  <p style={{ fontSize: 12 }}>Cart is empty. Click products to add.</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.product_id} className="cart-item">
                    <div>
                      <div style={{ fontWeight: 600 }}>{item.name}</div>
                      <div style={{ fontSize: 11, color: '#999' }}>PKR {item.price} x {item.quantity}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button className="btn btn-sm btn-outline" onClick={() => updateQty(item.product_id, -1)}><FiMinus /></button>
                      <span style={{ minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                      <button className="btn btn-sm btn-outline" onClick={() => updateQty(item.product_id, 1)}><FiPlus /></button>
                      <button className="btn btn-sm btn-danger" onClick={() => removeItem(item.product_id)}><FiTrash2 /></button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="cart-total">
              <div className="total-row">
                <span>Subtotal</span>
                <span>PKR {getSubtotal().toLocaleString()}</span>
              </div>
              <div style={{ marginBottom: 8 }}>
                <select className="form-control" style={{ fontSize: 12 }} value={selectedPromo?.id || ''} onChange={e => {
                  const promo = promos.find(p => p.id === parseInt(e.target.value));
                  setSelectedPromo(promo || null);
                }}>
                  <option value="">No Promo</option>
                  {promos.map(p => <option key={p.id} value={p.id}>{p.name} ({p.type === 'percentage' ? `${p.value}% off` : `PKR ${p.value} off`})</option>)}
                </select>
              </div>
              {getPromoDiscount() > 0 && (
                <div className="total-row" style={{ color: '#4caf50' }}>
                  <span>Promo Discount</span>
                  <span>-PKR {getPromoDiscount().toLocaleString()}</span>
                </div>
              )}
              <div className="total-row grand">
                <span>Total</span>
                <span>PKR {getTotal().toLocaleString()}</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <select className="form-control" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="credit">Credit</option>
                </select>
              </div>
              <button className="btn btn-success btn-lg" style={{ width: '100%', marginTop: 12, justifyContent: 'center' }} onClick={handleCheckout} disabled={cart.length === 0}>
                <FiCreditCard /> Complete Sale
              </button>
            </div>
          </div>
        </div>
      </div>

      {showReceipt && lastSale && (
        <div className="modal-overlay" onClick={() => setShowReceipt(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h3>Sale Receipt</h3>
              <button className="btn btn-sm btn-outline" onClick={() => setShowReceipt(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="receipt">
                <div className="receipt-header">
                  <h2>Glow & Glam Store</h2>
                  <p>Cosmetics & Jewelry</p>
                  <p style={{ fontSize: 11 }}>{lastSale.date}</p>
                </div>
                {lastSale.items.map((item, idx) => (
                  <div key={idx} className="receipt-item">
                    <span>{item.name} x{item.quantity}</span>
                    <span>PKR {(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
                <div className="receipt-total">
                  <div className="receipt-item">
                    <span>Subtotal:</span>
                    <span>PKR {lastSale.subtotal.toLocaleString()}</span>
                  </div>
                  {lastSale.discount > 0 && (
                    <div className="receipt-item" style={{ color: 'green' }}>
                      <span>Discount:</span>
                      <span>-PKR {lastSale.discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="receipt-item" style={{ fontSize: 16, fontWeight: 700, marginTop: 8 }}>
                    <span>TOTAL:</span>
                    <span>PKR {lastSale.total.toLocaleString()}</span>
                  </div>
                </div>
                <p style={{ textAlign: 'center', marginTop: 16, fontSize: 11 }}>Thank you for shopping!</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowReceipt(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
