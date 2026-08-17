import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Shop from "../models/Shop.js";

export async function listApprovedShops(req, res) {
  const shops = await Shop.find({ isApproved: true }).populate("owner", "name phone").sort("name");
  res.json({ shops });
}

export async function shopDetails(req, res) {
  const shop = await Shop.findOne({ _id: req.params.id, isApproved: true });
  if (!shop) return res.status(404).json({ message: "Shop not found." });

  const products = await Product.find({ shop: shop._id }).sort("name");
  res.json({ shop, products });
}

export async function orderHistory(req, res) {
  const orders = await Order.find({ customer: req.user._id })
    .populate("shop", "name phone")
    .populate("deliveryBoy", "name phone")
    .sort("-createdAt");
  res.json({ orders });
}
