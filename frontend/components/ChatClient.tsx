// components/ChatClient.tsx
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { io, Socket } from "socket.io-client";
import { 
  FaArrowLeft, 
  FaPaperPlane, 
  FaUserCircle, 
  FaCircle,
  FaCheck,
  FaCheckDouble 
} from "react-icons/fa";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

interface Message {
  _id: string;
  senderId: string;
  senderRole: "doctor" | "patient";
  text: string;
  read: boolean;
  createdAt: string;
}

interface User {
  _id: string;
  username: string;
  role: string;
  profile: {
    specialty?: string;
    age?: number;
  };
  isOnline: boolean;
}

interface ChatClientProps {
  otherUserId: string;
  otherUser: User | null;
  initialMessages: Message[];
  userRole: "doctor" | "patient";
}

function getAccessToken(): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(/(?:^|; )accessToken=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : "";
}

function getUserIdFromToken(): string {
  const token = getAccessToken();
  if (!token) return "";
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload._id ?? "";
  } catch {
    return "";
  }
}

function buildConversationId(user1: string, user2: string): string {
  const ids = [user1, user2].sort();
  return `conv:${ids[0]}:${ids[1]}`;
}

function formatMessageTime(dateString: string): string {
  const date = new Date(dateString);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

function formatMessageDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  
  const diffDays = Math.floor((today.getTime() - msgDate.getTime()) / 86400000);
  
  if (diffDays === 0) {
    return formatMessageTime(dateString);
  }
  if (diffDays === 1) {
    return `Yesterday ${formatMessageTime(dateString)}`;
  }
  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
}

