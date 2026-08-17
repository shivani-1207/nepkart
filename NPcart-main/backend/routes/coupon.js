import express from "express";
import { applyCoupon, createCoupon, listCoupons, toggleCoupon } from "../controllers/couponController.js";
import { protect } from "../middleware/auth.js";
import { allowRoles } from "../middleware/roleCheck.js";

const router = express.Router();

router.post("/apply", protect, allowRoles("customer"), applyCoupon);
router.get("/", protect, allowRoles("admin", "shopkeeper"), listCoupons);
router.post("/", protect, allowRoles("admin", "shopkeeper"), createCoupon);
router.patch("/:id", protect, allowRoles("admin", "shopkeeper"), toggleCoupon);

export default router;
