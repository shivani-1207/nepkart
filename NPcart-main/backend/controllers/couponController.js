import Coupon from "../models/Coupon.js";
import Shop from "../models/Shop.js";
import { validateCouponForOrder } from "../utils/coupon.js";

export async function createCoupon(req, res) {
  let shop;

  if (req.user.role === "shopkeeper") {
    shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) return res.status(404).json({ message: "Shop not found." });
  } else if (req.body.shop) {
    shop = await Shop.findById(req.body.shop);
  }

  const coupon = await Coupon.create({
    ...req.body,
    code: req.body.code.toUpperCase(),
    shop: shop?._id,
    createdBy: req.user._id
  });

  res.status(201).json({ coupon });
}

export async function listCoupons(req, res) {
  const query = {};

  if (req.user.role === "shopkeeper") {
    const shop = await Shop.findOne({ owner: req.user._id });
    query.shop = shop?._id;
  }

  const coupons = await Coupon.find(query).populate("shop", "name").sort("-createdAt");
  res.json({ coupons });
}

export async function applyCoupon(req, res) {
  try {
    const result = await validateCouponForOrder({
      code: req.body.code,
      shopId: req.body.shop,
      totalAmount: Number(req.body.totalAmount)
    });

    res.json({
      code: result.coupon.code,
      discountAmount: result.discountAmount,
      finalAmount: Number(req.body.totalAmount) - result.discountAmount
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

export async function toggleCoupon(req, res) {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return res.status(404).json({ message: "Coupon not found." });

  coupon.isActive = req.body.isActive;
  await coupon.save();
  res.json({ coupon });
}
