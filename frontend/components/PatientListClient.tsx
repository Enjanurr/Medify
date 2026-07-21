// components/PatientListClient.tsx
"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { PatientCard } from "@/components/ui/PatientCard";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";

interface Patient {
  _id: string;
  username: string;
  email: string;
  role: string;
  profile: {
    age?: number;
    bloodType?: string;
    medicalHistory?: string[];
  };
  isOnline: boolean;
  lastSeen: string;
  unreadCount: number;
  lastMessage?: {
    text: string;
    senderId: string;
    createdAt: string;
  };
}

interface PatientListClientProps {
  initialPatients: Patient[];
}

export function PatientListClient({ initialPatients }: PatientListClientProps) {
  const router = useRouter();
  const [patients] = useState(initialPatients);
  const [isLoading, setIsLoading] = useState(false);

  // ✅ Debug: Log what patients we have
  console.log("📋 PatientListClient received:", patients.length, "patients");
  patients.forEach(p => {
    console.log(`  - ${p.username}: ${p._id} (${p._id.length} chars)`);
  });

  const handlePatientSelect = useCallback((patientId: string) => {
    console.log("🔍 Selected patient ID:", patientId);
    console.log("🔍 ID length:", patientId?.length);
    console.log("🔍 Is valid ObjectId?", patientId?.length === 24);
    
    if (!patientId || patientId.length !== 24) {
      console.error("❌ Invalid patient ID:", patientId);
      return;
    }
    
    setIsLoading(true);
    const url = `/doctors/patientChat/${patientId}`;
    console.log("🔍 Navigating to:", url);
    router.push(url);
  }, [router]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!patients || patients.length === 0) {
    return (
      <EmptyState 
        title="No Patients Available"
        description="You don't have any patients to chat with at the moment."
        icon="👨‍⚕️"
      />
    );
  }

  return (
    <div className="w-full max-w-md space-y-4">
      {patients.map((patient) => {
        // ✅ Debug each patient
        console.log(`📋 Rendering patient: ${patient.username} ID: ${patient._id}`);
        return (
          <PatientCard
            key={patient._id}
            patient={patient}
            onSelect={handlePatientSelect}
          />
        );
      })}
    </div>
  );
}