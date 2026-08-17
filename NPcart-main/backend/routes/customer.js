import express from "express";
import { listApprovedShops, orderHistory, shopDetails } from "../controllers/customerController.js";
import { protect } from "../middleware/auth.js";
import { allowRoles } from "../middleware/roleCheck.js";

const router = express.Router();

router.get("/shops", listApprovedShops);
router.get("/shops/:id", shopDetails);
router.get("/orders", protect, allowRoles("customer"), orderHistory);

export default router;
