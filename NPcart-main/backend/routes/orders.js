import express from "express";
import { body } from "express-validator";
import { cancelOrder, createOrder, getOrder } from "../controllers/orderController.js";
import { protect } from "../middleware/auth.js";
import { allowRoles } from "../middleware/roleCheck.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.use(protect);
router.post(
  "/",
  allowRoles("customer"),
  [
    body("shop").notEmpty(),
    body("items").isArray({ min: 1 }),
    body("paymentMethod").isIn(["COD", "Online"]),
    body("deliveryAddress.line1").trim().notEmpty().withMessage("Delivery address is required.")
  ],
  validate,
  createOrder
);
router.get("/:id", getOrder);
router.patch("/:id/cancel", allowRoles("customer"), cancelOrder);

export default router;
