import Product from "../models/Product.js";
import Shop from "../models/Shop.js";
import { deleteImage, uploadImage } from "../utils/cloudinary.js";

async function ownedShop(userId) {
  return Shop.findOne({ owner: userId });
}

function productPayload(body) {
  const payload = {};
  const allowedTextFields = ["name", "description", "category", "image"];

  for (const field of allowedTextFields) {
    if (body[field] !== undefined) payload[field] = String(body[field]).trim();
  }

  if (body.price !== undefined) payload.price = Number(body.price);
  if (body.stock !== undefined) payload.stock = Number(body.stock);
  if (body.isActive !== undefined) payload.isActive = body.isActive === true || body.isActive === "true";

  return payload;
}

export async function listProducts(req, res) {
  const { search, category, minPrice, maxPrice, minRating, shop } = req.query;
  const query = { isActive: { $ne: false } };

  if (shop) query.shop = shop;
  if (category) query.category = category;
  if (minRating) query.avgRating = { $gte: Number(minRating) };
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }
  if (search) query.name = { $regex: search, $options: "i" };

  const products = await Product.find(query).populate("shop", "name category isApproved").sort("-createdAt");
  res.json({ products: products.filter((product) => product.shop?.isApproved) });
}

export async function listOwnedProducts(req, res) {
  const shop = await ownedShop(req.user._id);
  if (!shop) return res.status(404).json({ message: "Register your shop before managing products." });

  const products = await Product.find({ shop: shop._id }).sort("-createdAt");
  res.json({ shop, products });
}

export async function getProduct(req, res) {
  const product = await Product.findOne({ _id: req.params.id, isActive: { $ne: false } }).populate("shop", "name category address phone");
  if (!product) return res.status(404).json({ message: "Product not found." });
  res.json({ product });
}

export async function createProduct(req, res) {
  const shop = await ownedShop(req.user._id);
  if (!shop || !shop.isApproved) return res.status(403).json({ message: "Shop approval required before adding products." });

  const payload = productPayload(req.body);
  if (req.file) {
    const uploaded = await uploadImage(req.file.buffer, "nepkart/products");
    payload.image = uploaded.url;
    payload.imagePublicId = uploaded.publicId;
  }

  const product = await Product.create({ ...payload, shop: shop._id });
  res.status(201).json({ product });
}

export async function updateProduct(req, res) {
  const shop = await ownedShop(req.user._id);
  const product = await Product.findOne({ _id: req.params.id, shop: shop?._id });
  if (!product) return res.status(404).json({ message: "Product not found." });

  const payload = productPayload(req.body);
  const previousImage = product.image;
  const previousImagePublicId = product.imagePublicId;
  Object.assign(product, payload);

  if (req.file) {
    if (previousImagePublicId) await deleteImage(previousImagePublicId);
    const uploaded = await uploadImage(req.file.buffer, "nepkart/products");
    product.image = uploaded.url;
    product.imagePublicId = uploaded.publicId;
  } else if (payload.image && payload.image !== previousImage && previousImagePublicId) {
    await deleteImage(previousImagePublicId);
    product.imagePublicId = undefined;
  }

  await product.save();
  res.json({ product });
}

export async function deleteProduct(req, res) {
  const shop = await ownedShop(req.user._id);
  const product = await Product.findOneAndDelete({ _id: req.params.id, shop: shop?._id });
  if (!product) return res.status(404).json({ message: "Product not found." });
  if (product.imagePublicId) await deleteImage(product.imagePublicId);
  res.json({ message: "Product deleted." });
}
