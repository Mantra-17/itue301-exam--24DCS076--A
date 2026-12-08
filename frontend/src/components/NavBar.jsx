import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container">
        <div className="navbar-inner">
          <Link to="/" className="brand">
            swiftparcel<span className="brand-dot">.</span>
          </Link>

          {token && (
            <nav className="nav-links">
              {role === 'customer' && (
                <>
                  <NavLink to="/my-parcels">My Parcels</NavLink>
                  <NavLink to="/book">Book Parcel</NavLink>
                </>
              )}
              {role === 'admin' && <NavLink to="/admin">Admin Panel</NavLink>}
              {(role === 'agent' || role === 'admin') && <NavLink to="/agent">Agent Panel</NavLink>}
            </nav>
          )}

          <div className="nav-actions">
            {/* Logged out: buttons open the matching tab on the login page */}
            {!token && (
              <>
                <Link to="/" className="btn btn-ghost btn-sm">
                  Log in
                </Link>
                <Link to="/?mode=register" className="btn btn-dark btn-sm">
                  Get started <span className="btn-arrow">→</span>
                </Link>
              </>
            )}

            {token && (
              <>
                <div className="nav-user">
                  <span className="avatar">{customer?.name?.charAt(0).toUpperCase()}</span>
                  <span className="nav-name">
                    {customer?.name}
                    <small>{role}</small>
                  </span>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                  Log out
                </button>
                {role === 'customer' && (
                  <Link to="/book" className="btn btn-dark btn-sm nav-cta">
                    Ship now <span className="btn-arrow">→</span>
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default NavBar;
