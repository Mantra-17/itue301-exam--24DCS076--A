import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL, estimateCharge } from '../api';

function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedId, setBookedId] = useState('');

  // Derived during render, not stored in state
  const estimate = estimateCharge(weightKg, serviceType);

  useEffect(() => {
    fetch(`${API_URL}/hubs`)
      .then((res) => res.json())
      .then((data) => setHubs(data.hubs || []))
      .catch(() => setError('Could not load hubs. Is the server running?'));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.errors ? data.errors.join(', ') : data.message);
      }

      setBookedId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (err) {
      setError(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">New shipment</p>
          <h1>Book a parcel</h1>
          <p>Choose a pickup hub, tell us where it is going and we will handle the rest.</p>
        </div>
      </div>

      <div className="book-layout">
        <form className="card" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="field">
            <label htmlFor="hub">Origin hub</label>
            <select id="hub" value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
              <option value="">Select a hub</option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                  {`${hub.name}, ${hub.city}${hub.isOperational ? '' : ' (closed)'}`}
                </option>
              ))}
            </select>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="city">Destination city</label>
              <input
                id="city"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Mumbai"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="weight">Weight (kg)</label>
              <input
                id="weight"
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="0.1 to 30"
                required
              />
            </div>
          </div>

          <div className="field">
            <label>Service type</label>
          </div>
          <div className="service-options">
            <label className={`service-option ${serviceType === 'standard' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="serviceType"
                value="standard"
                checked={serviceType === 'standard'}
                onChange={(e) => setServiceType(e.target.value)}
              />
              <span>
                <strong>Standard</strong>
                <small>3 to 5 working days</small>
              </span>
            </label>
            <label className={`service-option ${serviceType === 'express' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="serviceType"
                value="express"
                checked={serviceType === 'express'}
                onChange={(e) => setServiceType(e.target.value)}
              />
              <span>
                <strong>Express</strong>
                <small>1 to 2 working days, 1.5x fare</small>
              </span>
            </label>
          </div>

          <button className="btn btn-block" type="submit" disabled={submitting}>
            {submitting ? 'Booking...' : 'Book parcel'}
          </button>
        </form>

        <aside className="card summary">
          <h3>Price summary</h3>
          <p className="estimate">
            <small>Estimated charge:</small> ₹{estimate}
          </p>
          <ul className="breakdown">
            <li>
              <span>Base fare</span>
              <span>₹50</span>
            </li>
            <li>
              <span>Weight ({Number(weightKg) || 0} kg × ₹20)</span>
              <span>₹{Math.round(20 * (Number(weightKg) || 0))}</span>
            </li>
            <li>
              <span>Express multiplier</span>
              <span>{serviceType === 'express' ? '× 1.5' : 'None'}</span>
            </li>
          </ul>

          {bookedId && (
            <div className="booked-box">
              <p>Parcel booked successfully. Your tracking ID:</p>
              <p className="tracking-id">{bookedId}</p>
              <Link to="/my-parcels">View in My Parcels</Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default BookParcelPage;
