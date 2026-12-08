import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api';
import ParcelCard from '../components/ParcelCard';

const FILTERS = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    async function loadParcels() {
      try {
        const res = await fetch(`${API_URL}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!res.ok) throw new Error();

        const data = await res.json();
        setParcels(data.parcels);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    loadParcels();
    // Runs once when the page opens (and again only if the token changes)
  }, [token]);

  // Filtering happens on the array we already have, no new API request
  const visibleParcels = filter === 'all' ? parcels : parcels.filter((p) => p.status === filter);

  async function handleCancel(trackingId) {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel || !window.confirm(`Cancel parcel ${trackingId}?`)) return;

    setActionError('');
    try {
      const res = await fetch(`${API_URL}/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // Replace only the updated parcel in state instead of fetching the whole list again
      setParcels((prev) => prev.map((p) => (p._id === data.parcel._id ? data.parcel : p)));
    } catch (err) {
      setActionError(err.message || 'Could not cancel the parcel');
    }
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Your shipments</p>
          <h1>My parcels</h1>
          {!loading && !error && <p>{parcels.length} parcel(s) booked so far</p>}
        </div>

        <label className="filter">
          Status
          <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)}>
            {FILTERS.map((f) => (
              <option key={f} value={f}>
                {f === 'all' ? 'All' : f}
              </option>
            ))}
          </select>
        </label>
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}

      {loading && (
        <div className="loading">
          <span className="spinner" /> Loading your parcels...
        </div>
      )}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && parcels.length === 0 && (
        <div className="card empty">
          <h3>No parcels yet</h3>
          <p>Book your first parcel and it will show up here.</p>
          <Link to="/book" className="btn">
            Book a parcel
          </Link>
        </div>
      )}

      {!loading && !error && parcels.length > 0 && visibleParcels.length === 0 && (
        <div className="card empty">
          <h3>Nothing here</h3>
          <p>No parcels with status "{filter}".</p>
        </div>
      )}

      <div className="parcel-grid">
        {visibleParcels.map((p) => (
          <ParcelCard
            key={p._id}
            trackingId={p.trackingId}
            destinationCity={p.destinationCity}
            weightKg={p.weightKg}
            serviceType={p.serviceType}
            status={p.status}
            charge={p.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}

export default MyParcelsPage;
