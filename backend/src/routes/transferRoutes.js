import { createTransfer, getAllTransfers, getTransferById } from "../controllers/transferController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import express from "express";

const router = express.Router();

router.post("/", protect, authorizeRoles("ADMIN","BASE_COMMANDER","LOGISTICS_OFFICER"), createTransfer);
router.get("/", protect, authorizeRoles("ADMIN","BASE_COMMANDER","LOGISTICS_OFFICER"), getAllTransfers);
router.get("/:id", protect, authorizeRoles("ADMIN","BASE_COMMANDER","LOGISTICS_OFFICER"), getTransferById);

export default router;