// socket/socketHandler.ts
import { Server, Socket } from "socket.io";
import { User, Message } from "../database/database";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "secret123";
const onlineUsers = new Map<string, string>();

export const handleSocketConnection = (io: Server, socket: Socket) => {
  console.log(`🔌 User connected: ${socket.id}`);

  const token = socket.handshake.auth.token;
  console.log("🔑 Token received:", token ? "Yes" : "No");
  
  if (!token) {
    console.log("❌ No token provided, disconnecting");
    socket.disconnect();
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const userId = decoded._id;
    console.log(`✅ User authenticated: ${userId}`);

    onlineUsers.set(userId, socket.id);
    socket.data.userId = userId;

    User.findByIdAndUpdate(userId, {
      isOnline: true,
      lastSeen: new Date(),
    }).then(() => {
      io.emit("user:online", { userId, isOnline: true });
      console.log(`📢 User ${userId} is now online`);
    });

  } catch (error) {
    console.log("❌ Invalid token, disconnecting");
    socket.disconnect();
    return;
  }

  // ─── Join conversation room ──────────────────────────────────
  socket.on("join-conversation", (conversationId: string) => {
    console.log(`📦 User ${socket.data.userId} joining room: ${conversationId}`);
    socket.join(conversationId);
    
    // ✅ Verify the user is in the room
    const rooms = socket.rooms;
    console.log(`📋 User ${socket.data.userId} is now in rooms:`, Array.from(rooms));
    
    // ✅ Get all users in this conversation
    const roomClients = io.sockets.adapter.rooms.get(conversationId);
    console.log(`👥 Users in room ${conversationId}: ${roomClients ? roomClients.size : 0}`);
  });

  socket.on("leave-conversation", (conversationId: string) => {
    socket.leave(conversationId);
    console.log(`📤 User left room: ${conversationId}`);
  });

  socket.on("typing", ({ conversationId, isTyping }) => {
    socket.to(conversationId).emit("user:typing", {
      userId: socket.data.userId,
      isTyping,
    });
  });

  socket.on("messages:read", async ({ conversationId, messageIds }) => {
    try {
      const result = await Message.updateMany(
        { _id: { $in: messageIds }, read: false },
        { $set: { read: true } }
      );
      console.log(`📖 Marked ${result.modifiedCount} messages as read`);
      io.to(conversationId).emit("messages:read", { messageIds });
    } catch (error) {
      console.error("Mark read error:", error);
    }
  });

  socket.on("disconnect", async () => {
    const userId = socket.data.userId;
    if (userId) {
      onlineUsers.delete(userId);
      console.log(`🔴 User ${userId} disconnected`);
      
      await User.findByIdAndUpdate(userId, {
        isOnline: false,
        lastSeen: new Date(),
      });

      io.emit("user:online", { userId, isOnline: false });
    }
  });
};

export const isUserOnline = (userId: string): boolean => {
  return onlineUsers.has(userId);
};

export const getUserSocketId = (userId: string): string | undefined => {
  return onlineUsers.get(userId);
};