import { createExpenditure, getAllExpenditures, getExpenditureById } from "../controllers/expenditureController.js";
import express from "express";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
const router = express.Router();

router.post("/", protect, authorizeRoles('ADMIN', 'BASE_COMMANDER'), createExpenditure);
router.get("/", protect, authorizeRoles('ADMIN', 'BASE_COMMANDER'), getAllExpenditures)
router.get("/:id", protect, authorizeRoles('ADMIN', 'BASE_COMMANDER'), getExpenditureById)
export default router;