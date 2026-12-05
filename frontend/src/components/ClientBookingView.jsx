import { useEffect, useState } from "react";
import { SERVICES, TIME_SLOTS } from "../constants/bookingConfig";
import { createBooking, fetchBookings } from "../api/bookingApi";

function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split("T")[0];
}

export default function ClientBookingView({ onBookingCreated }) {
  const [selectedService, setSelectedService] = useState(SERVICES[0].title);
  const [bookingDate, setBookingDate] = useState(getTodayISO());
  const [timeSlot, setTimeSlot] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [takenSlots, setTakenSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function loadSlots() {
      setLoadingSlots(true);
      try {
        const list = await fetchBookings({ date: bookingDate });
        if (!ignore) {
          const active = list
            .filter((b) => b.status === "pending" || b.status === "confirmed")
            .map((b) => b.time_slot);
          setTakenSlots(active);
          if (active.includes(timeSlot)) setTimeSlot("");
        }
      } catch {
        if (!ignore) setTakenSlots([]);
      } finally {
        if (!ignore) setLoadingSlots(false);
      }
    }
    loadSlots();
    return () => {
      ignore = true;
    };
  }, [bookingDate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!timeSlot) {
      setError("Please select an available time slot.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createBooking({
        client_name: clientName,
        client_email: clientEmail,
        service_type: selectedService,
        booking_date: bookingDate,
        time_slot: timeSlot,
        notes,
      });
      setConfirmation(created);
      setTakenSlots((prev) => [...prev, timeSlot]);
      setTimeSlot("");
      setClientName("");
      setClientEmail("");
      setNotes("");
      onBookingCreated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="view-shell">
      <div className="section-intro">
        <span className="eyebrow">Client Portal</span>
        <h2>Schedule an Appointment</h2>
        <p>Select a service, choose an open time slot, and submit your request for confirmation.</p>
      </div>

      {confirmation && (
        <div className="notice success" role="status">
          <div>
            <strong>Request Submitted (Pending Confirmation)</strong>
            <p>
              Reference #{confirmation.id} — {confirmation.service_type} on{" "}
              {String(confirmation.booking_date).slice(0, 10)} at {confirmation.time_slot}.
            </p>
          </div>
          <button type="button" className="btn-ghost" onClick={() => setConfirmation(null)}>
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="notice error" role="alert">
          <span>{error}</span>
        </div>
      )}

      <form className="booking-grid" onSubmit={handleSubmit}>
        <div className="card">
          <h3 className="card-heading">1. Select Service &amp; Schedule</h3>

          <div className="service-list">
            {SERVICES.map((srv) => (
              <button
                key={srv.id}
                type="button"
                className={`service-item ${selectedService === srv.title ? "selected" : ""}`}
                onClick={() => setSelectedService(srv.title)}
              >
                <div className="service-top">
                  <span className="service-name">{srv.title}</span>
                  <span className="service-duration">{srv.duration}</span>
                </div>
                <p className="service-desc">{srv.description}</p>
              </button>
            ))}
          </div>

          <div className="field-group">
            <label htmlFor="booking-date">Preferred Date</label>
            <input
              id="booking-date"
              type="date"
              min={getTodayISO()}
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <div className="label-row">
              <label>Available Time Slots</label>
              {loadingSlots && <span className="muted-small">Checking availability...</span>}
            </div>
            <div className="slot-grid">
              {TIME_SLOTS.map((slot) => {
                const isTaken = takenSlots.includes(slot);
                const isSelected = timeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isTaken}
                    className={`slot-btn ${isSelected ? "selected" : ""} ${isTaken ? "taken" : ""}`}
                    onClick={() => setTimeSlot(slot)}
                  >
                    <span>{slot}</span>
                    <small>{isTaken ? "Booked" : "Open"}</small>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="card-heading">2. Your Contact Details</h3>

          <div className="field-group">
            <label htmlFor="client-name">Full Name *</label>
            <input
              id="client-name"
              type="text"
              placeholder="e.g., Clara Reyes"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="client-email">Email Address *</label>
            <input
              id="client-email"
              type="email"
              placeholder="clara@example.com"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="client-notes">Agenda or Notes (Optional)</label>
            <textarea
              id="client-notes"
              rows="4"
              placeholder="Share context or topics you would like to cover..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="summary-box">
            <div>
              <span className="muted-small">Selected Summary</span>
              <p className="summary-line">
                {selectedService} • {bookingDate} {timeSlot ? `at ${timeSlot}` : "(Pick a slot)"}
              </p>
            </div>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Submitting..." : "Request Appointment"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}