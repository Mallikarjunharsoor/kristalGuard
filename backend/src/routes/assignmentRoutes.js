import { createAssignment, getAllAssignments, getAssignmentById, returnAssignment } from "../controllers/assignmentController.js";
import {protect, authorizeRoles} from "../middleware/authMiddleware.js";
import express from "express";

const router = express.Router();

router.post("/", protect, authorizeRoles("ADMIN", "BASE_COMMANDER"), createAssignment);
router.get("/", protect, authorizeRoles("ADMIN", "BASE_COMMANDER"), getAllAssignments);
router.get("/:id", protect, authorizeRoles("ADMIN", "BASE_COMMANDER"), getAssignmentById);
router.post("/:id/return", protect, authorizeRoles("ADMIN", "BASE_COMMANDER"), returnAssignment);

export default router;