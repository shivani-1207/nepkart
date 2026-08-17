import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, default: "Home" },
    line1: { type: String, required: true },
    line2: String,
    landmark: String,
    city: { type: String, default: "Siddhartha Nagar" },
    state: { type: String, default: "Uttar Pradesh" },
    pincode: String,
    latitude: Number,
    longitude: Number,
    isDefault: { type: Boolean, default: false }
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    password: { type: String, select: false },
    role: {
      type: String,
      enum: ["admin", "shopkeeper", "customer", "delivery"],
      default: "customer"
    },
    addresses: [addressSchema],
    vehicleType: String,
    isProfileComplete: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
    isApproved: { type: Boolean, default: function setApproval() { return this.role === "customer"; } },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: function setApprovalStatus() {
        return ["customer", "admin"].includes(this.role) ? "approved" : "pending";
      }
    }
  },
  { timestamps: true }
);

userSchema.index(
  { email: 1, role: 1 },
  {
    unique: true,
    name: "email_role_unique",
    partialFilterExpression: { email: { $type: "string" } }
  }
);
userSchema.index(
  { phone: 1, role: 1 },
  {
    unique: true,
    name: "phone_role_unique",
    partialFilterExpression: { phone: { $type: "string" } }
  }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password") || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = function matchPassword(password) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model("User", userSchema);
