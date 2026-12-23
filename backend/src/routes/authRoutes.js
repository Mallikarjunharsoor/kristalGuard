import express from "express";
import { loginLimiter } from "../middleware/rateLimitMiddleware.js";
import {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    getAllUsers,
    deleteUser
} from "../controllers/authController.js";
import {protect, authorizeRoles} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", protect, authorizeRoles("ADMIN"), registerUser );
router.post("/login", loginLimiter, loginUser);
router.post("/logout", logoutUser);
router.get( "/users", protect, authorizeRoles("ADMIN"), getAllUsers);
router.get("/me", protect, getCurrentUser);
router.delete( "/users/:id", protect, authorizeRoles("ADMIN"), deleteUser);

export default router;