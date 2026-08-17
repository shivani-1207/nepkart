import Order from "../models/Order.js";
import { createNotification } from "../utils/notify.js";

export async function assignedOrders(req, res) {
  const orders = await Order.find({
    deliveryBoy: req.user._id,
    status: { $in: ["Confirmed", "Packed", "Picked Up", "Out for Delivery"] }
  })
    .populate("customer", "name phone")
    .populate("shop", "name phone address")
    .sort("-createdAt");

  res.json({ orders });
}

export async function deliveryHistory(req, res) {
  const orders = await Order.find({ deliveryBoy: req.user._id, status: "Delivered" })
    .populate("shop", "name")
    .sort("-updatedAt");
  res.json({
    orders,
    earnings: orders.length * 25
  });
}

export async function updateDeliveryStatus(req, res) {
  const order = await Order.findOne({ _id: req.params.id, deliveryBoy: req.user._id }).populate("customer");
  if (!order) return res.status(404).json({ message: "Assigned order not found." });

  const allowed = ["Picked Up", "Out for Delivery", "Delivered", "Rejected"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid delivery status." });

  order.status = req.body.status;
  order.statusTimeline.push({ status: req.body.status, by: req.user._id });
  if (req.body.status === "Delivered" && order.paymentMethod === "COD") {
    order.paymentStatus = "Paid";
  }

  await order.save();
  await createNotification({ user: order.customer, message: `Delivery update: ${order.status}.`, type: "order", sms: true });
  res.json({ order });
}
