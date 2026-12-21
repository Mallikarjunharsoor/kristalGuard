import { createExpenditure } from "../controllers/expenditureController.js";
import express from "express";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
const router = express.Router();
router.post("/", protect, authorizeRoles('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'), createExpenditure);

export default router;