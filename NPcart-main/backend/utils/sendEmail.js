import nodemailer from "nodemailer";

export async function sendEmail({ to, subject, html }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !to) {
    console.log(`[Email skipped] ${to || "no-recipient"}: ${subject}`);
    return { skipped: true };
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  return transporter.sendMail({
    from: process.env.EMAIL_FROM || `"Nepkart" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html
  });
}
