import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { isMuted, toggleMute } from "../sound";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [muted, setMuted] = useState(isMuted());
  const [open, setOpen] = useState(false);
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setOpen(false);
    navigate("/login");
  };

  const close = () => setOpen(false);

  return (
    <nav className="navbar" key={location.pathname}>
      <button className="icon-btn menu-btn" onClick={() => setOpen(!open)}>
        {open ? "✕" : "☰"}
      </button>

      <div className={open ? "nav-links open" : "nav-links"}>
        <Link to="/events" onClick={close}>Events</Link>
        {token ? (
          <>
            {role === "student" && <Link to="/my-tickets" onClick={close}>My Tickets</Link>}
            {role === "organizer" && <Link to="/create-event" onClick={close}>Create Event</Link>}
            {role === "organizer" && <Link to="/scan" onClick={close}>Scan</Link>}
            <button className="btn-sm" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/" onClick={close}>Signup</Link>
            <Link to="/login" onClick={close}>Login</Link>
          </>
        )}
        <button className="icon-btn" onClick={() => setMuted(toggleMute())}>
          {muted ? "🔇" : "🔊"}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;