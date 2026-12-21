import {protect, authorizeRoles } from '../middleware/authMiddleware.js';
import {createPurchase, getAllPurchases, getPurchaseById} from '../controllers/purchaseController.js'
import express from 'express';

const router = express.Router();

router.post("/", protect, authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"), createPurchase);
router.get("/", protect, authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"), getAllPurchases);
router.get("/:id", protect, authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"), getPurchaseById);
export default router;