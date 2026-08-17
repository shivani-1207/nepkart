import express from "express";
import {
  adminCoupons,
  broadcast,
  dashboard,
  deleteCategory,
  listAllOrders,
  listCategories,
  listShops,
  listUsers,
  manageCategory,
  transactions,
  updateShopApproval,
  updateUserStatus
} from "../controllers/adminController.js";
import { createCoupon, listCoupons, toggleCoupon } from "../controllers/couponController.js";
import { protect } from "../middleware/auth.js";
import { allowRoles } from "../middleware/roleCheck.js";

const router = express.Router();

router.use(protect, allowRoles("admin"));

router.get("/dashboard", dashboard);
router.get("/users", listUsers);
router.patch("/users/:id/status", updateUserStatus);
router.get("/shops", listShops);
router.patch("/shops/:id/approval", updateShopApproval);
router.get("/orders", listAllOrders);
router.get("/categories", listCategories);
router.post("/categories", manageCategory);
router.delete("/categories/:id", deleteCategory);
router.get("/transactions", transactions);
router.post("/notifications/broadcast", broadcast);
router.get("/coupons/platform", adminCoupons);
router.get("/coupons", listCoupons);
router.post("/coupons", createCoupon);
router.patch("/coupons/:id", toggleCoupon);

export default router;
