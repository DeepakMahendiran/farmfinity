import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import WalkthroughVideo from '../components/WalkthroughVideo';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState('CONSUMER'); // CONSUMER or FARMER
  
  // Geolocation defaults
  const [lat, setLat] = useState(11.0168);
  const [lng, setLng] = useState(76.9558);
  const [locationStatus, setLocationStatus] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Client-side validations
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      setError('Phone number must be a valid 10-digit mobile number starting with 6, 7, 8, or 9.');
      setLoading(false);
      return;
    }

    if (!address || address.trim().length < 10) {
      setError('Street Address is too short. Please provide a complete address (minimum 10 characters).');
      setLoading(false);
      return;
    }

    const res = await register({
      name,
      email,
      password,
      phone,
      address,
      latitude: parseFloat(lat),
      longitude: parseFloat(lng),
      role
    });

    setLoading(false);
    if (res.success) {
      alert("Registration successful! Please login.");
      navigate('/login');
    } else {
      setError(res.message);
    }
  };

  const handleDetectLocation = () => {
    if (navigator.geolocation) {
      setLocationStatus('Detecting your location...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(pos.coords.latitude.toFixed(6));
          setLng(pos.coords.longitude.toFixed(6));
          setLocationStatus('Location detected successfully ✓');
        },
        (err) => {
          console.error(err);
          setLocationStatus('Failed to detect location. Please type manually ✗');
        },
        { timeout: 10000 }
      );
    } else {
      setLocationStatus('Geolocation not supported by this browser ✗');
    }
  };

  return (
    <div className="container py-5 animate-fade-in">
      <div className="row g-4 justify-content-center align-items-stretch">
        {/* Left Column: Walkthrough Video */}
        <div className="col-md-6 col-lg-6">
          <WalkthroughVideo />
        </div>

        {/* Right Column: Register Form */}
        <div className="col-md-6 col-lg-6">
          <div className="card glass-panel border-0 p-4 shadow-sm bg-white rounded-4 h-100">
            <div className="text-center mb-4">
              <span className="fs-1">🌾</span>
              <h3 className="fw-bold mt-2 text-success">Create Your Account</h3>
              <p className="text-muted small">Choose your role and register details</p>
            </div>

            {error && <div className="alert alert-danger py-2 small text-center">{error}</div>}

            <form onSubmit={handleRegister} className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-bold">Full Name</label>
                <input type="text" className="form-control rounded-pill" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold">Email Address</label>
                <input type="email" className="form-control rounded-pill" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold">Password</label>
                <input type="password" className="form-control rounded-pill" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold">Phone Number</label>
                <input 
                  type="text" 
                  className="form-control rounded-pill" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} 
                  placeholder="10-digit mobile number" 
                  required 
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-bold">Select Role</label>
                <div className="d-flex gap-3">
                  <div className="form-check">
                    <input className="form-check-input" type="radio" checked={role === 'CONSUMER'} onChange={() => setRole('CONSUMER')} id="role_consumer" />
                    <label className="form-check-label" htmlFor="role_consumer">Consumer (Buyer)</label>
                  </div>
                  <div className="form-check">
                    <input className="form-check-input" type="radio" checked={role === 'FARMER'} onChange={() => setRole('FARMER')} id="role_farmer" />
                    <label className="form-check-label" htmlFor="role_farmer">Farmer (Seller)</label>
                  </div>
                </div>
              </div>
              <div className="col-12">
                <label className="form-label small fw-bold">Street Address</label>
                <input 
                  type="text" 
                  className="form-control rounded-pill" 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)} 
                  placeholder="Minimum 10 characters" 
                  required 
                />
              </div>
              
              {/* Geolocation matching coordinates input */}
              <div className="col-md-5">
                <label className="form-label small text-muted">Latitude</label>
                <input type="number" step="0.000001" className="form-control rounded-pill" value={lat} onChange={(e) => setLat(e.target.value)} required />
              </div>
              <div className="col-md-5">
                <label className="form-label small text-muted">Longitude</label>
                <input type="number" step="0.000001" className="form-control rounded-pill" value={lng} onChange={(e) => setLng(e.target.value)} required />
              </div>
              <div className="col-md-2 d-flex align-items-end">
                <button type="button" className="btn btn-outline-success rounded-circle p-2 w-100" onClick={handleDetectLocation} title="Detect coordinates">
                  📍
                </button>
              </div>

              {locationStatus && (
                <div className={`col-12 text-center small fw-bold mt-2 ${
                  locationStatus.includes('successfully') ? 'text-success' : 
                  locationStatus.includes('Detecting') ? 'text-warning' : 'text-danger'
                }`}>
                  {locationStatus}
                </div>
              )}

              <div className="col-12 mt-4">
                <button type="submit" className="btn btn-success btn-primary-custom w-100 rounded-pill py-2 fw-bold" disabled={loading}>
                  {loading ? 'Creating account...' : 'Submit Registration'}
                </button>
              </div>
            </form>

            <div className="text-center mt-4 small">
              <span className="text-muted">Already have an account? </span>
              <Link to="/login" className="text-success fw-bold text-decoration-none">Sign In</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
