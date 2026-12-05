import { useState } from "react";
import { deleteBooking, updateBooking } from "../api/bookingApi";

export default function OperatorDashboardView({ bookings, loading, onRefresh }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [noteDrafts, setNoteDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);

  const counts = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    completed: bookings.filter((b) => b.status === "completed").length,
  };

  const filtered = bookings.filter((b) => {
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.client_name.toLowerCase().includes(q) ||
      b.client_email.toLowerCase().includes(q) ||
      b.service_type.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  async function handleStatusChange(id, newStatus) {
    setBusyId(id);
    try {
      await updateBooking(id, { status: newStatus });
      await onRefresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveNote(booking) {
    const draft = noteDrafts[booking.id] ?? booking.operator_notes ?? "";
    setBusyId(booking.id);
    try {
      await updateBooking(booking.id, { operator_notes: draft });
      await onRefresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Remove this booking entry permanently?")) return;
    setBusyId(id);
    try {
      await deleteBooking(id);
      await onRefresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="view-shell">
      <div className="section-intro">
        <span className="eyebrow">Operator Workspace</span>
        <h2>Incoming Requests &amp; Schedule</h2>
        <p>Review client requests, confirm or decline time slots, and keep internal notes.</p>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-label">Total Requests</span>
          <strong className="stat-value">{counts.total}</strong>
        </div>
        <div className="stat-card accent-amber">
          <span className="stat-label">Pending Review</span>
          <strong className="stat-value">{counts.pending}</strong>
        </div>
        <div className="stat-card accent-green">
          <span className="stat-label">Confirmed</span>
          <strong className="stat-value">{counts.confirmed}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Completed</span>
          <strong className="stat-value">{counts.completed}</strong>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="filter-pills">
            {["all", "pending", "confirmed", "completed", "declined"].map((st) => (
              <button
                key={st}
                type="button"
                className={`pill-btn ${statusFilter === st ? "active" : ""}`}
                onClick={() => setStatusFilter(st)}
              >
                {st.charAt(0).toUpperCase() + st.slice(1)}
              </button>
            ))}
          </div>

          <input
            type="search"
            className="search-input"
            placeholder="Search client, email, or service..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="empty-state">Loading schedule...</p>
        ) : filtered.length === 0 ? (
          <p className="empty-state">No bookings match your current filter.</p>
        ) : (
          <div className="table-wrap">
            <table className="bookings-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Service &amp; Slot</th>
                  <th>Status</th>
                  <th>Internal Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => {
                  const noteValue =
                    noteDrafts[b.id] !== undefined ? noteDrafts[b.id] : b.operator_notes || "";
                  return (
                    <tr key={b.id}>
                      <td>
                        <strong>{b.client_name}</strong>
                        <div className="muted-small">{b.client_email}</div>
                        {b.notes && <p className="client-note">“{b.notes}”</p>}
                      </td>
                      <td>
                        <div>{b.service_type}</div>
                        <div className="muted-small">
                          {String(b.booking_date).slice(0, 10)} • {b.time_slot}
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge status-${b.status}`}>{b.status}</span>
                      </td>
                      <td>
                        <div className="note-editor">
                          <input
                            type="text"
                            placeholder="Add internal note..."
                            value={noteValue}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({ ...prev, [b.id]: e.target.value }))
                            }
                          />
                          <button
                            type="button"
                            className="btn-small"
                            disabled={busyId === b.id}
                            onClick={() => handleSaveNote(b)}
                          >
                            Save
                          </button>
                        </div>
                      </td>
                      <td>
                        <div className="action-group">
                          {b.status === "pending" && (
                            <>
                              <button
                                type="button"
                                className="btn-small btn-confirm"
                                disabled={busyId === b.id}
                                onClick={() => handleStatusChange(b.id, "confirmed")}
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                className="btn-small btn-decline"
                                disabled={busyId === b.id}
                                onClick={() => handleStatusChange(b.id, "declined")}
                              >
                                Decline
                              </button>
                            </>
                          )}
                          {b.status === "confirmed" && (
                            <button
                              type="button"
                              className="btn-small btn-complete"
                              disabled={busyId === b.id}
                              onClick={() => handleStatusChange(b.id, "completed")}
                            >
                              Complete
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn-small btn-delete"
                            disabled={busyId === b.id}
                            onClick={() => handleDelete(b.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}