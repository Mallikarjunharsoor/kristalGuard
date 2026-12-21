import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import { getAllStockMovements, getStockMovementById } from "../controllers/stockMovementController.js";
import express from "express";

const router = express.Router();
router.get("/", protect, authorizeRoles('ADMIN'), getAllStockMovements);
router.get("/:id", protect, authorizeRoles('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'), getStockMovementById);

export default router;
