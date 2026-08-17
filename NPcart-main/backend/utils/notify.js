import Notification from "../models/Notification.js";
import { sendEmail } from "./sendEmail.js";
import { sendSMS } from "./sendSMS.js";

export async function createNotification({ user, message, type = "system", sms = false, email = false, subject, html }) {
  await Notification.create({ user: user._id || user, message, type });

  if (sms && user.phone) {
    await sendSMS(user.phone, message);
  }

  if (email && user.email) {
    await sendEmail({
      to: user.email,
      subject: subject || "Nepkart notification",
      html: html || `<p>${message}</p>`
    });
  }
}
