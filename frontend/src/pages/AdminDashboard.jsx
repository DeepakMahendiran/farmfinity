import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    try {
      const usersRes = await axios.get('/admin/users');
      setUsers(usersRes.data);

      const analyticsRes = await axios.get('/admin/analytics');
      setAnalytics(analyticsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleVerifyFarmer = async (userId) => {
    try {
      const res = await axios.put(`/admin/users/${userId}/verify`);
      alert(res.data.message);
      fetchAdminData();
    } catch (err) {
      console.error(err);
      alert("Failed to verify farmer");
    }
  };

  const handleSuspendUser = async (userId) => {
    if (window.confirm("Are you sure you want to suspend and delete this account?")) {
      try {
        const res = await axios.delete(`/admin/users/${userId}`);
        alert(res.data.message);
        fetchAdminData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) return <div className="text-center py-5">Loading Admin Panel details...</div>;

  return (
    <div className="container py-5 animate-fade-in">
      <h1 className="fw-bold mb-1 text-success">Admin Management Console</h1>
      <p className="text-muted mb-5">System administration, analytics, and user verification</p>

      {/* Global Metrics KPI Block */}
      {analytics && (
        <div className="row g-4 mb-5">
          <div className="col-md-3 col-sm-6">
            <div className="card glass-panel p-4 text-center border-0">
              <h6 className="text-muted small fw-bold">TOTAL REGISTERED USERS</h6>
              <h3 className="fw-bold text-success fs-2">{analytics.totalUsers}</h3>
            </div>
          </div>
          <div className="col-md-3 col-sm-6">
            <div className="card glass-panel p-4 text-center border-0">
              <h6 className="text-muted small fw-bold">REGISTERED FARMERS</h6>
              <h3 className="fw-bold text-success fs-2">{analytics.totalFarmers}</h3>
            </div>
          </div>
          <div className="col-md-3 col-sm-6">
            <div className="card glass-panel p-4 text-center border-0">
              <h6 className="text-muted small fw-bold">TOTAL TRANSACTIONS ORDERS</h6>
              <h3 className="fw-bold text-warning fs-2">{analytics.totalOrders}</h3>
            </div>
          </div>
          <div className="col-md-3 col-sm-6">
            <div className="card glass-panel p-4 text-center border-0">
              <h6 className="text-muted small fw-bold">PLATFORM GROSS REVENUE</h6>
              <h3 className="fw-bold text-primary fs-2">₹{analytics.totalRevenue.toFixed(2)}</h3>
            </div>
          </div>
        </div>
      )}

      {/* Users management table */}
      <div className="card border-0 p-4 shadow-sm bg-white rounded-4">
        <h4 className="fw-bold text-success mb-4">Platform User Accounts</h4>
        
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status / Verification</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge ${
                      u.role === 'ROLE_ADMIN' ? 'bg-dark' :
                      u.role === 'ROLE_FARMER' ? 'bg-success' : 'bg-primary'
                    }`}>
                      {u.role.replace("ROLE_", "")}
                    </span>
                  </td>
                  <td>
                    {u.role === 'ROLE_FARMER' ? (
                      u.isVerified ? (
                        <span className="badge bg-success bg-opacity-10 text-success fw-bold">✓ Verified</span>
                      ) : (
                        <span className="badge bg-warning bg-opacity-10 text-warning fw-bold">Pending Review</span>
                      )
                    ) : (
                      <span className="text-muted small">Auto-Approved</span>
                    )}
                  </td>
                  <td className="text-end">
                    {u.role === 'ROLE_FARMER' && !u.isVerified && (
                      <button className="btn btn-sm btn-success rounded-pill me-2 px-3 fw-bold" onClick={() => handleVerifyFarmer(u.id)}>
                        Approve Profile
                      </button>
                    )}
                    {u.role !== 'ROLE_ADMIN' && (
                      <button className="btn btn-sm btn-outline-danger rounded-pill px-3" onClick={() => handleSuspendUser(u.id)}>
                        Suspend Account
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
