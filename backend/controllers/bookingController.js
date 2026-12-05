import pool from "../config/db.js";
import { sendBookingStatusEmail } from "../utils/mailer.js";

const VALID_STATUSES = ["pending", "confirmed", "declined", "completed"];

// GET /api/bookings?date=YYYY-MM-DD&status=pending&search=john
export const getBookings = async (req, res) => {
  try {
    const { date, status, search } = req.query;
    const conditions = [];
    const params = [];

    if (date) {
      conditions.push("booking_date = ?");
      params.push(date);
    }

    if (status && status !== "all") {
      conditions.push("status = ?");
      params.push(status);
    }

    if (search && search.trim() !== "") {
      conditions.push("(client_name LIKE ? OR client_email LIKE ? OR service_type LIKE ?)");
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await pool.query(
      `SELECT * FROM bookings ${whereClause} ORDER BY booking_date ASC, time_slot ASC, created_at DESC`,
      params
    );

    res.json(rows);
  } catch (err) {
    console.error("Error fetching bookings:", err);
    res.status(500).json({ message: "Failed to fetch bookings." });
  }
};

// POST /api/bookings
export const createBooking = async (req, res) => {
  try {
    const { client_name, client_email, service_type, booking_date, time_slot, notes } = req.body;

    if (!client_name || !client_email || !service_type || !booking_date || !time_slot) {
      return res.status(400).json({ message: "All required fields must be filled out." });
    }

    // Prevent double-booking on active (pending or confirmed) slots
    const [existing] = await pool.query(
      `SELECT id FROM bookings 
       WHERE booking_date = ? AND time_slot = ? AND status IN ('pending', 'confirmed')`,
      [booking_date, time_slot]
    );

    if (existing.length > 0) {
      return res.status(409).json({ message: "This time slot is already booked for the selected date." });
    }

    const [result] = await pool.query(
      `INSERT INTO bookings (client_name, client_email, service_type, booking_date, time_slot, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [client_name.trim(), client_email.trim(), service_type, booking_date, time_slot, notes || ""]
    );

    const [created] = await pool.query("SELECT * FROM bookings WHERE id = ?", [result.insertId]);
    res.status(201).json(created[0]);
  } catch (err) {
    console.error("Error creating booking:", err);
    res.status(500).json({ message: "Failed to create booking." });
  }
};

// PATCH /api/bookings/:id
export const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, booking_date, time_slot, operator_notes } = req.body;

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid booking status." });
    }

    const updates = [];
    const params = [];

    if (status !== undefined) {
      updates.push("status = ?");
      params.push(status);
    }
    if (booking_date !== undefined) {
      updates.push("booking_date = ?");
      params.push(booking_date);
    }
    if (time_slot !== undefined) {
      updates.push("time_slot = ?");
      params.push(time_slot);
    }
    if (operator_notes !== undefined) {
      updates.push("operator_notes = ?");
      params.push(operator_notes);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: "No valid fields provided to update." });
    }

    params.push(id);
    const [result] = await pool.query(`UPDATE bookings SET ${updates.join(", ")} WHERE id = ?`, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Booking not found." });
    }

    const [updated] = await pool.query("SELECT * FROM bookings WHERE id = ?", [id]);
    const bookingRecord = updated[0];

    // Send email only when status is explicitly changed to confirmed or declined
    if (
      status !== undefined &&
      bookingRecord &&
      (bookingRecord.status === "confirmed" || bookingRecord.status === "declined")
    ) {
      sendBookingStatusEmail(bookingRecord).catch((err) => {
        console.error("Failed to send booking status email:", err.message);
      });
    }

    res.json(bookingRecord);
  } catch (err) {
    console.error("Error updating booking:", err);
    res.status(500).json({ message: "Failed to update booking." });
  }
};

// DELETE /api/bookings/:id
export const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query("DELETE FROM bookings WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Booking not found." });
    }

    res.json({ message: "Booking deleted successfully." });
  } catch (err) {
    console.error("Error deleting booking:", err);
    res.status(500).json({ message: "Failed to delete booking." });
  }
};