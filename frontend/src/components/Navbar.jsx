import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const userInitial = user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <nav className="navbar">
      <Link to={isAuthenticated ? "/dashboard" : "/"} className="navbar-brand">
        <span className="navbar-brand-logo">TruthLens</span>
        <span className="navbar-brand-text">AI</span>
      </Link>

      {isAuthenticated ? (
        <>
          <div className="navbar-links">
            <Link to="/dashboard" className="navbar-link">Dashboard</Link>
            <Link to="/evaluate" className="navbar-link">Evaluate</Link>
            <Link to="/history" className="navbar-link">History</Link>
            <Link to="/analytics" className="navbar-link">Analytics</Link>
          </div>

          <div className="navbar-right">
            <div className="navbar-user">
              <div className="navbar-avatar">{userInitial}</div>
              <div className="navbar-user-info">
                <span className="navbar-user-name">{user?.name}</span>
                <span className="navbar-user-email">{user?.email}</span>
              </div>
            </div>
            <button className="navbar-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </>
      ) : (
        <div className="navbar-right" style={{ border: 'none', padding: 0 }}>
          <Link to="/login" className="btn btn-outline btn-sm" style={{ textTransform: 'uppercase', fontSize: '12px' }}>
            Login
          </Link>
          <Link to="/register" className="btn btn-primary btn-sm" style={{ textTransform: 'uppercase', fontSize: '12px' }}>
            Sign Up
          </Link>
        </div>
      )}
    </nav>
  );
}