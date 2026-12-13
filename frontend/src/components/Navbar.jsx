import { NavLink, Link, useNavigate } from "react-router-dom";
import { LogOut, Ticket } from "lucide-react";

function Navbar() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="nav-content">
        <Link to="/events" className="brand">
          <span className="brand-icon">
            <Ticket size={24} />
          </span>
          gather<span className="gold">.</span>
        </Link>
        <NavLink to="/dashboard">Dashboard</NavLink>
        <nav className="nav-links">
          <NavLink to="/events">Explore</NavLink>

          <NavLink to="/bookings">My Bookings</NavLink>

          {user?.role === "admin" && (
            <NavLink to="/admin">Manage Events</NavLink>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <div className="avatar">{user?.name?.charAt(0).toUpperCase()}</div>

          <div className="hidden sm:block">
            <p className="font-semibold text-sm">{user?.name}</p>

            <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
          </div>

          <button
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="logout-btn"
          >
            <LogOut size={19} />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
