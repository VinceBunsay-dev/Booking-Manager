export async function sendBookingStatusEmail(booking) {
  console.log(
    "Attempting email via Vercel Gmail Relay for booking:",
    booking?.id,
    booking?.status,
    booking?.client_email
  );

  const relayUrl = process.env.EMAIL_RELAY_URL?.trim();
  const relaySecret = process.env.EMAIL_RELAY_SECRET?.trim();

  if (!relayUrl || !relaySecret) {
    console.log("Skipping email: EMAIL_RELAY_URL or EMAIL_RELAY_SECRET is missing");
    return;
  }

  if (!booking?.client_email) {
    console.log("Skipping email: missing client_email");
    return;
  }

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
    const response = await fetch(relayUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-relay-secret": relaySecret,
      },
      body: JSON.stringify({
        to: booking.client_email,
        subject,
        html,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Vercel Relay error:", response.status, data);
      return;
    }

    console.log("Email sent successfully via Vercel Gmail Relay:", data.messageId);
  } catch (err) {
    console.error("Failed to call Vercel Gmail Relay:", err);
  }
}