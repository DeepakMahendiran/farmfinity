import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Footer() {
  const { user } = useAuth();

  return (
    <footer className="bg-dark text-white pt-5 pb-4 mt-auto border-top border-success border-3" style={{ background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)' }}>
      <div className="container">
        <div className="row g-4">
          {/* Logo & Description */}
          <div className="col-md-4 mb-4">
            <h5 className="text-success fw-bold mb-3 d-flex align-items-center">
              <span className="fs-3 me-2">🌾</span> Farmfinity
            </h5>
            <p className="small text-light opacity-75 mb-3" style={{ lineHeight: '1.6' }}>
              Farmfinity connects local farmers directly with consumers, ensuring fair pricing, freshness, and organic quality products straight from the earth without any middlemen interference.
            </p>
            <div className="d-flex gap-3 text-light opacity-75">
              <i className="bi bi-facebook fs-5 hover-success" style={{ cursor: 'pointer' }}></i>
              <i className="bi bi-twitter-x fs-5 hover-success" style={{ cursor: 'pointer' }}></i>
              <i className="bi bi-instagram fs-5 hover-success" style={{ cursor: 'pointer' }}></i>
              <i className="bi bi-youtube fs-5 hover-success" style={{ cursor: 'pointer' }}></i>
            </div>
          </div>

          {/* Quick Nav Links */}
          <div className="col-md-4 mb-4">
            <h6 className="fw-bold mb-3 text-success">Quick Navigation</h6>
            <div className="row">
              <div className="col-6">
                <ul className="list-unstyled small d-flex flex-column gap-2">
                  <li><Link to="/" className="text-light opacity-75 text-decoration-none hover-success-text">Home Page</Link></li>
                  <li><Link to="/about" className="text-light opacity-75 text-decoration-none hover-success-text">About Project</Link></li>
                  <li><Link to="/marketplace" className="text-light opacity-75 text-decoration-none hover-success-text">Marketplace</Link></li>
                  <li><Link to="/ai-assistant" className="text-light opacity-75 text-decoration-none hover-success-text">AI advisor</Link></li>
                </ul>
              </div>
              <div className="col-6">
                <ul className="list-unstyled small d-flex flex-column gap-2">
                  {user ? (
                    <>
                      {user.role === 'ROLE_FARMER' && (
                        <>
                          <li><Link to="/farmer/dashboard" className="text-success text-decoration-none hover-success-text fw-bold">Farmer Console</Link></li>
                          <li><Link to="/ai-assistant" className="text-light opacity-75 text-decoration-none hover-success-text">AI Disease Tools</Link></li>
                        </>
                      )}
                      {user.role === 'ROLE_CONSUMER' && (
                        <>
                          <li><Link to="/consumer/dashboard" className="text-success text-decoration-none hover-success-text fw-bold">My Dashboard</Link></li>
                          <li><Link to="/cart" className="text-light opacity-75 text-decoration-none hover-success-text">Shopping Cart</Link></li>
                        </>
                      )}
                      <li><Link to="/chat" className="text-light opacity-75 text-decoration-none hover-success-text">Inbox Messages</Link></li>
                    </>
                  ) : (
                    <>
                      <li><Link to="/login" className="text-light opacity-75 text-decoration-none hover-success-text">Member Login</Link></li>
                      <li><Link to="/register" className="text-light opacity-75 text-decoration-none hover-success-text">Register Now</Link></li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* Support and Location details */}
          <div className="col-md-4 mb-4">
            <h6 className="fw-bold mb-3 text-success">Contact Support</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2">
              <li className="text-light opacity-75 d-flex align-items-center gap-2">
                <i className="bi bi-envelope-fill text-success"></i> support@farmfinity.com
              </li>
              <li className="text-light opacity-75 d-flex align-items-center gap-2">
                <i className="bi bi-telephone-fill text-success"></i> +91 98765 43210
              </li>
              <li className="text-light opacity-75 d-flex align-items-center gap-2">
                <i className="bi bi-geo-alt-fill text-success"></i> Coimbatore, Tamil Nadu, India
              </li>
            </ul>
          </div>
        </div>

        <hr className="bg-secondary opacity-20" />

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center text-light opacity-75 small mt-3">
          <div>
            &copy; {new Date().getFullYear()} Farmfinity Agricultural Network. All rights reserved.
          </div>
          <div className="mt-2 mt-md-0">
            Created with 💚 for direct sustainable agriculture.
          </div>
        </div>
      </div>
    </footer>
  );
}
