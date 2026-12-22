import express from "express";
import { getDashboardStats, getRecentActivities } from "../controllers/dashboardController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/stats",protect,authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"),getDashboardStats);
router.get("/recent-activities",protect,authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"),getRecentActivities);
export default router;