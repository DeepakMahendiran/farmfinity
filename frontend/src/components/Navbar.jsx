import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import axios from 'axios';

export default function Navbar() {
  const { user, logout, language, changeLanguage } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = async () => {
    if (user) {
      try {
        const res = await axios.get('/notifications');
        // Unread ones
        setNotifications(res.data.filter(n => !n.isRead));
      } catch (err) {
        console.error(err);
      }
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // Poll every 15s for alert counts
    return () => clearInterval(interval);
  }, [user]);

  const handleRead = async (id) => {
    try {
      await axios.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-success py-3 sticky-top shadow-sm">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to={
          !user ? "/" : 
          user.role === 'ROLE_FARMER' ? "/farmer/dashboard" : 
          user.role === 'ROLE_ADMIN' ? "/admin/dashboard" : "/marketplace"
        }>
          <span className="fs-3 me-2">🌾</span>
          <span className="fw-bold tracking-wide" style={{ fontFamily: "'Outfit', sans-serif" }}>Farmfinity</span>
        </Link>
        
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {/* Guest / Public Links */}
            {!user && (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-white font-medium" to="/">Home</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/about">About</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/marketplace">Marketplace</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/ai-assistant">AI Advisor</Link>
                </li>
              </>
            )}
            
            {/* Consumer Links */}
            {user && user.role === 'ROLE_CONSUMER' && (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-white fw-bold" to="/marketplace">Marketplace</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/consumer/dashboard">My Dashboard</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/ai-assistant">AI Advisor</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/chat">Inbox</Link>
                </li>
              </>
            )}

            {/* Farmer Links */}
            {user && user.role === 'ROLE_FARMER' && (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-white fw-bold" to="/farmer/dashboard">Farmer Console</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/ai-assistant">AI Crop & Disease Tools</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/chat">Inbox</Link>
                </li>
              </>
            )}

            {/* Admin Links */}
            {user && user.role === 'ROLE_ADMIN' && (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-white fw-bold" to="/admin/dashboard">Admin Panel</Link>
                </li>
              </>
            )}
          </ul>

          <div className="d-flex align-items-center gap-3">
            {/* Global Language Selector */}
            <div className="d-flex align-items-center gap-1 bg-success bg-opacity-75 rounded-pill px-2 py-1 border border-light border-opacity-25">
              <span className="small pe-1 text-white">🌐</span>
              <select 
                className="form-select form-select-sm rounded-pill text-white fw-bold bg-transparent border-0 p-0 pe-4" 
                value={language || 'ta-IN'} 
                onChange={(e) => changeLanguage(e.target.value)}
                style={{ fontSize: '12px', cursor: 'pointer', outline: 'none', color: '#fff', minWidth: '95px' }}
              >
                <option value="ta-IN" style={{ color: '#000' }}>தமிழ்</option>
                <option value="hi-IN" style={{ color: '#000' }}>हिंदी</option>
                <option value="te-IN" style={{ color: '#000' }}>తెలుగు</option>
                <option value="kn-IN" style={{ color: '#000' }}>ಕನ್ನಡ</option>
                <option value="ml-IN" style={{ color: '#000' }}>മലയാളം</option>
                <option value="en-US" style={{ color: '#000' }}>English</option>
              </select>
            </div>

            {user ? (
              <>
                {/* Notifications Dropdown */}
                <div className="dropdown">
                  <button className="btn btn-success position-relative" data-bs-toggle="dropdown">
                    <i className="bi bi-bell-fill fs-5"></i>
                    {notifications.length > 0 && (
                      <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                        {notifications.length}
                      </span>
                    )}
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow p-2" style={{ width: '300px', maxHeight: '400px', overflowY: 'auto' }}>
                    <li><h6 className="dropdown-header">Notifications</h6></li>
                    {notifications.length === 0 ? (
                      <li><span className="dropdown-item text-muted">No new alerts</span></li>
                    ) : (
                      notifications.map(n => (
                        <li key={n.id} className="border-bottom py-2" style={{ cursor: 'pointer' }} onClick={() => {
                          handleRead(n.id);
                          if (n.title.toLowerCase().includes("message")) {
                            navigate('/chat');
                          }
                        }}>
                          <div className="px-3">
                            <div className="d-flex justify-content-between align-items-center">
                              <strong className="text-success small">{n.title}</strong>
                              <button className="btn btn-sm text-primary p-0" style={{ fontSize: '11px' }} onClick={(e) => { e.stopPropagation(); handleRead(n.id); }}>Dismiss</button>
                            </div>
                            <p className="mb-0 text-dark small">{n.message}</p>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </div>

                {/* Cart link for Consumers */}
                {user.role === 'ROLE_CONSUMER' && (
                  <Link to="/cart" className="btn btn-outline-light position-relative rounded-pill px-3">
                    <i className="bi bi-cart3 me-1"></i> Cart
                    {cartCount > 0 && (
                      <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                        {Math.round(cartCount)}
                      </span>
                    )}
                  </Link>
                )}

                {/* User Info & Logout */}
                <div className="dropdown">
                  <button className="btn btn-light dropdown-toggle rounded-pill" data-bs-toggle="dropdown">
                    <i className="bi bi-person-circle me-1 text-success"></i> {user.name}
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow">
                    {user.role === 'ROLE_CONSUMER' && (
                      <li><Link className="dropdown-item" to="/consumer/dashboard">My Dashboard</Link></li>
                    )}
                    <li>
                      <button className="dropdown-item text-danger" onClick={() => { logout(); navigate('/'); }}>
                        Logout
                      </button>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline-light rounded-pill px-4">Login</Link>
                <Link to="/register" className="btn btn-light text-success rounded-pill px-4 fw-bold">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
