// src/server.ts
import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import { ConnectDb } from "../database/database";
import authRoutes from "../routes/authRoutes";
import chatRoutes from "../routes/chatRoutes";
import userRoutes from "../routes/userRoutes";
import assistantRoutes from "../routes/assistantRoutes";
import { handleSocketConnection } from "../socket/socketHandler";

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 8081;

// ─── Socket.IO Setup ──────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    credentials: true,
  },
});

app.set("io", io);

// ─── Middleware ──────────────────────────────────────────────
app.use(cors({ 
  origin: "http://localhost:3000", 
  credentials: true 
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    version: "1.0.0"
  });
});

// ─── Routes ──────────────────────────────────────────────────
console.log("📌 Registering routes...");
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chat", assistantRoutes); // ✅ Assistant routes FIRST
app.use("/api/chat", chatRoutes);
console.log("✅ Routes registered");

// ─── Socket.IO Connection ────────────────────────────────────
io.on("connection", (socket) => {
  console.log("🔌 New socket connection:", socket.id);
  handleSocketConnection(io, socket);
});

// ─── Start Server ────────────────────────────────────────────
ConnectDb().then(() => {
  server.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`🔌 Socket.IO ready`);
  });
});