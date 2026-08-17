import Wishlist from "../models/Wishlist.js";

export async function getWishlist(req, res) {
  const wishlist = await Wishlist.findOneAndUpdate(
    { customer: req.user._id },
    { $setOnInsert: { products: [] } },
    { upsert: true, new: true }
  ).populate("products");

  res.json({ wishlist });
}

export async function addToWishlist(req, res) {
  const wishlist = await Wishlist.findOneAndUpdate(
    { customer: req.user._id },
    { $addToSet: { products: req.body.product } },
    { upsert: true, new: true }
  ).populate("products");

  res.json({ wishlist });
}

export async function removeFromWishlist(req, res) {
  const wishlist = await Wishlist.findOneAndUpdate(
    { customer: req.user._id },
    { $pull: { products: req.params.productId } },
    { new: true }
  ).populate("products");

  res.json({ wishlist });
}
