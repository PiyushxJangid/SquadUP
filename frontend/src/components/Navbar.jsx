import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => {
    if (path === '/profile') {
      return location.pathname.startsWith('/profile') ? 'active' : '';
    }
    return location.pathname === path ? 'active' : '';
  };

  return (
    <header className="navbar">
      <div className="container">
        <div className="navbar-content">
          <div className="navbar-logo">
            <Link to="/">
              <h1>SquadUp</h1>
            </Link>
          </div>
          <nav className="navbar-menu" id="navbar-menu">
            <ul>
              <li>
                <Link to="/" className={isActive('/')}>
                  Home
                </Link>
              </li>
              <li>
                <Link to="/projects" className={isActive('/projects')}>
                  Projects
                </Link>
              </li>
              {isAuthenticated && user && (
                <>
                  <li>
                    <Link to="/dashboard" className={isActive('/dashboard')}>
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link to="/messages" className={isActive('/messages')}>
                      Messages
                    </Link>
                  </li>
                  <li>
                    <Link to={`/profile/${user._id}`} className={isActive('/profile')}>
                      Profile
                    </Link>
                  </li>
                  {user.role === 'admin' && (
                    <li>
                      <Link to="/admin" className={isActive('/admin')}>
                        Admin
                      </Link>
                    </li>
                  )}
                </>
              )}
            </ul>
          </nav>
          <div className="navbar-actions">
            {isAuthenticated ? (
              <>
                <span style={{ marginRight: '1rem', color: '#6c757d' }}>Welcome, {user?.name}</span>
                <button className="btn btn-outline" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

