// components/DoctorListClient.tsx
"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DoctorCard } from "@/components/ui/DoctorCard";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";

interface Doctor {
  _id: string;
  username: string;
  email: string;
  role: string;
  profile: {
    specialty?: string;
    licenseNumber?: string;
    yearsExperience?: number;
    hospital?: string;
    consultationFee?: number;
  };
  isOnline: boolean;
  lastSeen: string;
  unreadCount: number;
}

interface DoctorListClientProps {
  initialDoctors: Doctor[];
}

// Helper to get current user ID from token
function getCurrentUserId(): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(/accessToken=([^;]+)/);
  if (!match) return "";
  try {
    const payload = JSON.parse(atob(match[1].split(".")[1]));
    return payload._id || "";
  } catch {
    return "";
  }
}

export function DoctorListClient({ initialDoctors }: DoctorListClientProps) {
  const router = useRouter();
  const [doctors] = useState(initialDoctors);
  const [isLoading, setIsLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>("");

  useEffect(() => {
    const id = getCurrentUserId();
    setCurrentUserId(id);
    console.log("🔍 Current User ID from token:", id);
  }, []);

  const handleDoctorSelect = useCallback((doctorId: string) => {
    console.log("🔍 Selected doctor ID:", doctorId);
    console.log("🔍 Current User ID:", currentUserId);
    console.log("🔍 Is this the current user?", doctorId === currentUserId);
    
    if (!doctorId || doctorId === "undefined") {
      console.error("❌ Invalid doctor ID");
      return;
    }
    
    if (doctorId === currentUserId) {
      console.error("❌ Cannot select yourself as a doctor!");
      return;
    }
    
    setIsLoading(true);
    router.push(`/patient/text-based/doctorChat/${doctorId}`);
  }, [router, currentUserId]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!doctors || doctors.length === 0) {
    return (
      <EmptyState 
        title="No Doctors Available"
        description="There are no doctors available for consultation at the moment."
        icon="👨‍⚕️"
      />
    );
  }

  // ✅ Filter out the current user from the list
  const filteredDoctors = doctors.filter(d => d._id !== currentUserId);

  console.log("🔍 All doctors:", doctors.map(d => ({ username: d.username, id: d._id })));
  console.log("🔍 Filtered doctors:", filteredDoctors.map(d => ({ username: d.username, id: d._id })));

  return (
    <div className="w-full max-w-md space-y-4">
      {filteredDoctors.map((doctor) => {
        return (
          <DoctorCard
            key={doctor._id}
            doctor={doctor}
            onSelect={handleDoctorSelect}
          />
        );
      })}
    </div>
  );
}