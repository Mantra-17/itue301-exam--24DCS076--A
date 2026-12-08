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
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          swiftparcel<span className="brand-dot">.</span>
        </Link>

        {token && (
          <nav className="nav-links">
            {role === 'customer' && (
              <>
                <NavLink to="/book">Book Parcel</NavLink>
                <NavLink to="/my-parcels">My Parcels</NavLink>
              </>
            )}
            {role === 'admin' && <NavLink to="/admin">Admin Panel</NavLink>}
            {(role === 'agent' || role === 'admin') && <NavLink to="/agent">Agent Panel</NavLink>}
          </nav>
        )}

        {token && (
          <div className="nav-user">
            <span className="nav-name">
              {customer?.name} <small>({role})</small>
            </span>
            <button className="btn btn-outline btn-sm" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default NavBar;
