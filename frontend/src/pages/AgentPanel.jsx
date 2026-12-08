import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Small helper so every request sends the token and handles 401 the same way
  async function request(path, method = 'GET') {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      logout();
      navigate('/');
      throw new Error('Session expired');
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  }

  useEffect(() => {
    Promise.all([request('/hubs'), request('/parcels')])
      .then(([hubData, parcelData]) => {
        setHubs(hubData.hubs);
        setParcels(parcelData.parcels);
      })
      .catch((err) => setError(err.message || 'Unable to load agent data'))
      .finally(() => setLoading(false));
  }, [token]);

  async function toggleHub(id) {
    setError('');
    try {
      const data = await request(`/hubs/${id}`, 'PATCH');
      setHubs((prev) => prev.map((h) => (h._id === id ? data.hub : h)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function moveToNext(id) {
    setError('');
    try {
      const data = await request(`/parcels/${id}/status`, 'PATCH');
      // Keep the populated hub/customer from the list, only update the status
      setParcels((prev) => prev.map((p) => (p._id === id ? { ...p, status: data.parcel.status } : p)));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Delivery agent</p>
          <h1>Agent panel</h1>
          <p>Move parcels along their route and open or close hubs.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading">
          <span className="spinner" /> Loading agent data...
        </div>
      ) : (
        <>
          <section className="section">
            <div className="section-title">
              <h2>Parcel status updates</h2>
              <span>{parcels.length} recent parcels</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tracking ID</th>
                    <th>Customer</th>
                    <th>Route</th>
                    <th>Weight</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {parcels.length === 0 && (
                    <tr>
                      <td colSpan="6" className="muted">
                        No parcels booked yet.
                      </td>
                    </tr>
                  )}
                  {parcels.map((p) => {
                    const next = FLOW[FLOW.indexOf(p.status) + 1];
                    const canMove = FLOW.includes(p.status) && next;
                    return (
                      <tr key={p._id}>
                        <td>
                          <strong>{p.trackingId}</strong>
                        </td>
                        <td>{p.customerId?.name || '-'}</td>
                        <td>
                          {p.originHubId?.city || '-'} → {p.destinationCity}
                        </td>
                        <td>
                          {p.weightKg} kg {p.serviceType === 'express' && <span className="tag-express">EXPRESS</span>}
                        </td>
                        <td>
                          <span className={`pill pill-${STATUS_COLORS[p.status]}`}>{p.status}</span>
                        </td>
                        <td>
                          {canMove ? (
                            <button className="btn btn-sm" onClick={() => moveToNext(p._id)}>
                              Mark {next}
                            </button>
                          ) : (
                            <span className="muted">No action</span>
                          )}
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
              <h2>Hubs</h2>
              <span>{hubs.filter((h) => h.isOperational).length} of {hubs.length} operational</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Hub</th>
                    <th>City</th>
                    <th>Pincode</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {hubs.map((h) => (
                    <tr key={h._id}>
                      <td>
                        <strong>{h.name}</strong>
                      </td>
                      <td>{h.city}</td>
                      <td>{h.pincode}</td>
                      <td>
                        <span className={`pill ${h.isOperational ? 'pill-green' : 'pill-grey'}`}>
                          {h.isOperational ? 'operational' : 'closed'}
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-outline btn-sm" onClick={() => toggleHub(h._id)}>
                          {h.isOperational ? 'Close hub' : 'Open hub'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default AgentPanel;
