import express from "express";
import { createAsset, getAllAssets, getAssetById, updateAsset, deleteAsset } from "../controllers/assetController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("ADMIN"), createAsset);
router.get("/", protect, authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"), getAllAssets);
router.get("/:id", protect, authorizeRoles("ADMIN"), getAssetById);
router.patch("/:id", protect, authorizeRoles("ADMIN"), updateAsset);
router.delete("/:id", protect, authorizeRoles("ADMIN"), deleteAsset);

export default router;