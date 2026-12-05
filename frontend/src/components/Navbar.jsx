export default function Navbar({ activeView, onSwitchView, pendingCount, theme, onToggleTheme }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <span className="brand-mark">A</span>
          <div>
            <h1 className="brand-title">Atelier Desk</h1>
            <p className="brand-subtitle">Appointment &amp; Schedule Manager</p>
          </div>
        </div>

        <div className="header-controls">
          <nav className="role-switcher" aria-label="Workspace view">
            <button
              type="button"
              className={`role-btn ${activeView === "client" ? "active" : ""}`}
              onClick={() => onSwitchView("client")}
            >
              Client Booking
            </button>
            <button
              type="button"
              className={`role-btn ${activeView === "operator" ? "active" : ""}`}
              onClick={() => onSwitchView("operator")}
            >
              Operator Desk
              {pendingCount > 0 && <span className="badge-count">{pendingCount}</span>}
            </button>
          </nav>

          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>
        </div>
      </div>
    </header>
  );
}