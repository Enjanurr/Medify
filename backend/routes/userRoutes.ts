// routes/userRoutes.ts
import { Router } from "express";
import { protect } from "../middleware/authMiddleware";
import {
  getPatients,
  getDoctors,
  getAllUsers,
  getUserById,
  getCurrentUser,
  updateUser,
} from "../controllers/userControllers";

const router = Router();

// All routes require authentication
router.use(protect);

// ─── Get users by role ──────────────────────────────────────
router.get("/patients", getPatients);
router.get("/doctors", getDoctors);

// ─── Get all users (optional role filter) ──────────────────
router.get("/all", getAllUsers);

// ─── Get current user ──────────────────────────────────────
router.get("/me", getCurrentUser);

// ─── Get user by ID ────────────────────────────────────────
router.get("/:userId", getUserById);

// ─── Update user ────────────────────────────────────────────
router.put("/me", updateUser);

export default router;