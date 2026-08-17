import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import Category from "../models/Category.js";
import Coupon from "../models/Coupon.js";
import Product from "../models/Product.js";
import Shop from "../models/Shop.js";
import User from "../models/User.js";

dotenv.config();

const categories = [
  { name: "Grocery", icon: "shopping-basket" },
  { name: "Medical", icon: "cross" },
  { name: "General", icon: "store" },
  { name: "Stationery", icon: "book-open" }
];

const products = [
  {
    name: "Aashirvaad Atta 5kg",
    category: "Grocery",
    price: 235,
    stock: 30,
    description: "Fresh packaged wheat flour for daily home use.",
    avgRating: 4.6,
    totalReviews: 28,
    image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Basmati Rice 1kg",
    category: "Grocery",
    price: 110,
    stock: 45,
    description: "Long grain rice from a nearby grocery seller.",
    avgRating: 4.4,
    totalReviews: 19,
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Tata Salt 1kg",
    category: "Grocery",
    price: 28,
    stock: 90,
    description: "Everyday grocery essential available from a nearby kirana store.",
    avgRating: 4.5,
    totalReviews: 17,
    image: "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Paracetamol 500mg",
    category: "Medical",
    price: 25,
    stock: 100,
    description: "Common fever medicine. Buy only as advised by a doctor.",
    avgRating: 4.8,
    totalReviews: 12,
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Bath Soap Pack of 4",
    category: "General",
    price: 92,
    stock: 60,
    description: "Daily-use bathing soap combo from a local general store.",
    avgRating: 4.2,
    totalReviews: 15,
    image: "https://images.unsplash.com/photo-1607006483224-75ee69302a95?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Classmate Notebook",
    category: "Stationery",
    price: 55,
    stock: 80,
    description: "School and college notebook supplied by nearby shops.",
    avgRating: 4.7,
    totalReviews: 34,
    image: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=80"
  }
];

async function upsertUserByPhone(phone, data) {
  const user = (await User.findOne({ phone }).select("+password")) || new User({ phone });
  Object.assign(user, data);
  await user.save();
  return user;
}

async function seedDemo() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Demo seeding is disabled in production.");
  }

  await connectDB();

  const admin = await upsertUserByPhone("9999999999", {
    name: "Nepkart Admin",
    email: "admin@nepkart.local",
    phone: "9999999999",
    password: "Admin@123",
    role: "admin",
    isApproved: true,
    isBlocked: false
  });

  const shopkeeper = await upsertUserByPhone("9876543210", {
    name: "Ramesh Sharma",
    email: "shop@nepkart.local",
    phone: "9876543210",
    password: "Shop@123",
    role: "shopkeeper",
    isApproved: true,
    isBlocked: false
  });

  await upsertUserByPhone("9876500000", {
    name: "Demo Customer",
    email: "customer@nepkart.local",
    phone: "9876500000",
    password: "Customer@123",
    role: "customer",
    isApproved: true,
    isBlocked: false,
    addresses: [{ label: "Home", line1: "Naugarh, Siddhartha Nagar", city: "Siddhartha Nagar", state: "Uttar Pradesh", isDefault: true }]
  });

  await upsertUserByPhone("9876511111", {
    name: "Demo Delivery",
    email: "delivery@nepkart.local",
    phone: "9876511111",
    password: "Delivery@123",
    role: "delivery",
    vehicleType: "Bike",
    isApproved: true,
    isBlocked: false
  });

  await Category.bulkWrite(
    categories.map((category) => ({
      updateOne: {
        filter: { name: category.name },
        update: { $set: category },
        upsert: true
      }
    }))
  );

  const shop = await Shop.findOneAndUpdate(
    { owner: shopkeeper._id },
    {
      name: "Sharma Kirana Store",
      owner: shopkeeper._id,
      category: "Grocery",
      phone: "9876543210",
      address: { line1: "Naugarh Main Market, Siddhartha Nagar", city: "Siddhartha Nagar", state: "Uttar Pradesh", pincode: "272207" },
      isApproved: true
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Product.bulkWrite(
    products.map((product) => ({
      updateOne: {
        filter: { name: product.name, shop: shop._id },
        update: { $set: { ...product, shop: shop._id } },
        upsert: true
      }
    }))
  );

  await Coupon.findOneAndUpdate(
    { code: "NEP50" },
    {
      code: "NEP50",
      discountType: "flat",
      discountValue: 50,
      minOrderAmount: 199,
      expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      usageLimit: 100,
      usedCount: 0,
      createdBy: admin._id,
      isActive: true
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log("Demo data ready.");
  console.log("Admin: admin@nepkart.local / Admin@123");
  console.log("Shopkeeper: shop@nepkart.local / Shop@123");
  console.log("Customer: customer@nepkart.local / Customer@123");
  console.log("Delivery: delivery@nepkart.local / Delivery@123");
  process.exit(0);
}

seedDemo().catch((error) => {
  console.error(error);
  process.exit(1);
});
