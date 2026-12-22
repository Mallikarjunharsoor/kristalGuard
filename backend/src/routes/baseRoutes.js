import express from 'express';
import { createBase, getAllBases, getBaseById, updateBase, deleteBase } from '../controllers/baseController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, authorizeRoles('ADMIN'), createBase);
router.get('/:id', protect, authorizeRoles('ADMIN'), getBaseById);
router.get('/', protect, authorizeRoles('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'), getAllBases);
router.patch('/:id', protect, authorizeRoles('ADMIN'), updateBase);
router.delete('/:id', protect, authorizeRoles('ADMIN'), deleteBase);
export default router;