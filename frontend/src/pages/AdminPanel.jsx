import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api';

const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};
const ROLES = ['customer', 'agent', 'admin'];

function AdminPanel() {
  const { token, customer, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [hubName, setHubName] = useState('');
  const [hubCity, setHubCity] = useState('');
  const [hubPincode, setHubPincode] = useState('');

  // Sends the token, handles 401 and turns error responses into thrown errors
  async function request(path, method = 'GET', body) {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401) {
      logout();
      navigate('/');
      throw new Error('Session expired');
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.errors ? data.errors.join(', ') : data.message);
    return data;
  }

  async function loadStats() {
    const data = await request('/admin/stats');
    setStats(data.stats);
  }

  useEffect(() => {
    Promise.all([request('/admin/stats'), request('/admin/users')])
      .then(([statsData, usersData]) => {
        setStats(statsData.stats);
        setUsers(usersData.users);
      })
      .catch((err) => setError(err.message || 'Unable to load admin data'))
      .finally(() => setLoading(false));
  }, [token]);

  async function changeRole(userId, role) {
    setError('');
    setMessage('');
    try {
      const data = await request(`/admin/users/${userId}/role`, 'PATCH', { role });
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      setMessage(`${data.user.name} is now ${data.user.role}`);
      await loadStats();
    } catch (err) {
      setError(err.message);
    }
  }

  async function addHub(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const data = await request('/hubs', 'POST', { name: hubName, city: hubCity, pincode: hubPincode });
      setMessage(`Hub "${data.hub.name}" added`);
      setHubName('');
      setHubCity('');
      setHubPincode('');
      await loadStats();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Administrator</p>
          <h1>Admin panel</h1>
          <p>Overview of the whole network, user roles and hubs.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {loading ? (
        <div className="loading">
          <span className="spinner" /> Loading admin data...
        </div>
      ) : (
        <>
          {stats && (
            <section className="section">
              <div className="stat-grid">
                <div className="card stat">
                  <p className="label">Total parcels</p>
                  <p className="stat-value">{stats.totalParcels}</p>
                </div>
                <div className="card stat">
                  <p className="label">Revenue (excl. cancelled)</p>
                  <p className="stat-value">₹{stats.revenue}</p>
                </div>
                <div className="card stat">
                  <p className="label">Users</p>
                  <p className="stat-value">{users.length}</p>
                  <p className="muted">
                    {stats.usersByRole.customer || 0} customers · {stats.usersByRole.agent || 0} agents ·{' '}
                    {stats.usersByRole.admin || 0} admins
                  </p>
                </div>
                <div className="card stat">
                  <p className="label">Hubs operational</p>
                  <p className="stat-value">
                    {stats.hubs.operational}/{stats.hubs.total}
                  </p>
                </div>
              </div>

              <div className="status-counts">
                {Object.keys(STATUS_COLORS).map((status) => (
                  <span key={status} className={`pill pill-${STATUS_COLORS[status]}`}>
                    {status}: {stats.parcelsByStatus[status] || 0}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section className="section">
            <div className="section-title">
              <h2>Users and roles</h2>
              <span>New accounts are always customers. Promote them here.</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Joined</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const isMe = u._id === customer?.id;
                    return (
                      <tr key={u._id}>
                        <td>
                          <strong>{u.name}</strong> {isMe && <span className="muted">(you)</span>}
                        </td>
                        <td>{u.email}</td>
                        <td>{u.phone || '-'}</td>
                        <td>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                        <td>
                          <select
                            className="select select-sm"
                            value={u.role}
                            disabled={isMe}
                            onChange={(e) => changeRole(u._id, e.target.value)}
                          >
                            {ROLES.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="section">
            <div className="section-title">
              <h2>Add a hub</h2>
              <span>Open or close existing hubs from the Agent panel.</span>
            </div>
            <form className="card hub-form" onSubmit={addHub}>
              <div className="field">
                <label htmlFor="hubName">Hub name</label>
                <input id="hubName" value={hubName} onChange={(e) => setHubName(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="hubCity">City</label>
                <input id="hubCity" value={hubCity} onChange={(e) => setHubCity(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="hubPincode">Pincode</label>
                <input
                  id="hubPincode"
                  value={hubPincode}
                  onChange={(e) => setHubPincode(e.target.value)}
                  placeholder="6 digits"
                  maxLength={6}
                  required
                />
              </div>
              <button className="btn" type="submit">
                Add hub
              </button>
            </form>
          </section>
        </>
      )}
    </div>
  );
}

export default AdminPanel;
