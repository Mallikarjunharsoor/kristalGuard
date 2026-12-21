import { createAssignment, getAllAssignments, getAssignmentById, returnAssignment } from "../controllers/assignmentController.js";
import {protect, authorizeRoles} from "../middleware/authMiddleware.js";
import express from "express";

const router = express.Router();

router.post("/", protect, authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"), createAssignment);
router.get("/", protect, authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"), getAllAssignments);
router.get("/:id", protect, authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"), getAssignmentById);
router.post("/:id/return", protect, authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"), returnAssignment);

export default router;