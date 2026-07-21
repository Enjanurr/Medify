// app/doctors/patientChat/[patientID]/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ChatClient } from "@/components/ChatClient";
import { Metadata } from "next";

// ✅ Use patientID (matches folder name [patientID])
interface PageProps {
  params: Promise<{ patientID: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { patientID } = await params;
  return {
    title: `Chat with Patient - Doctor Dashboard`,
    description: `Consultation with patient`,
  };
}

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default async function DoctorChatPage({ params }: PageProps) {
  // ✅ Use patientID consistently
  const { patientID } = await params;

  console.log("🔍 Patient ID from params:", patientID);

  if (!patientID || patientID === "undefined") {
    console.error("❌ Patient ID is undefined or invalid");
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-red-50 text-red-600 p-6 rounded-xl max-w-md text-center">
          <h2 className="text-lg font-semibold mb-2">Invalid Patient</h2>
          <p className="text-sm mb-4">
            The patient ID is missing. Please go back and try again.
          </p>
          <a 
            href="/doctors/select-patient" 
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
    // ✅ Use patientID in all fetch calls
    const [patientResponse, messagesResponse] = await Promise.all([
      fetch(`${API}/api/users/${patientID}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }),
      fetch(`${API}/api/chat/${patientID}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }),
    ]);

    let patient = null;
    let messages = [];

    if (patientResponse.ok) {
      const data = await patientResponse.json();
      patient = data.user;
    } else {
      patient = {
        _id: patientID,
        username: "Patient",
        role: "patient",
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
          otherUserId={patientID}
          otherUser={patient}
          initialMessages={messages}
          userRole="doctor"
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
            href={`/doctors/patientChat/${patientID}`}
            className="inline-block bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
          >
            Retry
          </a>
        </div>
      </div>
    );
  }
}