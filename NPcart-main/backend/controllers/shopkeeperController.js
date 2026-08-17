import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Review from "../models/Review.js";
import Shop from "../models/Shop.js";
import User from "../models/User.js";
import { uploadImage } from "../utils/cloudinary.js";
import { createNotification } from "../utils/notify.js";

async function myShop(userId) {
  return Shop.findOne({ owner: userId });
}

export async function registerShop(req, res) {
  const existing = await myShop(req.user._id);
  if (existing) return res.status(409).json({ message: "You already registered a shop." });

  const image = req.file ? await uploadImage(req.file.buffer, "nepkart/shops") : "";
  const shop = await Shop.create({
    ...req.body,
    image,
    owner: req.user._id,
    isApproved: false,
    approvalStatus: "pending"
  });
  res.status(201).json({ shop });
}

export async function getShopProfile(req, res) {
  const shop = await myShop(req.user._id);
  res.json({ shop });
}

export async function updateShopProfile(req, res) {
  const shop = await myShop(req.user._id);
  if (!shop) return res.status(404).json({ message: "Shop not found." });

  Object.assign(shop, req.body);
  if (req.file) shop.image = await uploadImage(req.file.buffer, "nepkart/shops");
  await shop.save();
  res.json({ shop });
}

export async function shopDashboard(req, res) {
  const shop = await myShop(req.user._id);
  if (!shop) return res.json({ shop: null, orders: 0, products: 0, revenue: 0 });

  const [orders, products, revenueAgg] = await Promise.all([
    Order.countDocuments({ shop: shop._id }),
    Product.countDocuments({ shop: shop._id }),
    Order.aggregate([{ $match: { shop: shop._id, paymentStatus: "Paid" } }, { $group: { _id: null, total: { $sum: "$finalAmount" } } }])
  ]);

  res.json({ shop, orders, products, revenue: revenueAgg[0]?.total || 0 });
}

export async function listShopOrders(req, res) {
  const shop = await myShop(req.user._id);
  if (!shop) return res.status(404).json({ message: "Shop not found." });

  const orders = await Order.find({ shop: shop._id })
    .populate("customer", "name phone")
    .populate("deliveryBoy", "name phone")
    .sort("-createdAt");
  res.json({ orders });
}

export async function updateShopOrder(req, res) {
  const shop = await myShop(req.user._id);
  const order = await Order.findOne({ _id: req.params.id, shop: shop?._id }).populate("customer");
  if (!order) return res.status(404).json({ message: "Order not found." });

  if (req.body.status) {
    order.status = req.body.status;
    order.statusTimeline.push({ status: req.body.status, by: req.user._id });
  }

  if (req.body.deliveryBoy) {
    const deliveryBoy = await User.findOne({ _id: req.body.deliveryBoy, role: "delivery", isApproved: true });
    if (!deliveryBoy) return res.status(400).json({ message: "Approved delivery boy not found." });
    order.deliveryBoy = deliveryBoy._id;
    await createNotification({ user: deliveryBoy, message: `New delivery assignment for order ${order._id}.`, type: "order", sms: true });
  }

  await order.save();
  await createNotification({ user: order.customer, message: `Your order is now ${order.status}.`, type: "order", sms: true });
  res.json({ order });
}

export async function shopReviews(req, res) {
  const shop = await myShop(req.user._id);
  const products = await Product.find({ shop: shop?._id }).select("_id");
  const reviews = await Review.find({ product: { $in: products.map((p) => p._id) } })
    .populate("product", "name")
    .populate("customer", "name phone")
    .sort("-createdAt");
  res.json({ reviews });
}
