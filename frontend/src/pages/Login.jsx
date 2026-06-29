import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import WalkthroughVideo from '../components/WalkthroughVideo';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);
    if (res.success) {
      const role = res.role;
      if (role === 'ROLE_FARMER') {
        navigate('/farmer/dashboard');
      } else if (role === 'ROLE_ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/marketplace');
      }
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="container py-5 animate-fade-in">
      <div className="row g-4 justify-content-center align-items-stretch">
        {/* Left Column: Walkthrough Tutorial Video */}
        <div className="col-md-6 col-lg-7">
          <WalkthroughVideo />
        </div>

        {/* Right Column: Form Container */}
        <div className="col-md-6 col-lg-5">
          <div className="card glass-panel border-0 p-4 shadow-sm bg-white rounded-4 h-100 d-flex flex-column justify-content-center">
            <div className="text-center mb-4">
              <span className="fs-1">🌾</span>
              <h3 className="fw-bold mt-2 text-success">Login to Farmfinity</h3>
              <p className="text-muted small">Connect directly to fresh agricultural products</p>
            </div>

            {error && <div className="alert alert-danger py-2 small text-center">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-bold">Email Address</label>
                <input 
                  type="email" 
                  className="form-control rounded-pill px-3" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                />
              </div>
              <div className="mb-4">
                <label className="form-label small fw-bold">Password</label>
                <input 
                  type="password" 
                  className="form-control rounded-pill px-3" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                />
              </div>

              <button type="submit" className="btn btn-success btn-primary-custom w-100 rounded-pill py-2 fw-bold" disabled={loading}>
                {loading ? 'Authenticating...' : 'Sign In'}
              </button>
            </form>

            <div className="text-center mt-4 small">
              <span className="text-muted">Don't have an account? </span>
              <Link to="/register" className="text-success fw-bold text-decoration-none">Sign Up</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
