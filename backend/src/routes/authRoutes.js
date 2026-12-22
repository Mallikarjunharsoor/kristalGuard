import express from "express";
import { loginLimiter } from "../middleware/rateLimitMiddleware.js";
import {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
} from "../controllers/authController.js";
import {protect} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginLimiter, loginUser);
router.post("/logout", logoutUser);

router.get("/me", protect, getCurrentUser);

export default router;