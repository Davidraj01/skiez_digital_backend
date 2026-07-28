// utils/mailer.js
import nodemailer from "nodemailer";

export function createTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false, // Brevo uses STARTTLS on 587
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function sendApplicationEmail({
  to,
  subject,
  html,
  attachments = [],
}) {
  const transporter = createTransport();
  const info = await transporter.sendMail({
    from: process.env.FROM_EMAIL, // e.g., "Skiez Careers <hrskiezdigital@gmail.com>"
    to,
    subject,
    html,
    attachments,
  });
  return info;
}

export async function sendContactEmail({ to, subject, html }) {
  const transporter = createTransport();
  const info = await transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to,
    subject,
    html,
  });
  return info;
}
