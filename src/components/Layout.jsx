import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiGrid, FiBox, FiClock, FiPercent, FiShoppingCart, FiPackage, FiUsers, FiFileText, FiLogOut, FiTag, FiLayers, FiArchive } from 'react-icons/fi';

const navItems = [
  { section: 'Main' },
  { path: '/', label: 'Dashboard', icon: <FiGrid /> },
  { path: '/pos', label: 'POS / Billing', icon: <FiShoppingCart /> },
  { section: 'Inventory' },
  { path: '/products', label: 'Products', icon: <FiBox /> },
  { path: '/expiry', label: 'Expiry Tracker', icon: <FiClock /> },
  { path: '/inventory', label: 'Stock Management', icon: <FiPackage /> },
  { path: '/purchases', label: 'Purchases', icon: <FiArchive /> },
  { section: 'Marketing' },
  { path: '/promos', label: 'Promos', icon: <FiPercent /> },
  { path: '/combos', label: 'Combo Deals', icon: <FiLayers /> },
  { section: 'People' },
  { path: '/customers', label: 'Customers', icon: <FiUsers /> },
  { section: 'Analytics' },
  { path: '/sales', label: 'Sales History', icon: <FiTag /> },
  { path: '/reports', label: 'Reports', icon: <FiFileText /> },
];

const roleLabels = {
  owner: 'Shop Owner (Malik)',
  sales_girl: 'Sales Girl',
  store_helper: 'Store Helper',
};

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>Glow & Glam Store</h2>
          <p>Cosmetics & Jewelry Manager</p>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item, i) =>
            item.section ? (
              <div key={i} className="nav-section">{item.section}</div>
            ) : (
              <button
                key={item.path}
                className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            )
          )}
        </nav>
        <div className="sidebar-footer">
          <p className="user-role">{roleLabels[user?.role] || user?.role}</p>
          <button className="nav-item" onClick={() => { logout(); navigate('/login'); }}>
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
