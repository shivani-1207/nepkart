import express from "express";
import { body } from "express-validator";
import { login, me, register, requestOtp, requestPasswordReset, resetPassword, updateProfile, verifyOtp } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.post(
  "/register",
  [
    body("name").notEmpty().withMessage("Name is required."),
    body("phone").isMobilePhone("any").withMessage("Valid phone number is required."),
    body("role").optional().isIn(["customer", "shopkeeper", "delivery"]),
    body("password").optional().isLength({ min: 6 }).withMessage("Password must be at least 6 characters.")
  ],
  validate,
  register
);

router.post(
  "/login",
  [
    body("emailOrPhone").notEmpty().withMessage("Email or phone is required."),
    body("password").notEmpty().withMessage("Password is required.")
  ],
  validate,
  login
);

router.post("/forgot-password", [body("email").isEmail().withMessage("Valid email is required.")], validate, requestPasswordReset);
router.post(
  "/reset-password",
  [
    body("email").isEmail().withMessage("Valid email is required."),
    body("otp").isLength({ min: 6, max: 6 }).withMessage("OTP must be 6 digits."),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters.")
  ],
  validate,
  resetPassword
);

router.post(
  "/otp/request",
  [
    body("channel").optional().isIn(["email", "phone"]),
    body("email").optional().isEmail().withMessage("Valid email is required."),
    body("phone").optional().isMobilePhone("any").withMessage("Valid phone number is required.")
  ],
  validate,
  requestOtp
);
router.post(
  "/otp/verify",
  [
    body("channel").optional().isIn(["email", "phone"]),
    body("email").optional().isEmail().withMessage("Valid email is required."),
    body("phone").optional().isMobilePhone("any").withMessage("Valid phone number is required."),
    body("otp").isLength({ min: 6, max: 6 }).withMessage("OTP must be 6 digits.")
  ],
  validate,
  verifyOtp
);
router.get("/me", protect, me);
router.put("/profile", protect, updateProfile);

export default router;
