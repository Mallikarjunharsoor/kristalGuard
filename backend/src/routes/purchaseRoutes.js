import {protect, authorizeRoles } from '../middleware/authMiddleware.js';
import {createPurchase} from '../controllers/purchaseController.js'
import express from 'express';

const router = express.Router();

router.post("/", protect, authorizeRoles("ADMIN"), createPurchase);

export default router;