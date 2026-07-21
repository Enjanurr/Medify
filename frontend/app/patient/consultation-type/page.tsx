"use client";

import { useRouter } from "next/navigation";

export default function ConsultationType() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-primary flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold text-header mb-2 text-center">
        Choose Consultation Type
      </h1>

      <p className="text-white/80 mb-8 text-center max-w-md">
        Select how you want to proceed with your consultation
      </p>

      <div className="w-full max-w-md space-y-4">
        {/* Pre-travel (no action yet) */}
        <button 
        onClick={() => router.push("/patient/pre-travel/assessment")}
        className="w-full bg-white rounded-2xl p-6 shadow-md text-left">
          <h2 className="text-xl font-semibold text-gray-800">
            Pre-Travel Assessment
          </h2>
        </button>

        {/* TEXT CONSULTATION → NAVIGATES */}
        <button
          onClick={() => router.push("/patient/text-based/select-option")}
          className="w-full bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition text-left"
        >
          <h2 className="text-xl font-semibold text-gray-800">
            Text-Based Consultation
          </h2>
          <p className="text-gray-500 mt-2 text-sm">
            Chat with a healthcare provider anytime
          </p>
        </button>
      </div>
    </main>
  );
}
