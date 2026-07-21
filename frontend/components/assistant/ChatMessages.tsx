// components/assistant/ChatMessages.tsx
"use client";

import { useEffect, useRef } from "react";
import { FaUserCircle, FaRobot } from "react-icons/fa";
import { Message } from "./ChatClient";

interface ChatMessagesProps {
  messages: Message[];
  loading: boolean;
}

export default function ChatMessages({ messages, loading }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatToolsUsed(tools: string[] | undefined): string {
    if (!tools || tools.length === 0) return "";
    return tools.join(", ");
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => {
        const isUser = message.role === "user";

        return (
          <div
            key={message.id}
            className={`flex items-start gap-3 ${
              isUser ? "flex-row-reverse" : ""
            }`}
          >
            {/* Avatar */}
            <div
              className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                isUser ? "bg-gray-300" : "bg-primary/20"
              }`}
            >
              {isUser ? (
                <FaUserCircle className="text-2xl text-gray-600" />
              ) : (
                <FaRobot className="text-2xl text-primary" />
              )}
            </div>

            {/* Message */}
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm shadow-sm ${
                isUser
                  ? "bg-primary text-white rounded-br-sm"
                  : "bg-white text-gray-800 rounded-bl-sm"
              }`}
            >
              <div className="whitespace-pre-wrap break-words">
                {message.content}
              </div>

              {/* Tools Used Badge */}
              {message.toolsUsed && message.toolsUsed.length > 0 && (
                <div className="mt-2 text-[10px] opacity-70 border-t border-white/20 pt-1.5">
                  Used: {formatToolsUsed(message.toolsUsed)}
                </div>
              )}

              {/* Timestamp */}
              <div
                className={`text-[10px] mt-1 ${
                  isUser ? "text-white/70" : "text-gray-400"
                }`}
              >
                {formatTime(message.ts)}
              </div>
            </div>
          </div>
        );
      })}

      {/* Loading indicator */}
      {loading && (
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
            <FaRobot className="text-2xl text-primary" />
          </div>
          <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}