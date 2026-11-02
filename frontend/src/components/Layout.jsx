import { NavLink, Outlet, useNavigate } from "react-router-dom";

export default function Layout() {
  const navigate = useNavigate();
  const admin = localStorage.getItem("admin") || "Admin";

  const logout = () => {
    localStorage.removeItem("admin");
    navigate("/login", { replace: true });
  };

  return (
    <div className="app">
      <nav className="sidebar">
        <h2>AI Attendance</h2>

        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/students">Students</NavLink>
        <NavLink to="/register">Register Student</NavLink>
        <NavLink to="/mark-attendance">Mark Attendance</NavLink>
        <NavLink to="/attendance">Attendance Report</NavLink>

        <div className="spacer" />

        <small>Logged in as {admin}</small>

        <button
          type="button"
          className="btn danger"
          onClick={logout}
        >
          Logout
        </button>
      </nav>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}