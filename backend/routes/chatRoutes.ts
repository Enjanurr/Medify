// routes/chatRoutes.ts
import { Router } from "express";
import { protect } from "../middleware/authMiddleware";
import { getUsers, getMessages, sendMessage, getUnreadCount } from "../controllers/chatController";

const router = Router();

router.use(protect);

router.get("/users", getUsers);
router.get("/unread", getUnreadCount);
router.get("/:otherUserId", getMessages);    // 👈 otherUserId is a string
router.post("/:receiverId", sendMessage);    // 👈 receiverId is a string

export default router;