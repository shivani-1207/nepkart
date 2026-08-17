import express from "express";
import { createReview, deleteReview, productReviews } from "../controllers/reviewController.js";
import { protect } from "../middleware/auth.js";
import { allowRoles } from "../middleware/roleCheck.js";

const router = express.Router();

router.get("/product/:productId", productReviews);
router.post("/", protect, allowRoles("customer"), createReview);
router.delete("/:id", protect, allowRoles("admin"), deleteReview);

export default router;
