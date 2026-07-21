// controllers/assistantController.ts
import { Request, Response } from "express";
import { runMedifyAgent } from "../ai/agent";

export const chatWithAssistant = async (req: Request, res: Response) => {
  try {
    console.log("📥 ====== ASSISTANT REQUEST ======");
    console.log("📥 Body:", req.body);
    
    const patientId = (req as any).user?._id;
    const { message, sessionId } = req.body;

    // Validation
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ 
        message: "Message is required and must be a string"
      });
    }

    if (!message.trim()) {
      return res.status(400).json({ 
        message: "Message cannot be empty"
      });
    }

    if (!sessionId) {
      return res.status(400).json({ 
        message: "Session ID is required"
      });
    }

    if (!patientId) {
      return res.status(401).json({ 
        message: "Unauthorized - Please login again"
      });
    }

    console.log(`🤖 Assistant chat - Patient: ${patientId}, Session: ${sessionId}`);
    console.log(`📝 Message: ${message}`);

    // ✅ Use the real AI agent
    const result = await runMedifyAgent({
      patientId: patientId.toString(),
      sessionId,
      message: message.trim(),
    });

    console.log(`✅ Reply sent, tools used: ${result.toolsUsed.join(", ") || "none"}`);

    res.json({
      reply: result.reply,
      toolsUsed: result.toolsUsed,
    });

  } catch (error: any) {
    console.error("❌ Assistant chat error:", error);
    res.status(500).json({
      message: error.message || "Failed to process your request",
    });
  }
};