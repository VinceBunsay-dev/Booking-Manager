import { useCallback, useEffect, useState } from "react";
import { fetchBookings } from "./api/bookingApi";
import MotionBackground from "./components/MotionBackground";
import Navbar from "./components/Navbar";
import ClientBookingView from "./components/ClientBookingView";
import OperatorDashboardView from "./components/OperatorDashboardView";
import "./App.css";

function getInitialTheme() {
  const saved = localStorage.getItem("atelier_theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function App() {
  const [activeView, setActiveView] = useState("client");
  const [theme, setTheme] = useState(getInitialTheme);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    localStorage.setItem("atelier_theme", theme);
  }, [theme]);

  const loadAllBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchBookings();
      setBookings(data);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllBookings();
  }, [loadAllBookings]);

  const pendingCount = bookings.filter((b) => b.status === "pending").length;

  function handleToggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  return (
    <div className="app-root" data-theme={theme}>
      <MotionBackground />
      <Navbar
        activeView={activeView}
        onSwitchView={setActiveView}
        pendingCount={pendingCount}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />
      <main className="main-container">
        {activeView === "client" ? (
          <ClientBookingView onBookingCreated={loadAllBookings} />
        ) : (
          <OperatorDashboardView
            bookings={bookings}
            loading={loading}
            onRefresh={loadAllBookings}
          />
        )}
      </main>
    </div>
  );
}