export function ChatClient({ 
  otherUserId,
  otherUser,
  initialMessages,
  userRole,
}: ChatClientProps) {
  const router = useRouter();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<User | null>(otherUser);
  const [isConnected, setIsConnected] = useState(false);
  const [isOnline, setIsOnline] = useState(otherUser?.isOnline || false);
  const [isTyping, setIsTyping] = useState(false);
  
  // ✅ Client-side only state
  const [isClient, setIsClient] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>("");

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // ✅ Set client-side state after hydration
  useEffect(() => {
    setIsClient(true);
    const userId = getUserIdFromToken();
    setCurrentUserId(userId);
    console.log("💬 ChatClient - Current User ID:", userId);
    console.log("💬 ChatClient - Other User ID:", otherUserId);
  }, [otherUserId]);

  // ✅ Calculate conversation ID after we have currentUserId
  const conversationId = currentUserId && otherUserId 
    ? buildConversationId(currentUserId, otherUserId)
    : "";

  console.log("💬 ChatClient - Conversation ID:", conversationId);

  // ─── Socket.IO Connection ──────────────────────────────────────
  useEffect(() => {
    if (!currentUserId || !otherUserId) return;

    const token = getAccessToken();
    if (!token) {
      console.log("❌ No token found");
      return;
    }

    console.log("🔌 Connecting to Socket.IO...");
    const socketInstance = io(API, {
      auth: { token },
      withCredentials: true,
    });

    socketInstance.on("connect", () => {
      setIsConnected(true);
      console.log("🔌 Socket connected");
      
      if (conversationId) {
        socketInstance.emit("join-conversation", conversationId);
        console.log(`📦 Joined conversation: ${conversationId}`);
      }
    });

    socketInstance.on("disconnect", () => {
      setIsConnected(false);
      console.log("🔌 Socket disconnected");
    });

    socketInstance.on("message:new", (message: Message) => {
      console.log("📨 Received new message via Socket:", message);
      if (message.senderId !== currentUserId) {
        console.log("✅ Adding message to state:", message.text);
        setMessages((prev) => [...prev, message]);
        
        socketInstance.emit("messages:read", {
          conversationId: message.conversationId,
          messageIds: [message._id],
        });
      } else {
        console.log("⏭️ Skipping own message");
      }
    });

    socketInstance.on("user:online", ({ userId, isOnline: online }) => {
      console.log(`👤 User ${userId} is now ${online ? 'online' : 'offline'}`);
      if (userId === otherUserId) {
        setIsOnline(online);
      }
    });

    socketInstance.on("user:typing", ({ userId, isTyping: typing }) => {
      if (userId === otherUserId) {
        setIsTyping(typing);
      }
    });

    setSocket(socketInstance);

    return () => {
      console.log("🔌 Disconnecting socket");
      socketInstance.disconnect();
    };
  }, [currentUserId, otherUserId, conversationId]);

  // ─── Fetch user info if not provided ──────────────────────────
  useEffect(() => {
    if (!user && otherUserId) {
      const fetchUser = async () => {
        try {
          const token = getAccessToken();
          const response = await fetch(`${API}/api/users/${otherUserId}`, {
            headers: { Authorization: `Bearer ${token}` },
            credentials: "include",
          });
          if (response.ok) {
            const data = await response.json();
            setUser(data.user);
            setIsOnline(data.user.isOnline);
          }
        } catch (error) {
          console.error("Error fetching user:", error);
        }
      };
      fetchUser();
    }
  }, [user, otherUserId]);

  // ─── Scroll to bottom ──────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ─── Focus input on load ──────────────────────────────────────
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // ─── Send message ──────────────────────────────────────────────
  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || sending || !currentUserId) return;

    console.log("📤 Sending message...");
    setSending(true);
    setInput("");

    const optimistic: Message = {
      _id: `temp-${Date.now()}`,
      senderId: currentUserId,
      senderRole: userRole,
      text,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      const token = getAccessToken();
      const res = await fetch(`${API}/api/chat/${otherUserId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        body: JSON.stringify({ text }),
      });

      console.log("📤 Send message response status:", res.status);
      const data = await res.json();
      console.log("📤 Send message response data:", data);

      if (!res.ok) throw new Error("Send failed");

      setMessages((prev) =>
        prev.map((m) => (m._id === optimistic._id ? data.message : m))
      );

      socket?.emit("typing", {
        conversationId,
        isTyping: false,
      });

    } catch (error) {
      console.error("❌ Send message error:", error);
      setMessages((prev) => prev.filter((m) => m._id !== optimistic._id));
      setError("Failed to send. Try again.");
    } finally {
      setSending(false);
    }
  }, [input, sending, currentUserId, userRole, otherUserId, socket, conversationId]);

  const handleTyping = useCallback((isTyping: boolean) => {
    if (socket && currentUserId && otherUserId && conversationId) {
      socket.emit("typing", {
        conversationId,
        isTyping,
      });
    }
  }, [socket, currentUserId, otherUserId, conversationId]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }, [sendMessage]);

  const handleInputChange = useCallback((value: string) => {
    setInput(value);
    handleTyping(value.length > 0);
  }, [handleTyping]);

  // ✅ Show loading until client-side is ready
  if (!isClient || !user) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 flex items-center gap-3 flex-shrink-0 shadow-sm">
        <button
          onClick={() => router.back()}
          className="p-1 hover:bg-gray-100 rounded-full transition"
          aria-label="Back"
        >
          <FaArrowLeft className="text-gray-600 text-xl" />
        </button>
        
        <div className="flex-1 flex items-center gap-3">
          <div className="relative">
            <FaUserCircle className="text-4xl text-gray-400" />
            <FaCircle 
              className={`absolute bottom-0 right-0 text-xs ${
                isOnline ? 'text-green-500' : 'text-gray-400'
              }`} 
            />
          </div>
          <div>
            <div className="font-semibold text-gray-800">
              {user.username}
            </div>
            <div className="text-xs text-gray-500">
              {isOnline ? 'Online' : 'Offline'}
              {isTyping && (
                <span className="ml-2 text-primary font-medium">
                  typing...
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="text-xs text-gray-400">
          {isConnected ? 'Connected' : 'Disconnected'}
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="bg-red-50 border-b border-red-200 text-red-600 text-sm px-4 py-2 flex justify-between flex-shrink-0">
          <span>{error}</span>
          <button className="underline" onClick={() => setError("")}>
            Dismiss
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <div className="text-5xl mb-4">💬</div>
            <p className="text-sm">No messages yet</p>
            <p className="text-xs">Say hello to {user.username}</p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isOwn = msg.senderId === currentUserId;
            const showTime = index === 0 || 
              new Date(msg.createdAt).getTime() - new Date(messages[index - 1].createdAt).getTime() > 300000;
            
            return (
              <div key={msg._id}>
                {showTime && (
                  <div className="text-center text-xs text-gray-400 my-2">
                    {formatMessageDate(msg.createdAt)}
                  </div>
                )}
                <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                      isOwn
                        ? "bg-primary text-white rounded-br-sm"
                        : "bg-white text-gray-800 rounded-bl-sm"
                    }`}
                  >
                    <div className="break-words">{msg.text}</div>
                    <div className={`text-[10px] mt-1 flex items-center gap-1 ${
                      isOwn ? "text-white/70" : "text-gray-400"
                    }`}>
                      {formatMessageTime(msg.createdAt)}
                      {isOwn && (
                        <span className="ml-1">
                          {msg._id.startsWith("temp-") ? (
                            <FaCheck className="text-white/50" size={10} />
                          ) : msg.read ? (
                            <FaCheckDouble className="text-white/80" size={10} />
                          ) : (
                            <FaCheck className="text-white/50" size={10} />
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white px-4 py-2.5 rounded-2xl rounded-bl-sm shadow-sm">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t border-gray-200 flex gap-2 flex-shrink-0">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={sending}
          className="flex-1 border border-gray-300 rounded-full px-5 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition disabled:opacity-50 text-sm"
        />
        <button
          onClick={sendMessage}
          disabled={!input.trim() || sending}
          className="bg-primary text-white p-2.5 rounded-full disabled:opacity-50 hover:bg-primary/90 transition flex items-center justify-center w-11 h-11"
        >
          <FaPaperPlane className="text-sm" />
        </button>
      </div>
    </div>
  );
}