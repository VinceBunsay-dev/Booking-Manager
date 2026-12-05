import nodemailer from "nodemailer";

export async function sendBookingStatusEmail(booking) {
  console.log("Attempting email for booking:", booking?.id, booking?.status, booking?.client_email);

  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");

  if (!gmailUser || !gmailPass) {
    console.log("Skipping email: GMAIL_USER or GMAIL_APP_PASSWORD is missing");
    return;
  }

  if (!booking?.client_email) {
    console.log("Skipping email: missing client_email");
    return;
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: gmailUser,
      pass: gmailPass,
    },
  });

  const isConfirmed = String(booking.status).toLowerCase() === "confirmed";
  const subject = isConfirmed
    ? `Appointment Confirmed: ${booking.service_type}`
    : `Appointment Declined: ${booking.service_type}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
      <h2 style="color: ${isConfirmed ? "#15803d" : "#b91c1c"};">
        Booking ${isConfirmed ? "Confirmed" : "Declined"}
      </h2>
      <p>Hi <strong>${booking.client_name}</strong>,</p>
      <p>Your appointment request has been <strong>${booking.status}</strong>.</p>
      <ul>
        <li><strong>Service:</strong> ${booking.service_type}</li>
        <li><strong>Date:</strong> ${booking.booking_date}</li>
        <li><strong>Time:</strong> ${booking.time_slot}</li>
      </ul>
      ${booking.operator_notes ? `<p><strong>Operator Notes:</strong> ${booking.operator_notes}</p>` : ""}
      <p style="color: #6b7280; font-size: 13px;">Thank you for using Booking Desk.</p>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: `"Booking Desk" <${gmailUser}>`,
      to: booking.client_email,
      subject,
      html,
    });
    console.log("Email sent successfully:", info.messageId);
  } catch (err) {
    console.error("Failed to send booking status email:", err);
  }
}