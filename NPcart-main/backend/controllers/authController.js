import bcrypt from "bcryptjs";
import OTP from "../models/OTP.js";
import Shop from "../models/Shop.js";
import User from "../models/User.js";
import { createNotification } from "../utils/notify.js";
import { sendEmail } from "../utils/sendEmail.js";
import { sendSMS } from "../utils/sendSMS.js";
import { authResponse, createToken } from "../utils/token.js";

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function createOtp({ identifier, channel, purpose = "login" }) {
  const otp = generateOtp();
  const hashedOtp = await bcrypt.hash(otp, 10);

  await OTP.updateMany({ identifier, channel, purpose, isUsed: false }, { isUsed: true });
  await OTP.create({
    identifier,
    channel,
    purpose,
    phone: channel === "phone" ? identifier : undefined,
    email: channel === "email" ? identifier : undefined,
    otp: hashedOtp,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000)
  });

  return otp;
}

function getFrontendUrl(path) {
  const baseUrl = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")[0]
    .trim()
    .replace(/\/$/, "");
  return `${baseUrl}${path}`;
}

function isDeliverableEmail(email) {
  const normalized = email?.toLowerCase().trim();
  if (!normalized) return false;
  if (normalized.endsWith(".local") || normalized.includes("@example.")) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
}

async function notifyAdminsForApproval({ subject, message, reviewPath }) {
  try {
    const admins = await User.find({ role: "admin", isBlocked: false });
    const reviewUrl = getFrontendUrl(reviewPath);
    const html = `
      <div style="font-family:Arial,sans-serif;line-height:1.6">
        <h2>${subject}</h2>
        <p>${message}</p>
        <p>Login to the Nepkart admin panel and review this request:</p>
        <p><a href="${reviewUrl}" style="color:#0f766e;font-weight:700">Open approval panel</a></p>
      </div>
    `;

    await Promise.all(
      admins.map((admin) =>
        createNotification({
          user: admin,
          message,
          type: "approval",
          email: false
        }).catch((error) => {
          console.warn(`Admin in-app approval notification failed for ${admin.email || admin._id}:`, error.message);
        })
      )
    );

    const recipients = new Set(
      [process.env.ADMIN_EMAIL, ...admins.map((admin) => admin.email)]
        .map((email) => email?.toLowerCase().trim())
        .filter(isDeliverableEmail)
    );

    await Promise.all(
      [...recipients].map((to) =>
        sendEmail({ to, subject, html }).catch((error) => {
          console.warn(`Admin approval email failed for ${to}:`, error.message);
        })
      )
    );
  } catch (error) {
    console.warn("Admin approval notification failed:", error.message);
  }
}

export async function register(req, res) {
  const { name, password, role = "customer", vehicleType, shop } = req.body;
  const email = req.body.email?.toLowerCase().trim();
  const phone = req.body.phone?.trim();

  if (role === "admin") {
    return res.status(403).json({ message: "Admin accounts must be created by an existing admin." });
  }

  const exists = await User.findOne({
    $or: [...(phone ? [{ phone, role }] : []), ...(email ? [{ email, role }] : [])]
  });
  if (exists) return res.status(409).json({ message: `Phone or email already registered as ${role}.` });

  const user = await User.create({
    name,
    email,
    phone,
    password,
    role,
    vehicleType,
    isApproved: role === "customer",
    approvalStatus: role === "customer" ? "approved" : "pending"
  });

  if (role === "shopkeeper" && shop) {
    const createdShop = await Shop.create({
      name: shop.name,
      owner: user._id,
      category: shop.category,
      phone: shop.phone || phone,
      address: shop.address
    });

    await notifyAdminsForApproval({
      subject: "New shop approval request",
      message: `${name} registered ${createdShop.name} as a shopkeeper. Approve or reject this shop from the admin panel.`,
      reviewPath: "/admin/shops"
    });
  }

  if (role === "delivery") {
    await notifyAdminsForApproval({
      subject: "New delivery partner approval request",
      message: `${name} registered as a Nepkart delivery partner. Approve or reject this account from the admin panel.`,
      reviewPath: "/admin/users"
    });
  }

  const token = createToken(user);
  res.status(201).json(authResponse(user, token));
}

export async function login(req, res) {
  const { emailOrPhone, password, role } = req.body;
  const query = {
    ...(emailOrPhone.includes("@") ? { email: emailOrPhone.toLowerCase() } : { phone: emailOrPhone }),
    ...(role ? { role } : {})
  };
  const user = await User.findOne(query).select("+password");

  if (!user || (role && user.role !== role) || !user.password || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: "Invalid login details." });
  }

  if (user.isBlocked) return res.status(403).json({ message: "Your account is blocked." });

  const token = createToken(user);
  res.json(authResponse(user, token));
}

