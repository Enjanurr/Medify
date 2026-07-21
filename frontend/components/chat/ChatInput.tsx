// components/chat/ChatInput.tsx
"use client";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  isSending: boolean;
  placeholder?: string;
}

export function ChatInput({ 
  value, 
  onChange, 
  onSend, 
  onKeyDown, 
  isSending,
  placeholder = "Type your message..." 
}: ChatInputProps) {
  return (
    <div className="p-3 bg-white flex gap-2 border-t flex-shrink-0">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        disabled={isSending}
        className="flex-1 border rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
      />
      <button
        onClick={onSend}
        disabled={!value.trim() || isSending}
        className="bg-primary text-white px-4 rounded-xl disabled:opacity-50 hover:bg-primary/90 transition"
      >
        {isSending ? "..." : "Send"}
      </button>
    </div>
  );
}