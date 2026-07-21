// types/chat.ts
export interface Message {
  _id: string;
  senderId: string;
  senderRole: "doctor" | "patient";
  text: string;
  read: boolean;
  readBy: string[];
  createdAt: string;
  updatedAt: string;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  role: "doctor" | "patient" | "healthworker";
  phoneNumber?: string;
  profile: {
    // Patient
    age?: number;
    bloodType?: string;
    medicalHistory?: string[];
    emergencyContact?: {
      name: string;
      phone: string;
      relationship: string;
    };
    // Doctor
    specialty?: string;
    licenseNumber?: string;
    yearsExperience?: number;
    hospital?: string;
    consultationFee?: number;
    // Healthworker
    department?: string;
    employeeId?: string;
    position?: string;
  };
  isOnline: boolean;
  lastSeen: string;
  unreadCount: number;
  settings: {
    notifications: boolean;
    theme: "light" | "dark";
  };
}

export interface Conversation {
  conversationId: string;
  otherUser: User;
  lastMessage: {
    text: string;
    senderId: string;
    createdAt: string;
    isOwn: boolean;
  };
  unreadCount: number;
}