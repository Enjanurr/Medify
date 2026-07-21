// components/chat/ChatMessages.tsx
"use client";

import { Message } from "@/types/chat";

interface ChatMessagesProps {
  messages: Message[];
  currentUserId: string;
  bottomRef: React.RefObject<HTMLDivElement>;
}

export function ChatMessages({ messages, currentUserId, bottomRef }: ChatMessagesProps) {
  if (messages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-4 flex items-center justify-center">
        <div className="text-center text-gray-400 text-sm">
          No messages yet. Start the conversation!
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      {messages.map((msg) => {
        const isOwn = msg.senderId === currentUserId;
        return (
          <div
            key={msg._id}
            className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow
                ${
                  isOwn
                    ? "bg-primary text-white rounded-br-sm"
                    : "bg-white text-gray-800 rounded-bl-sm"
                }`}
            >
              {msg.text}
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}