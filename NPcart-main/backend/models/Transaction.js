import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["Pending", "Paid", "Failed", "Refunded"], default: "Pending" },
    razorpayId: String,
    razorpayOrderId: String
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
