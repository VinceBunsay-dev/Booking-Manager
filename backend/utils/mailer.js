function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatBookingDate(rawDate) {
  if (!rawDate) return "N/A";

  const str = String(rawDate).trim();

  // If it's a date-only string like "2026-12-06", parse it safely in UTC
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  const parsed = dateOnlyMatch
    ? new Date(Date.UTC(Number(dateOnlyMatch[1]), Number(dateOnlyMatch[2]) - 1, Number(dateOnlyMatch[3])))
    : new Date(str);

  if (Number.isNaN(parsed.getTime())) {
    return str;
  }

  return parsed.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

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

  const statusNormalized = String(booking.status ?? "").trim().toLowerCase();
  const isConfirmed = statusNormalized === "confirmed";

  const serviceType = escapeHtml(booking.service_type || "Appointment");
  const clientName = escapeHtml(booking.client_name || "Valued Client");
  const statusText = escapeHtml(booking.status || (isConfirmed ? "confirmed" : "declined"));
  const formattedDate = escapeHtml(formatBookingDate(booking.booking_date));
  const timeSlot = escapeHtml(booking.time_slot || "N/A");
  const operatorNotes = booking.operator_notes?.trim()
    ? `<p style="margin: 14px 0;"><strong>Operator Notes:</strong> ${escapeHtml(booking.operator_notes.trim())}</p>`
    : "";

  const subject = isConfirmed
    ? `Appointment Confirmed: ${booking.service_type || "Booking"}`
    : `Appointment Declined: ${booking.service_type || "Booking"}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
      <h2 style="margin-top: 0; color: ${isConfirmed ? "#15803d" : "#b91c1c"};">
        Booking ${isConfirmed ? "Confirmed" : "Declined"}
      </h2>
      <p style="margin: 12px 0;">Hi <strong>${clientName}</strong>,</p>
      <p style="margin: 12px 0;">Your appointment request has been <strong>${statusText}</strong>.</p>
      <ul style="margin: 14px 0; padding-left: 20px; line-height: 1.6;">
        <li><strong>Service:</strong> ${serviceType}</li>
        <li><strong>Date:</strong> ${formattedDate}</li>
        <li><strong>Time:</strong> ${timeSlot}</li>
      </ul>
      ${operatorNotes}
      <p style="color: #6b7280; font-size: 13px; margin-bottom: 0;">Thank you for using Booking Desk.</p>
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
        to: booking.client_email.trim(),
        subject,
        html,
      }),
    });

    const rawText = await response.text();
    let data = {};
    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch {
      data = { raw: rawText };
    }

    if (!response.ok) {
      console.error("Vercel Relay error:", response.status, data);
      return;
    }

    console.log("Email sent successfully via Vercel Gmail Relay:", data.messageId);
  } catch (err) {
    console.error("Failed to call Vercel Gmail Relay:", err);
  }
}