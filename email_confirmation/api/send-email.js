import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER?.trim(),
    pass: process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, ""),
  },
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const secret = req.headers["x-relay-secret"];
  if (!secret || secret !== process.env.RELAY_SECRET) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { to, subject, html, replyTo } = req.body || {};

  if (!to || !subject || !html) {
    return res.status(400).json({ error: "Missing required fields: to, subject, html" });
  }

  try {
    const info = await transporter.sendMail({
      from: `"Booking Desk" <${process.env.GMAIL_USER.trim()}>`,
      to,
      subject,
      html,
      ...(replyTo ? { replyTo } : {}),
    });

    return res.status(200).json({ ok: true, messageId: info.messageId });
  } catch (err) {
    console.error("Relay sendMail error:", err);
    return res.status(500).json({ error: err.message });
  }
}