import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL, homeFor } from '../api';
import HeroIllustration from '../components/HeroIllustration';

function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  // The tab lives in the URL (/?mode=register) so the NavBar buttons can open either tab
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (token) {
    return <Navigate to={homeFor(role)} replace />;
  }

  async function loginRequest() {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    login(data.token, data.customer);
    navigate(homeFor(data.customer.role));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        const body = { name, email, password };
        if (phone) body.phone = phone;

        const res = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.errors ? data.errors.join(', ') : data.message);
      }

      // After registering we log the user in straight away
      await loginRequest();
    } catch (err) {
      setError(err.message || 'Could not reach the server');
      setSubmitting(false);
    }
  }

  function switchMode(next) {
    setSearchParams(next === 'register' ? { mode: 'register' } : {});
    setError('');
  }

  return (
    <div className="container login-layout">
      <section className="hero">
        <p className="eyebrow">Delivering across Gujarat</p>
        <h1>
          Send anything.
          <br />
          <span>Track every step.</span>
        </h1>
        <p className="hero-text">
          Book a parcel from your nearest SwiftParcel hub in under a minute and follow it from pickup to your
          doorstep.
        </p>

        <div className="card login-card">
          <div className="tabs">
            <button className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>
              Log in
            </button>
            <button className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>
              Create account
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="field-row">
                <div className="field">
                  <label htmlFor="name">Full name</label>
                  <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="field">
                  <label htmlFor="phone">Phone (optional)</label>
                  <input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10 digits"
                    maxLength={10}
                  />
                </div>
              </div>
            )}

            <div className="field-row">
              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
            </div>

            <button className="btn btn-dark btn-block" type="submit" disabled={submitting}>
              {submitting ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}
              {!submitting && <span className="btn-arrow">→</span>}
            </button>
          </form>

          {mode === 'login' && <p className="hint">Delivery agent or admin? Use the account given to you.</p>}
        </div>
      </section>

      <section className="hero-visual">
        <HeroIllustration />
        <div className="hero-stats">
          <div>
            <strong>₹50</strong>
            <span>Base fare</span>
          </div>
          <div>
            <strong>30 kg</strong>
            <span>Max parcel weight</span>
          </div>
          <div>
            <strong>2</strong>
            <span>Service types</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
