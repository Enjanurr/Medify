// app/patient/text-based/select-doctor/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DoctorListClient } from "@/components/DoctorListClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Select Doctor - Patient Portal",
  description: "Choose your preferred healthcare provider",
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

export default async function SelectDoctorPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  if (!token) {
    redirect("/login");
  }

  try {
    const response = await fetch(`${API}/api/users/doctors`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch doctors: ${response.status}`);
    }

    const data = await response.json();
    const allDoctors = data.doctors || [];
    
    // ✅ Get current user ID from token
    const currentUserId = getUserIdFromToken(token);
    console.log("🔍 Current User ID:", currentUserId);
    console.log("🔍 All doctors from API:", allDoctors.map((d: any) => ({ 
      username: d.username, 
      id: d._id,
      isCurrentUser: d._id === currentUserId 
    })));

    // ✅ Filter out the current user
    const doctors = allDoctors.filter((d: any) => d._id !== currentUserId);
    console.log("🔍 Filtered doctors (excluding current user):", doctors.map((d: any) => d.username));

    return (
      <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-6">
        <h1 className="text-3xl font-bold text-header mb-2 text-center">
          Select a Doctor
        </h1>
        <p className="text-white/80 mb-8 text-center max-w-md">
          Choose your preferred healthcare provider
        </p>
        <DoctorListClient initialDoctors={doctors} />
      </div>
    );
  } catch (error) {
    console.error("Error fetching doctors:", error);
    
    return (
      <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-6">
        <div className="bg-red-50 text-red-600 p-6 rounded-xl max-w-md text-center">
          <h2 className="text-lg font-semibold mb-2">Unable to Load Doctors</h2>
          <p className="text-sm mb-4">
            There was an error loading available doctors. Please try again.
          </p>
          <a 
            href="/patient/text-based/select-doctor" 
            className="inline-block bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
          >
            Retry
          </a>
        </div>
      </div>
    );
  }
}