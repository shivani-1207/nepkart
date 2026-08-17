import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

function isPlaceholderAdminEmail(email) {
  const normalized = email?.toLowerCase().trim();
  return !normalized || normalized.endsWith(".local") || normalized.includes("@example.");
}

async function seedAdmin() {
  await connectDB();

  const name = process.env.ADMIN_NAME || "Nepkart Admin";
  const phone = process.env.ADMIN_PHONE?.trim();
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password || password.length < 10) {
    throw new Error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD (minimum 10 characters) in backend/.env before running seed:admin."
    );
  }

  const existingAdmin = await User.findOne({ role: "admin" }).select("+password");
  const userWithAdminEmail = await User.findOne({ email }).select("+password");
  const userWithAdminPhone = phone ? await User.findOne({ phone }) : null;

  if (existingAdmin && existingAdmin.email !== email && !isPlaceholderAdminEmail(existingAdmin.email)) {
    throw new Error(
      `An admin already exists with email ${existingAdmin.email}. Change that account directly instead of creating another admin.`
    );
  }

  const admin = userWithAdminEmail || existingAdmin || new User();

  if (
    existingAdmin &&
    userWithAdminEmail &&
    String(existingAdmin._id) !== String(userWithAdminEmail._id) &&
    isPlaceholderAdminEmail(existingAdmin.email)
  ) {
    await User.deleteOne({ _id: existingAdmin._id });
  }

  admin.name = name;
  admin.email = email;
  if (phone && (!userWithAdminPhone || String(userWithAdminPhone._id) === String(admin._id))) {
    admin.phone = phone;
  }
  admin.password = password;
  admin.role = "admin";
  admin.isApproved = true;
  admin.approvalStatus = "approved";
  admin.isBlocked = false;
  await admin.save();

  console.log(`Admin account is ready: ${email}`);
  process.exit(0);
}

seedAdmin().catch((error) => {
  console.error(error);
  process.exit(1);
});