export async function requestOtp(req, res) {
  const { email, phone, channel } = req.body;
  const selectedChannel = channel || (email ? "email" : "phone");
  const identifier = selectedChannel === "email" ? email?.toLowerCase().trim() : phone?.trim();

  if (!identifier) {
    return res.status(400).json({ message: "Email or phone is required for OTP." });
  }

  const otp = await createOtp({ identifier, channel: selectedChannel, purpose: "login" });

  if (selectedChannel === "email") {
    await sendEmail({
      to: identifier,
      subject: "Your Nepkart OTP",
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6">
          <h2>Nepkart Login OTP</h2>
          <p>Your one-time password is:</p>
          <p style="font-size:28px;font-weight:700;letter-spacing:4px">${otp}</p>
          <p>This OTP expires in 5 minutes. Do not share it with anyone.</p>
        </div>
      `
    });
  } else {
    await sendSMS(identifier, `Your Nepkart login OTP is ${otp}. It expires in 5 minutes.`);
  }

  res.json({
    message: "OTP sent successfully.",
    channel: selectedChannel,
    devOtp: process.env.NODE_ENV === "production" ? undefined : otp
  });
}

export async function verifyOtp(req, res) {
  const { email, phone, channel, otp, name = "Nepkart Customer", role = "customer" } = req.body;
  const selectedChannel = channel || (email ? "email" : "phone");
  const identifier = selectedChannel === "email" ? email?.toLowerCase().trim() : phone?.trim();

  if (!identifier) {
    return res.status(400).json({ message: "Email or phone is required for OTP verification." });
  }

  const otpRecord = await OTP.findOne({ identifier, channel: selectedChannel, purpose: "login", isUsed: false }).sort({ createdAt: -1 });

  if (!otpRecord || otpRecord.expiresAt < new Date() || !(await bcrypt.compare(otp, otpRecord.otp))) {
    return res.status(400).json({ message: "Invalid or expired OTP." });
  }

  otpRecord.isUsed = true;
  await otpRecord.save();

  const userQuery = {
    ...(selectedChannel === "email" ? { email: identifier } : { phone: identifier }),
    role
  };
  let user = await User.findOne(userQuery);
  if (!user) {
    user = await User.create({
      name,
      email: selectedChannel === "email" ? identifier : undefined,
      phone: selectedChannel === "phone" ? identifier : undefined,
      role,
      isApproved: role === "customer",
      approvalStatus: role === "customer" ? "approved" : "pending"
    });
  }

  if (user.isBlocked) return res.status(403).json({ message: "Your account is blocked." });

  const token = createToken(user);
  res.json(authResponse(user, token));
}

export async function requestPasswordReset(req, res) {
  const email = req.body.email?.toLowerCase().trim();

  if (!email) {
    return res.status(400).json({ message: "Email is required." });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ message: "No account found with this email." });
  }

  const otp = await createOtp({ identifier: email, channel: "email", purpose: "password_reset" });

  await sendEmail({
    to: email,
    subject: "Reset your Nepkart password",
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6">
        <h2>Nepkart Password Reset</h2>
        <p>Your password reset OTP is:</p>
        <p style="font-size:28px;font-weight:700;letter-spacing:4px">${otp}</p>
        <p>This OTP expires in 5 minutes. If you did not request this, ignore this email.</p>
      </div>
    `
  });

  res.json({
    message: "Password reset OTP sent.",
    devOtp: process.env.NODE_ENV === "production" ? undefined : otp
  });
}

export async function resetPassword(req, res) {
  const email = req.body.email?.toLowerCase().trim();
  const { otp, password } = req.body;

  if (!email || !otp || !password) {
    return res.status(400).json({ message: "Email, OTP, and new password are required." });
  }

  const otpRecord = await OTP.findOne({
    identifier: email,
    channel: "email",
    purpose: "password_reset",
    isUsed: false
  }).sort({ createdAt: -1 });

  if (!otpRecord || otpRecord.expiresAt < new Date() || !(await bcrypt.compare(otp, otpRecord.otp))) {
    return res.status(400).json({ message: "Invalid or expired reset OTP." });
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return res.status(404).json({ message: "No account found with this email." });
  }

  otpRecord.isUsed = true;
  await otpRecord.save();

  user.password = password;
  await user.save();

  res.json({ message: "Password reset successfully. You can login now." });
}

export async function me(req, res) {
  res.json({ user: req.user });
}

export async function updateProfile(req, res) {
  const allowed = ["name", "email", "phone", "vehicleType"];

  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      if (key === "phone" && !req.body[key]) {
        req.user.phone = undefined;
      } else if (key === "email" && req.body[key]) {
        req.user.email = req.body[key].toLowerCase().trim();
      } else {
        req.user[key] = req.body[key];
      }
    }
  }

  if (Array.isArray(req.body.addresses)) {
    const addresses = req.body.addresses
      .filter((address) => address?.line1?.trim())
      .map((address) => ({
        label: address.label || "Home",
        line1: address.line1.trim(),
        line2: address.line2 || "",
        landmark: address.landmark || "",
        city: address.city || "Siddhartha Nagar",
        state: address.state || "Uttar Pradesh",
        pincode: address.pincode || "",
        latitude: address.latitude || undefined,
        longitude: address.longitude || undefined,
        isDefault: Boolean(address.isDefault)
      }));

    const hasDefault = addresses.some((address) => address.isDefault);
    if (addresses.length && !hasDefault) addresses[0].isDefault = true;
    if (addresses.length) {
      let defaultUsed = false;
      for (const address of addresses) {
        if (address.isDefault && !defaultUsed) {
          defaultUsed = true;
        } else {
          address.isDefault = false;
        }
      }
    }

    req.user.addresses = addresses;
  }

  req.user.isProfileComplete = Boolean(req.user.name && req.user.email && req.user.addresses?.length);

  await req.user.save();
  res.json({ user: req.user });
}
