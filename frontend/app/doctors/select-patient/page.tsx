// app/doctors/select-patient/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PatientListClient } from "@/components/PatientListClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Select Patient - Doctor Dashboard",
  description: "Choose a patient to start or continue a consultation",
};

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// Helper to get user ID from token (server-side)
function getUserIdFromToken(token: string): string {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload._id || "";
  } catch {
    return "";
  }
}

export default async function SelectPatientPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  if (!token) {
    redirect("/login");
  }

  try {
    const response = await fetch(`${API}/api/users/patients`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch patients: ${response.status}`);
    }

    const data = await response.json();
    const allPatients = data.patients || [];
    
    // ✅ Get current user ID from token
    const currentUserId = getUserIdFromToken(token);
    console.log("🔍 Current User ID:", currentUserId);
    console.log("🔍 All patients from API:", allPatients.map((p: any) => ({ 
      username: p.username, 
      id: p._id,
      isCurrentUser: p._id === currentUserId 
    })));

    // ✅ Filter out the current user
    const patients = allPatients.filter((p: any) => p._id !== currentUserId);
    console.log("🔍 Filtered patients (excluding current user):", patients.map((p: any) => p.username));

    return (
      <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-6">
        <h1 className="text-3xl font-bold text-header mb-2 text-center">
          Select a Patient
        </h1>
        <p className="text-white/80 mb-8 text-center max-w-md">
          Choose a patient to start or continue a consultation
        </p>
        <PatientListClient initialPatients={patients} />
      </div>
    );
  } catch (error) {
    console.error("Error fetching patients:", error);
    
    return (
      <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-6">
        <div className="bg-red-50 text-red-600 p-6 rounded-xl max-w-md text-center">
          <h2 className="text-lg font-semibold mb-2">Unable to Load Patients</h2>
          <p className="text-sm mb-4">
            There was an error loading your patients. Please try again.
          </p>
          <a 
            href="/doctors/select-patient" 
            className="inline-block bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
          >
            Retry
          </a>
        </div>
      </div>
    );
  }
}