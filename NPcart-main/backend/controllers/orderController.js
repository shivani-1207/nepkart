import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Shop from "../models/Shop.js";
import Transaction from "../models/Transaction.js";
import { validateCouponForOrder } from "../utils/coupon.js";
import { createNotification } from "../utils/notify.js";

function normalizeAddress(address = {}) {
  return {
    label: address.label || "Home",
    line1: String(address.line1 || "").trim(),
    line2: String(address.line2 || "").trim(),
    landmark: String(address.landmark || "").trim(),
    city: String(address.city || "Siddhartha Nagar").trim(),
    state: String(address.state || "Uttar Pradesh").trim(),
    pincode: String(address.pincode || "").trim(),
    latitude: address.latitude === undefined || address.latitude === "" ? undefined : Number(address.latitude),
    longitude: address.longitude === undefined || address.longitude === "" ? undefined : Number(address.longitude),
    isDefault: Boolean(address.isDefault)
  };
}

function sameAddress(left, right) {
  return (
    left.line1?.toLowerCase() === right.line1?.toLowerCase() &&
    left.city?.toLowerCase() === right.city?.toLowerCase() &&
    left.state?.toLowerCase() === right.state?.toLowerCase() &&
    String(left.pincode || "") === String(right.pincode || "")
  );
}

async function saveCheckoutAddressToProfile(user, address) {
  if (!address.line1) return;

  const existingAddresses = Array.isArray(user.addresses) ? user.addresses : [];
  const alreadySaved = existingAddresses.some((item) => sameAddress(item, address));
  if (alreadySaved) return;

  const nextAddress = {
    ...address,
    isDefault: existingAddresses.length === 0
  };

  user.addresses = [...existingAddresses, nextAddress];
  user.isProfileComplete = Boolean(user.name && user.email && user.addresses.length);
  await user.save();
}

export async function createOrder(req, res) {
  const { items, shop: shopId, couponCode, paymentMethod, deliveryAddress } = req.body;
  const shop = await Shop.findOne({ _id: shopId, isApproved: true });
  if (!shop) return res.status(404).json({ message: "Approved shop not found." });
  const normalizedAddress = normalizeAddress(deliveryAddress);
  if (!normalizedAddress.line1) return res.status(400).json({ message: "Delivery address is required." });

  const productIds = items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds }, shop: shop._id });

  const orderProducts = items.map((item) => {
    const product = products.find((p) => p._id.toString() === item.product);
    if (!product) throw new Error("Product not found in selected shop.");
    if (product.stock < item.quantity) throw new Error(`${product.name} is out of stock.`);

    return {
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      image: product.image
    };
  });

  const totalAmount = orderProducts.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { coupon, discountAmount } = await validateCouponForOrder({ code: couponCode, shopId: shop._id, totalAmount });
  const finalAmount = totalAmount - discountAmount;

  const order = await Order.create({
    customer: req.user._id,
    shop: shop._id,
    products: orderProducts,
    totalAmount,
    discountAmount,
    finalAmount,
    couponCode: coupon?.code,
    paymentMethod,
    paymentStatus: paymentMethod === "COD" ? "Pending" : "Pending",
    deliveryAddress: normalizedAddress,
    statusTimeline: [{ status: "Placed", by: req.user._id }]
  });

  await saveCheckoutAddressToProfile(req.user, normalizedAddress);

  if (coupon) {
    coupon.usedCount += 1;
    await coupon.save();
  }

  for (const item of orderProducts) {
    await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.quantity } });
  }

  await Transaction.create({
    orderId: order._id,
    userId: req.user._id,
    amount: finalAmount,
    status: paymentMethod === "COD" ? "Pending" : "Pending"
  });

  await createNotification({
    user: req.user,
    message: `Order placed successfully. Amount INR ${finalAmount}.`,
    type: "order",
    sms: true
  });

  res.status(201).json({ order });
}

export async function getOrder(req, res) {
  const order = await Order.findById(req.params.id)
    .populate("customer", "name phone")
    .populate("shop", "name phone")
    .populate("deliveryBoy", "name phone");

  if (!order) return res.status(404).json({ message: "Order not found." });

  const userId = req.user._id.toString();
  const allowed =
    req.user.role === "admin" ||
    order.customer._id.toString() === userId ||
    order.shop.owner?.toString() === userId ||
    order.deliveryBoy?._id.toString() === userId;

  if (!allowed) return res.status(403).json({ message: "Not allowed to view this order." });
  res.json({ order });
}

export async function cancelOrder(req, res) {
  const order = await Order.findOne({ _id: req.params.id, customer: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found." });
  if (!["Placed", "Confirmed"].includes(order.status)) {
    return res.status(400).json({ message: "Order cannot be cancelled now." });
  }

  order.status = "Cancelled";
  order.statusTimeline.push({ status: "Cancelled", by: req.user._id });
  await order.save();
  res.json({ order });
}
