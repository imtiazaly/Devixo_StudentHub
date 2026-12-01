import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={closeSidebar} />
      )}

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <span>StudentHub</span>
          <button
            type="button"
            className="sidebar-close"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/" end onClick={closeSidebar}>
            Dashboard
          </NavLink>
          <NavLink to="/students" end onClick={closeSidebar}>
            Students
          </NavLink>
          {isAdmin && (
            <NavLink to="/students/new" onClick={closeSidebar}>
              Add Student
            </NavLink>
          )}
        </nav>
      </aside>

      <div className="app-main">
        <header className="navbar">
          <button
            type="button"
            className="menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            ☰
          </button>

          <div className="navbar-user">
            <span className="user-name">{user?.name}</span>
            <span className={`badge badge-role-${user?.role}`}>
              {user?.role}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
