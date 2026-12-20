import {createInventory, getAllInventory, getInventoryById } from '../controllers/inventoryController.js';
import express from 'express';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();
router.post('/', protect, authorizeRoles('ADMIN'), createInventory);
router.get('/', protect, authorizeRoles('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'), getAllInventory);
router.get('/:id', protect, authorizeRoles('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'), getInventoryById);

export default router;