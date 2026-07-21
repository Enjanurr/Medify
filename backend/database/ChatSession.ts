// database/ChatSession.ts
import mongoose, { Schema, Document } from "mongoose";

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

const ChatSessionSchema = new Schema<IChatSession>(
  {
    patientId: { type: String, required: true, index: true },
    sessionId: { type: String, required: true, unique: true },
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

export const ChatSession = mongoose.model<IChatSession>("ChatSession", ChatSessionSchema);