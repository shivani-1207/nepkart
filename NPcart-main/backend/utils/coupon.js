import Coupon from "../models/Coupon.js";

export async function validateCouponForOrder({ code, shopId, totalAmount }) {
  if (!code) {
    return { coupon: null, discountAmount: 0 };
  }

  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

  if (!coupon) throw new Error("Invalid coupon code.");
  if (coupon.expiryDate < new Date()) throw new Error("Coupon has expired.");
  if (coupon.usedCount >= coupon.usageLimit) throw new Error("Coupon usage limit reached.");
  if (totalAmount < coupon.minOrderAmount) throw new Error(`Minimum order amount is INR ${coupon.minOrderAmount}.`);
  if (coupon.shop && coupon.shop.toString() !== shopId.toString()) throw new Error("Coupon is not valid for this shop.");

  const rawDiscount =
    coupon.discountType === "flat"
      ? coupon.discountValue
      : Math.round((totalAmount * coupon.discountValue) / 100);

  return {
    coupon,
    discountAmount: Math.min(rawDiscount, totalAmount)
  };
}
