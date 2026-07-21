// components/chat/ChatHeader.tsx
"use client";

interface ChatHeaderProps {
  userName: string;
  isOnline: boolean;
  onBack: () => void;
  subtitle?: string;
  isConnected?: boolean;
}

export function ChatHeader({ 
  userName, 
  isOnline, 
  onBack, 
  subtitle,
  isConnected = false 
}: ChatHeaderProps) {
  return (
    <div className="bg-primary text-white p-4 font-semibold flex items-center gap-2 flex-shrink-0">
      <button
        onClick={onBack}
        className="mr-1 opacity-70 hover:opacity-100 transition"
        aria-label="Back"
      >
        ←
      </button>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span>{userName}</span>
          <span className="text-sm font-normal opacity-75">
            {isOnline ? '🟢 Online' : '⚪ Offline'}
          </span>
        </div>
        {subtitle && (
          <div className="text-xs font-normal opacity-75">{subtitle}</div>
        )}
      </div>
      <div className="text-xs opacity-50">
        {isConnected ? '🔵 Connected' : '⚪ Disconnected'}
      </div>
    </div>
  );
}