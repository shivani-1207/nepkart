import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Review from "../models/Review.js";

export async function createReview(req, res) {
  const { product, order, rating, reviewText } = req.body;
  const deliveredOrder = await Order.findOne({
    _id: order,
    customer: req.user._id,
    status: "Delivered",
    "products.product": product
  });

  if (!deliveredOrder) {
    return res.status(400).json({ message: "You can review only delivered products you ordered." });
  }

  const review = await Review.create({ product, order, rating, reviewText, customer: req.user._id });

  const stats = await Review.aggregate([
    { $match: { product: review.product } },
    { $group: { _id: "$product", avgRating: { $avg: "$rating" }, totalReviews: { $sum: 1 } } }
  ]);

  await Product.findByIdAndUpdate(product, {
    avgRating: Number(stats[0].avgRating.toFixed(1)),
    totalReviews: stats[0].totalReviews
  });

  res.status(201).json({ review });
}

export async function productReviews(req, res) {
  const reviews = await Review.find({ product: req.params.productId }).populate("customer", "name").sort("-createdAt");
  res.json({ reviews });
}

export async function deleteReview(req, res) {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) return res.status(404).json({ message: "Review not found." });
  res.json({ message: "Review deleted." });
}
