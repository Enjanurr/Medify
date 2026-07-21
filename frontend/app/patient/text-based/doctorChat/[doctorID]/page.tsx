// app/patient/text-based/doctorChat/[doctorID]/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ChatClient } from "@/components/ChatClient";
import { Metadata } from "next";

// ✅ Use doctorID (matches folder name [doctorID])
interface PageProps {
  params: Promise<{ doctorID: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { doctorID } = await params;
  return {
    title: `Chat with Doctor - Patient Portal`,
    description: `Consultation with doctor`,
  };
}

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default async function PatientChatPage({ params }: PageProps) {
  // ✅ Use doctorID consistently
  const { doctorID } = await params;

  console.log("🔍 Doctor ID from params:", doctorID);

  if (!doctorID || doctorID === "undefined") {
    console.error("❌ Doctor ID is undefined or invalid");
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-red-50 text-red-600 p-6 rounded-xl max-w-md text-center">
          <h2 className="text-lg font-semibold mb-2">Invalid Doctor</h2>
          <p className="text-sm mb-4">
            The doctor ID is missing. Please go back and try again.
          </p>
          <a 
            href="/patient/text-based/select-doctor" 
            className="inline-block bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
          >
            Go Back
          </a>
        </div>
      </div>
    );
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  if (!token) {
    redirect("/login");
  }

  try {
    // ✅ Use doctorID in all fetch calls
    const [doctorResponse, messagesResponse] = await Promise.all([
      fetch(`${API}/api/users/${doctorID}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }),
      fetch(`${API}/api/chat/${doctorID}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }),
    ]);

    let doctor = null;
    let messages = [];

    if (doctorResponse.ok) {
      const data = await doctorResponse.json();
      doctor = data.user;
    } else {
      doctor = {
        _id: doctorID,
        username: "Doctor",
        role: "doctor",
        profile: {},
        isOnline: false,
      };
    }

    if (messagesResponse.ok) {
      const data = await messagesResponse.json();
      messages = data.messages || [];
    }

    return (
      <div className="h-screen flex flex-col bg-gray-100">
        <ChatClient 
          otherUserId={doctorID}
          otherUser={doctor}
          initialMessages={messages}
          userRole="patient"
        />
      </div>
    );
  } catch (error) {
    console.error("Error fetching chat data:", error);
    
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-red-50 text-red-600 p-6 rounded-xl max-w-md text-center">
          <h2 className="text-lg font-semibold mb-2">Unable to Load Chat</h2>
          <p className="text-sm mb-4">
            There was an error loading the chat. Please try again.
          </p>
          <a 
            href={`/patient/text-based/doctorChat/${doctorID}`}
            className="inline-block bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
          >
            Retry
          </a>
        </div>
      </div>
    );
  }
} 