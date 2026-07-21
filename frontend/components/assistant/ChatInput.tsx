// components/assistant/ChatInput.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { FaPaperPlane } from "react-icons/fa";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled: boolean;
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    const text = input.trim();
    if (!text || disabled) return;
    onSend(text);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="p-3 bg-white border-t border-gray-200 flex gap-2 flex-shrink-0">
      <input
        ref={inputRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Describe your symptoms or ask about doctors..."
        disabled={disabled}
        className="flex-1 border border-gray-300 rounded-full px-5 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition disabled:opacity-50 text-sm"
      />
      <button
        onClick={handleSubmit}
        disabled={!input.trim() || disabled}
        className="bg-primary text-white p-2.5 rounded-full disabled:opacity-50 hover:bg-primary/90 transition flex items-center justify-center w-11 h-11"
      >
        <FaPaperPlane className="text-sm" />
      </button>
    </div>
  );
}