import Category from "../models/Category.js";
import Coupon from "../models/Coupon.js";
import Notification from "../models/Notification.js";
import Order from "../models/Order.js";
import Shop from "../models/Shop.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import { createNotification } from "../utils/notify.js";

export async function dashboard(req, res) {
  const [totalOrders, totalUsers, totalShops, revenueAgg, transactions, pendingShops, pendingDeliveryAgents] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments(),
    Shop.countDocuments(),
    Order.aggregate([{ $match: { paymentStatus: "Paid" } }, { $group: { _id: null, total: { $sum: "$finalAmount" } } }]),
    Transaction.countDocuments(),
    Shop.countDocuments({
      isApproved: false,
      approvalStatus: { $ne: "rejected" }
    }),
    User.countDocuments({
      role: "delivery",
      isApproved: false,
      approvalStatus: { $ne: "rejected" }
    })
  ]);

  const revenue = revenueAgg[0]?.total || 0;
  res.json({
    totalOrders,
    totalUsers,
    totalShops,
    revenue,
    commission: Math.round(revenue * 0.08),
    transactions,
    pendingShops,
    pendingDeliveryAgents,
    pendingApprovals: pendingShops + pendingDeliveryAgents
  });
}

export async function listUsers(req, res) {
  const query = req.query.role
    ? { role: req.query.role === "admin" ? "__not_allowed__" : req.query.role }
    : { role: { $ne: "admin" } };
  const users = await User.find(query).select("-password").sort("-createdAt");
  res.json({ users });
}

export async function updateUserStatus(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found." });
  if (user.role === "admin") {
    return res.status(403).json({ message: "Admin accounts cannot be modified from this panel." });
  }

  if (req.body.isBlocked !== undefined) user.isBlocked = req.body.isBlocked;
  if (req.body.approvalStatus !== undefined) {
    if (!["pending", "approved", "rejected"].includes(req.body.approvalStatus)) {
      return res.status(400).json({ message: "Invalid approval status." });
    }
    user.approvalStatus = req.body.approvalStatus;
    user.isApproved = req.body.approvalStatus === "approved";
  } else if (req.body.isApproved !== undefined) {
    user.isApproved = Boolean(req.body.isApproved);
    user.approvalStatus = user.isApproved ? "approved" : "pending";
  }
  await user.save();

  await createNotification({
    user,
    message: user.isApproved ? "Your Nepkart account is approved." : "Your Nepkart account status was updated.",
    type: "approval",
    sms: Boolean(user.isApproved),
    email: Boolean(user.email)
  });

  res.json({ user });
}

export async function listShops(req, res) {
  const shops = await Shop.find()
    .populate("owner", "name phone email isApproved approvalStatus")
    .sort("-createdAt");
  res.json({ shops });
}

export async function updateShopApproval(req, res) {
  const shop = await Shop.findById(req.params.id).populate("owner");
  if (!shop) return res.status(404).json({ message: "Shop not found." });

  const approvalStatus =
    req.body.approvalStatus ||
    (req.body.isApproved === true ? "approved" : req.body.isApproved === false ? "rejected" : null);

  if (!["pending", "approved", "rejected"].includes(approvalStatus)) {
    return res.status(400).json({ message: "Valid approval status is required." });
  }

  shop.approvalStatus = approvalStatus;
  shop.isApproved = approvalStatus === "approved";
  await shop.save();
  shop.owner.isApproved = shop.isApproved;
  shop.owner.approvalStatus = approvalStatus;
  await shop.owner.save();

  await createNotification({
    user: shop.owner,
    message: shop.isApproved ? `${shop.name} is approved and live on Nepkart.` : `${shop.name} was not approved.`,
    type: "approval",
    sms: true,
    email: Boolean(shop.owner.email)
  });

  res.json({ shop });
}

export async function listAllOrders(req, res) {
  const orders = await Order.find()
    .populate("customer", "name phone")
    .populate("shop", "name")
    .populate("deliveryBoy", "name phone")
    .sort("-createdAt");
  res.json({ orders });
}

export async function manageCategory(req, res) {
  const category = await Category.create(req.body);
  res.status(201).json({ category });
}

export async function listCategories(req, res) {
  const categories = await Category.find().sort("name");
  res.json({ categories });
}

export async function deleteCategory(req, res) {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: "Category deleted." });
}

export async function transactions(req, res) {
  const items = await Transaction.find().populate("orderId userId").sort("-createdAt");
  res.json({ transactions: items });
}

export async function broadcast(req, res) {
  const { message, role } = req.body;
  const users = await User.find(role ? { role } : {});
  await Notification.insertMany(users.map((user) => ({ user: user._id, message, type: "system" })));
  res.json({ message: `Notification sent to ${users.length} users.` });
}

export async function adminCoupons(req, res) {
  const coupons = await Coupon.find({ shop: { $exists: false } }).sort("-createdAt");
  res.json({ coupons });
}
