import { Router } from "express";
import { body } from "express-validator";
import { forgotPassword, getMe, googleLogin, login, signup } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";

const router = Router();

router.post(
  "/signup",
  [
    body("fullName").trim().notEmpty().withMessage("Name is required"),
    body("email").trim().normalizeEmail().isEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters")
  ],
  validate,
  signup
);
router.post(
  "/login",
  [body("email").trim().normalizeEmail().isEmail(), body("password").notEmpty()],
  validate,
  login
);
router.post("/google", googleLogin);
router.post("/forgot-password", [body("email").trim().normalizeEmail().isEmail()], validate, forgotPassword);
router.get("/me", protect, getMe);

export default router;
