// app/assistant/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import ChatClient from "@/components/assistant/ChatClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Medify AI Assistant",
  description: "Chat with MedifyAI - Your intelligent medical assistant",
};

export default async function AssistantPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  console.log("🔍 AssistantPage - Token exists:", !!token);

  if (!token) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <ChatClient />
    </div>
  );
}