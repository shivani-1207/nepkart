import express from "express";
import {
  getShopProfile,
  listShopOrders,
  registerShop,
  shopDashboard,
  shopReviews,
  updateShopOrder,
  updateShopProfile
} from "../controllers/shopkeeperController.js";
import { createCoupon, listCoupons, toggleCoupon } from "../controllers/couponController.js";
import { createProduct, deleteProduct, listOwnedProducts, updateProduct } from "../controllers/productController.js";
import { protect } from "../middleware/auth.js";
import { allowRoles, requireApproval } from "../middleware/roleCheck.js";
import { upload } from "../utils/cloudinary.js";

const router = express.Router();

router.use(protect, allowRoles("shopkeeper"));

router.post("/shop", upload.single("image"), registerShop);
router.get("/shop", getShopProfile);
router.put("/shop", upload.single("image"), updateShopProfile);
router.get("/dashboard", shopDashboard);

router.use(requireApproval);

router.get("/products", listOwnedProducts);
router.post("/products", upload.single("image"), createProduct);
router.put("/products/:id", upload.single("image"), updateProduct);
router.delete("/products/:id", deleteProduct);
router.get("/orders", listShopOrders);
router.patch("/orders/:id", updateShopOrder);
router.get("/reviews", shopReviews);
router.get("/coupons", listCoupons);
router.post("/coupons", createCoupon);
router.patch("/coupons/:id", toggleCoupon);

export default router;
