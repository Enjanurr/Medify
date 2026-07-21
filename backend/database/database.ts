// database/database.ts
import mongoose, { Schema, Document } from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const CONNECTION_STRING = process.env.CONNECTION_STRING || "mongodb://localhost:27017/medify";

// ─── User Interface ──────────────────────────────────────────────
export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  role: "patient" | "doctor";
  profile: {
    specialty?: string;
    age?: number;
  };
  isOnline: boolean;
  lastSeen: Date;
  unreadCount: number;
}

// ─── Message Interface ────────────────────────────────────────────
export interface IMessage extends Document {
  conversationId: string;
  senderId: string;
  senderRole: "patient" | "doctor";
  text: string;
  read: boolean;
  readBy: string[];
  createdAt: Date;
}

// ─── ChatSession Interface ────────────────────────────────────────
export interface IChatMessage {
  role: "human" | "ai";
  content: string;
  ts: Date;
}

export interface IChatSession extends Document {
  patientId: string;
  sessionId: string;
  messages: IChatMessage[];
  updatedAt: Date;
}

// ─── User Schema ──────────────────────────────────────────────────
const userSchema = new Schema<IUser>(
  {
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["patient", "doctor"], default: "patient" },
    profile: {
      specialty: String,
      age: Number,
    },
    isOnline: { type: Boolean, default: false },
    lastSeen: { type: Date, default: Date.now },
    unreadCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// ─── Message Schema ──────────────────────────────────────────────
const messageSchema = new Schema<IMessage>(
  {
    conversationId: { type: String, required: true },
    senderId: { type: String, required: true },
    senderRole: { type: String, enum: ["patient", "doctor"], required: true },
    text: { type: String, required: true },
    read: { type: Boolean, default: false },
    readBy: { type: [String], default: [] },
  },
  { timestamps: true }
);

// ─── ChatSession Schema ──────────────────────────────────────────
const ChatSessionSchema = new Schema<IChatSession>(
  {
    patientId: { 
      type: String, 
      required: true
      // ✅ No index: true here
    },
    sessionId: { 
      type: String, 
      required: true,
      unique: true // ✅ Creates index
      // ✅ No index: true here
    },
    messages: [
      {
        role: { type: String, enum: ["human", "ai"], required: true },
        content: { type: String, required: true },
        ts: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────
// ✅ All indexes defined here (no duplicates)
messageSchema.index({ conversationId: 1, createdAt: 1 });
messageSchema.index({ senderId: 1 });

// ✅ Only define indexes that aren't already created by field options
// sessionId is already unique (creates index), so don't re-index
// patientId needs an index for queries
ChatSessionSchema.index({ patientId: 1 });

// ─── Models ────────────────────────────────────────────────────────
export const User = mongoose.model<IUser>("User", userSchema);
export const Message = mongoose.model<IMessage>("Message", messageSchema);
export const ChatSession = mongoose.model<IChatSession>("ChatSession", ChatSessionSchema);

// ─── Helper ────────────────────────────────────────────────────────
export function buildConversationId(user1: string, user2: string): string {
  const ids = [user1, user2].sort();
  return `conv:${ids[0]}:${ids[1]}`;
}

// ─── Connect ──────────────────────────────────────────────────────
export const ConnectDb = async () => {
  try {
    await mongoose.connect(CONNECTION_STRING);
    console.log("✅ Database connected");
  } catch (error) {
    console.log("❌ Database connection failed", error);
    process.exit(1);
  }
};