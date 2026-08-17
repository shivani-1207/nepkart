import express from "express";
import { assignedOrders, deliveryHistory, updateDeliveryStatus } from "../controllers/deliveryController.js";
import { protect } from "../middleware/auth.js";
import { allowRoles, requireApproval } from "../middleware/roleCheck.js";

const router = express.Router();

router.use(protect, allowRoles("delivery"), requireApproval);
router.get("/orders", assignedOrders);
router.get("/history", deliveryHistory);
router.patch("/orders/:id/status", updateDeliveryStatus);

export default router;
