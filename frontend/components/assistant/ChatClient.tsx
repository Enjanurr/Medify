// components/assistant/ChatClient.tsx
"use client";

import { useState, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import ChatHeader from "./ChatHeader";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  toolsUsed?: string[];
  ts: Date;
}

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081";

function getAccessToken(): string {
  if (typeof document === "undefined") {
    console.log("🔍 getAccessToken: document is undefined (server)");
    return "";
  }
  const match = document.cookie.match(/(?:^|; )accessToken=([^;]*)/);
  const token = match ? decodeURIComponent(match[1]) : "";
  console.log("🔍 getAccessToken: token exists?", !!token);
  return token;
}

// Generate a session ID for this chat thread
const SESSION_ID = typeof window !== "undefined" 
  ? localStorage.getItem("medifySessionId") || (() => {
      const id = uuidv4();
      localStorage.setItem("medifySessionId", id);
      return id;
    })()
  : uuidv4();

console.log("📋 Session ID:", SESSION_ID);

export default function ChatClient() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm MedifyAI 👋\n\nI can help you assess your symptoms, find available doctors, and book appointments.\n\nHow are you feeling today?",
      ts: new Date(),
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendMessage = useCallback(
    async (text: string) => {
      // Check if text is empty
      if (!text || !text.trim()) {
        console.error("❌ Empty message");
        return;
      }

      if (loading) {
        console.log("⏳ Already loading, skipping");
        return;
      }

      setError("");

      // Add user message (optimistic)
      const userMsg: Message = {
        id: uuidv4(),
        role: "user",
        content: text.trim(),
        ts: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setLoading(true);

      // Add placeholder for AI response
      const placeholderId = uuidv4();
      setMessages((prev) => [
        ...prev,
        { id: placeholderId, role: "assistant", content: "", ts: new Date() },
      ]);

      try {
        const token = getAccessToken();
        console.log("🔑 Token exists:", !!token);
        
        if (!token) {
          throw new Error("No authentication token found. Please login again.");
        }

        const requestBody = {
          message: text.trim(),
          sessionId: SESSION_ID,
        };
        
        console.log("📤 Sending request to:", `${API}/api/chat/assistant`);
        console.log("📤 Request body:", requestBody);

        const res = await fetch(`${API}/api/chat/assistant`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
          body: JSON.stringify(requestBody),
        });

        console.log("📥 Response status:", res.status);

        // Get response text
        const responseText = await res.text();
        console.log("📥 Response text:", responseText);

        let data;
        try {
          data = JSON.parse(responseText);
        } catch (e) {
          console.error("❌ Failed to parse response:", responseText);
          throw new Error(`Server returned invalid response: ${responseText.substring(0, 100)}`);
        }

        if (!res.ok) {
          console.error("❌ Error response:", data);
          throw new Error(data.message || `Server error: ${res.status}`);
        }

        console.log("✅ Response data:", data);

        // Replace placeholder with real response
        setMessages((prev) =>
          prev.map((m) =>
            m.id === placeholderId
              ? {
                  ...m,
                  content: data.reply || "I'm sorry, I couldn't process that request.",
                  toolsUsed: data.toolsUsed || [],
                  ts: new Date(),
                }
              : m
          )
        );
      } catch (error: any) {
        console.error("❌ Chat error:", error);
        setMessages((prev) => prev.filter((m) => m.id !== placeholderId));
        setError(error.message || "Failed to send message. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [loading]
  );

  return (
    <div className="flex flex-col h-screen bg-gray-100 max-w-4xl mx-auto shadow-lg">
      <ChatHeader />

      {error && (
        <div className="bg-red-50 border-b border-red-200 text-red-600 text-sm px-4 py-2 flex justify-between flex-shrink-0">
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            className="underline hover:text-red-800"
          >
            Dismiss
          </button>
        </div>
      )}

      <ChatMessages messages={messages} loading={loading} />
      <ChatInput onSend={sendMessage} disabled={loading} />
    </div>
  );
}