import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    identifier: { type: String, required: true, lowercase: true, trim: true, index: true },
    channel: { type: String, enum: ["email", "phone"], required: true },
    purpose: { type: String, enum: ["login", "password_reset"], default: "login", index: true },
    phone: { type: String, trim: true, index: true },
    email: { type: String, lowercase: true, trim: true, index: true },
    otp: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    isUsed: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("OTP", otpSchema);
