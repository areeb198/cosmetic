import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FiLock, FiUser } from 'react-icons/fi';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const success = await login(username, password);
    if (!success) setError('Invalid username or password');
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <h1>Glow & Glam Store</h1>
        <p>Cosmetics & Artificial Jewelry Management System</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <div style={{ position: 'relative' }}>
              <FiUser style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
              <input
                className="form-control"
                style={{ paddingLeft: 34 }}
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Enter username"
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <FiLock style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
              <input
                className="form-control"
                style={{ paddingLeft: 34 }}
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>
          </div>
          {error && <p style={{ color: 'red', fontSize: 13, marginBottom: 12 }}>{error}</p>}
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} type="submit">Login</button>
        </form>
        <div style={{ marginTop: 20, fontSize: 11, color: '#999' }}>
          <p><strong>Demo Accounts:</strong></p>
          <p>Admin: admin / admin123</p>
          <p>Sales: salesgirl / sales123</p>
          <p>Helper: helper / helper123</p>
        </div>
      </div>
    </div>
  );
}
