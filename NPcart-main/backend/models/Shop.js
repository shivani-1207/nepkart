import mongoose from "mongoose";

const shopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    image: String,
    address: {
      line1: { type: String, required: true },
      line2: String,
      city: { type: String, default: "Siddhartha Nagar" },
      state: { type: String, default: "Uttar Pradesh" },
      pincode: String
    },
    isApproved: { type: Boolean, default: false },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Shop", shopSchema);
