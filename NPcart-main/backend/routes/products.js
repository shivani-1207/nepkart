import express from "express";
import { getProduct, listProducts } from "../controllers/productController.js";

const router = express.Router();

router.get("/", listProducts);
router.get("/:id", getProduct);

export default router;
