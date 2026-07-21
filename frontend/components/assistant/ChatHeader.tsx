// components/assistant/ChatHeader.tsx
"use client";

import { useRouter } from "next/navigation";
import { FaArrowLeft, FaRobot } from "react-icons/fa";

export default function ChatHeader() {
  const router = useRouter();

  return (
    <div className="bg-primary text-white p-4 flex items-center gap-3 flex-shrink-0 shadow-md">
      <button
        onClick={() => router.back()}
        className="p-1 hover:bg-white/10 rounded-full transition"
        aria-label="Back"
      >
        <FaArrowLeft className="text-xl" />
      </button>

      <div className="flex items-center gap-3">
        <div className="bg-white/20 p-2 rounded-full">
          <FaRobot className="text-2xl" />
        </div>
        <div>
          <div className="font-semibold text-lg">MedifyAI</div>
          <div className="text-xs opacity-80">Your Medical Assistant</div>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
        </span>
        <span className="text-xs opacity-75">Online</span>
      </div>
    </div>
  );
}