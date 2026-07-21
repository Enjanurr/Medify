// controllers/chatController.ts
import { Request, Response } from "express";
import { User, Message, buildConversationId } from "../database/database";

function getParam(param: string | string[] | undefined): string {
  if (!param) return "";
  if (Array.isArray(param)) return param[0];
  return param;
}

// ─── Get all users ─────────────────────────────────────────────
export const getUsers = async (req: Request, res: Response) => {
  try {
    const currentUserId = (req as any).user._id;
    
    // ✅ Exclude current user
    const users = await User.find({ _id: { $ne: currentUserId } })
      .select("-password")
      .lean();

    console.log(`📍 Found ${users.length} users (excluding current)`);
    res.json({ users });
  } catch (error) {
    console.error("getUsers error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── Get messages ──────────────────────────────────────────────
export const getMessages = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user._id;
    const otherUserId = getParam(req.params.otherUserId);

    if (!otherUserId) {
      return res.status(400).json({ message: "User ID required" });
    }

    // ✅ Check if trying to chat with self
    if (userId === otherUserId) {
      return res.status(400).json({ message: "Cannot chat with yourself" });
    }

    const conversationId = buildConversationId(userId, otherUserId);
    console.log(`📥 Fetching messages for conversation: ${conversationId}`);

    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .lean();

    console.log(`📥 Found ${messages.length} messages`);

    // Mark messages as read
    const result = await Message.updateMany(
      { conversationId, senderId: otherUserId, read: false },
      { $set: { read: true }, $addToSet: { readBy: userId } }
    );
    console.log(`📖 Marked ${result.modifiedCount} messages as read`);

    // Update unread count
    await User.findByIdAndUpdate(userId, { unreadCount: 0 });

    res.json({ messages, conversationId });
  } catch (error) {
    console.error("getMessages error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── Send message ──────────────────────────────────────────────
// controllers/chatController.ts
export const sendMessage = async (req: Request, res: Response) => {
  try {
    const senderId = (req as any).user._id;
    const receiverId = getParam(req.params.receiverId);
    const { text } = req.body;

    console.log(`📤 Sending message from ${senderId} to ${receiverId}`);

    if (!text?.trim()) {
      return res.status(400).json({ message: "Message text is required" });
    }

    if (!receiverId) {
      return res.status(400).json({ message: "Receiver ID required" });
    }

    if (senderId === receiverId) {
      return res.status(400).json({ message: "Cannot send message to yourself" });
    }

    const sender = await User.findById(senderId);
    if (!sender) {
      return res.status(404).json({ message: "Sender not found" });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ message: "Receiver not found" });
    }

    const conversationId = buildConversationId(senderId, receiverId);
    console.log(`💬 Conversation ID: ${conversationId}`);

    const message = await Message.create({
      conversationId,
      senderId,
      senderRole: sender.role,
      text: text.trim(),
      read: false,
      readBy: [senderId],
    });

    console.log(`✅ Message created: ${message._id}`);

    // Increment receiver's unread count
    await User.findByIdAndUpdate(receiverId, { $inc: { unreadCount: 1 } });

    // ✅ Get Socket.IO instance
    const io = req.app.get("io");
    console.log(`🔌 Socket.IO instance: ${io ? 'Available' : 'NOT Available'}`);
    
    if (io) {
      // ✅ Get all rooms and their clients
      const rooms = io.sockets.adapter.rooms;
      console.log(`📋 All rooms:`, Array.from(rooms.keys()));
      
      // ✅ Check if conversation room has clients
      const roomClients = rooms.get(conversationId);
      console.log(`👥 Clients in room ${conversationId}: ${roomClients ? roomClients.size : 0}`);
      
      // ✅ Emit to conversation room
      console.log(`📤 Emitting message to room: ${conversationId}`);
      io.to(conversationId).emit("message:new", message);
      console.log(`✅ Message emitted to room: ${conversationId}`);
      
      // ✅ Send unread count update to receiver
      const updatedUser = await User.findById(receiverId);
      console.log(`📤 Emitting unread update to receiver: ${receiverId}`);
      io.to(receiverId).emit("unread:update", {
        conversationId,
        unreadCount: updatedUser?.unreadCount || 0,
      });
    } else {
      console.log("❌ Socket.IO not available");
    }

    res.status(201).json({ message });
  } catch (error) {
    console.error("sendMessage error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── Get unread count ──────────────────────────────────────────
export const getUnreadCount = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user._id;
    const user = await User.findById(userId);
    res.json({ unreadCount: user?.unreadCount || 0 });
  } catch (error) {
    console.error("getUnreadCount error:", error);
    res.status(500).json({ message: "Server error" });
  }
};