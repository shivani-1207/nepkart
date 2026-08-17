import express from "express";
import { createRazorpayOrder, markPaymentFailed, paymentWebhook, verifyPayment } from "../controllers/paymentController.js";
import { protect } from "../middleware/auth.js";
import { allowRoles } from "../middleware/roleCheck.js";

const router = express.Router();

router.post("/webhook", paymentWebhook);
router.post("/create-order", protect, allowRoles("customer"), createRazorpayOrder);
router.post("/verify", protect, allowRoles("customer"), verifyPayment);
router.post("/failed", protect, allowRoles("customer"), markPaymentFailed);

export default router;
