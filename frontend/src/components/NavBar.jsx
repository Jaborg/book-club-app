import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // Close drawer on route change
  useEffect(() => { setOpen(false) }, [location]);

  const handleLogout = () => {
    signOut();
    navigate("/");
  };

  const navLinks = (
    <>
      <Link to="/groups">Groups</Link>
      <Link to="/books">Books</Link>
      <Link to="/members">Members</Link>
    </>
  );

  const authLinks = user ? (
    <>
      {user.is_admin && <span className="badge badge-accent" style={{ marginLeft: "0.4rem" }}>Admin</span>}
      <span style={{ color: "var(--muted)", fontSize: "0.85rem", marginLeft: "0.5rem" }}>{user.name}</span>
      <button onClick={handleLogout} className="btn btn-ghost btn-sm" style={{ marginLeft: "0.5rem" }}>
        Sign out
      </button>
    </>
  ) : (
    <>
      <Link to="/login">Sign in</Link>
      <Link to="/register" className="btn btn-primary btn-sm" style={{ marginLeft: "0.4rem" }}>
        Join
      </Link>
    </>
  );

  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          <Link to="/" className="brand">
            <span className="brand-icon">📚</span>
            <span>FatDogReads</span>
          </Link>

          <div className="nav-links" role="navigation" aria-label="Primary">
            {navLinks}
            <div style={{ display: "flex", alignItems: "center", marginLeft: "0.6rem", borderLeft: "1px solid var(--border)", paddingLeft: "0.8rem" }}>
              {authLinks}
            </div>
          </div>

          <button
            className="hamburger"
            aria-label="Toggle menu"
            onClick={() => setOpen((p) => !p)}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      <div className={`nav-drawer${open ? " open" : ""}`} role="navigation" aria-label="Mobile">
        {navLinks}
        <div className="divider" style={{ margin: "0.5rem 0" }} />
        {user ? (
          <>
            <span style={{ color: "var(--muted)", fontSize: "0.9rem", padding: "0.4rem 0.5rem" }}>
              {user.name} {user.is_admin && <span className="badge badge-accent">Admin</span>}
            </span>
            <button onClick={handleLogout}>Sign out</button>
          </>
        ) : (
          <>
            <Link to="/login">Sign in</Link>
            <Link to="/register">Create account</Link>
          </>
        )}
      </div>
    </>
  );
}