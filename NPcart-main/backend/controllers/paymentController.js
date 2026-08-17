import Order from "../models/Order.js";
import Transaction from "../models/Transaction.js";
import { createNotification } from "../utils/notify.js";
import { verifyRazorpaySignature, verifyWebhookSignature } from "../utils/payment.js";
import { getRazorpay } from "../utils/razorpay.js";

function receiptHtml(order, paymentId) {
  return `
    <h2>Nepkart payment receipt</h2>
    <p>Your online payment was confirmed successfully.</p>
    <ul>
      <li><strong>Order:</strong> ${order._id}</li>
      <li><strong>Amount:</strong> INR ${order.finalAmount}</li>
      <li><strong>Razorpay Payment ID:</strong> ${paymentId}</li>
    </ul>
  `;
}

export async function createRazorpayOrder(req, res) {
  const order = await Order.findOne({ _id: req.body.orderId, customer: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found." });
  if (order.paymentMethod !== "Online") return res.status(400).json({ message: "Order is not online payment." });
  if (order.paymentStatus === "Paid") return res.status(400).json({ message: "This order is already paid." });
  if (order.finalAmount <= 0) return res.status(400).json({ message: "Payable amount must be greater than zero." });

  const razorpay = getRazorpay();
  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(order.finalAmount * 100),
    currency: "INR",
    receipt: `nepkart_${order._id}`
  });

  order.razorpayOrderId = razorpayOrder.id;
  await order.save();

  await Transaction.updateOne(
    { orderId: order._id },
    {
      userId: req.user._id,
      amount: order.finalAmount,
      razorpayOrderId: razorpayOrder.id,
      status: "Pending"
    },
    { upsert: true }
  );

  res.json({
    key: process.env.RAZORPAY_KEY_ID,
    razorpayOrder,
    amount: order.finalAmount
  });
}

export async function verifyPayment(req, res) {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
  const order = await Order.findOne({ _id: orderId, customer: req.user._id }).populate("customer");

  if (!order) return res.status(404).json({ message: "Order not found." });
  if (order.paymentMethod !== "Online") return res.status(400).json({ message: "Order is not online payment." });
  if (order.paymentStatus === "Paid") return res.json({ order, alreadyPaid: true });
  if (order.razorpayOrderId !== razorpayOrderId) {
    order.paymentStatus = "Failed";
    await order.save();
    await Transaction.updateOne(
      { orderId: order._id },
      {
        userId: order.customer._id,
        amount: order.finalAmount,
        status: "Failed",
        razorpayId: razorpayPaymentId,
        razorpayOrderId
      },
      { upsert: true }
    );
    return res.status(400).json({ message: "Payment order mismatch. Please try checkout again." });
  }

  const valid = verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
  if (!valid) {
    order.paymentStatus = "Failed";
    await order.save();
    await Transaction.updateOne(
      { orderId: order._id },
      {
        userId: order.customer._id,
        amount: order.finalAmount,
        status: "Failed",
        razorpayId: razorpayPaymentId,
        razorpayOrderId
      },
      { upsert: true }
    );
    return res.status(400).json({ message: "Payment verification failed." });
  }

  order.paymentStatus = "Paid";
  order.razorpayOrderId = razorpayOrderId;
  order.razorpayPaymentId = razorpayPaymentId;
  order.razorpaySignature = razorpaySignature;
  await order.save();

  await Transaction.updateOne(
    { orderId: order._id },
    {
      userId: order.customer._id,
      amount: order.finalAmount,
      status: "Paid",
      razorpayId: razorpayPaymentId,
      razorpayOrderId
    },
    { upsert: true }
  );

  await createNotification({
    user: order.customer,
    message: `Payment successful for order ${order._id}.`,
    type: "payment",
    sms: true,
    email: Boolean(order.customer.email),
    subject: "Nepkart payment receipt",
    html: receiptHtml(order, razorpayPaymentId)
  });

  res.json({ order });
}

export async function markPaymentFailed(req, res) {
  const { orderId, reason } = req.body;
  const order = await Order.findOne({ _id: orderId, customer: req.user._id });

  if (!order) return res.status(404).json({ message: "Order not found." });
  if (order.paymentMethod !== "Online") return res.status(400).json({ message: "Order is not online payment." });
  if (order.paymentStatus === "Paid") return res.status(400).json({ message: "Paid order cannot be marked failed." });

  order.paymentStatus = "Failed";
  await order.save();

  await Transaction.updateOne(
    { orderId: order._id },
    {
      userId: req.user._id,
      amount: order.finalAmount,
      status: "Failed",
      razorpayOrderId: order.razorpayOrderId
    },
    { upsert: true }
  );

  await createNotification({
    user: req.user,
    message: reason || `Payment failed for order ${order._id}.`,
    type: "payment"
  });

  res.json({ order });
}

export async function paymentWebhook(req, res) {
  const signature = req.headers["x-razorpay-signature"];
  const valid = verifyWebhookSignature(req.body, signature);

  if (!valid) return res.status(400).json({ message: "Invalid webhook signature." });

  let event;
  try {
    event = JSON.parse(req.body.toString());
  } catch {
    return res.status(400).json({ message: "Invalid webhook payload." });
  }
  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;
    const order = await Order.findOneAndUpdate(
      { razorpayOrderId: payment.order_id },
      { paymentStatus: "Paid", razorpayPaymentId: payment.id },
      { new: true }
    );

    if (order) {
      await Transaction.updateOne(
        { orderId: order._id },
        {
          userId: order.customer,
          amount: order.finalAmount,
          status: "Paid",
          razorpayId: payment.id,
          razorpayOrderId: payment.order_id
        },
        { upsert: true }
      );
    }
  }

  if (event.event === "payment.failed") {
    const payment = event.payload.payment.entity;
    const order = await Order.findOneAndUpdate(
      { razorpayOrderId: payment.order_id },
      { paymentStatus: "Failed", razorpayPaymentId: payment.id },
      { new: true }
    );

    if (order) {
      await Transaction.updateOne(
        { orderId: order._id },
        {
          userId: order.customer,
          amount: order.finalAmount,
          status: "Failed",
          razorpayId: payment.id,
          razorpayOrderId: payment.order_id
        },
        { upsert: true }
      );
    }
  }

  res.json({ received: true });
}
