// routes/assistantRoutes.ts
import { Router } from "express";
import { protect } from "../middleware/authMiddleware";
import { chatWithAssistant   } from "../controllers/assistantController";

const router = Router();

// ✅ Public test routes (no auth)
router.get("/test", (req, res) => {
  res.json({ 
    success: true, 
    message: "Assistant routes are working!",
    timestamp: new Date().toISOString()
  });
});

router.post("/test", (req, res) => {
  console.log("📥 Test POST hit!");
  console.log("📥 Body:", req.body);
  res.json({ 
    success: true, 
    message: "Assistant POST test works!",
    received: req.body 
  });
});

// ✅ Main assistant endpoint (with auth)
router.post("/assistant", protect, chatWithAssistant);

export default router;