"use client";

import { useRouter } from "next/navigation";

export default function PreTravelAssessment() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-primary flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold text-header mb-2 text-center">
        Pre-Travel Assessment
      </h1>

      <p className="text-white/80 mb-8 text-center max-w-md">
        Select your preferred assessment method before traveling
      </p>

      <div className="w-full max-w-md space-y-4">

        {/* AI Assessment */}
        <button
          onClick={() => router.push("/patient/pre-travel/ai-assessment")}
          className="w-full bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition text-left"
        >
          <h2 className="text-xl font-semibold text-gray-800">
            AI Assessment
          </h2>

          <p className="text-gray-500 mt-2 text-sm">
            Answer a few questions and receive an AI-generated health assessment.
          </p>
        </button>

        {/* Self Assessment */}
        <button
          onClick={() => router.push("/patient/pre-travel/self-assessment")}
          className="w-full bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition text-left"
        >
          <h2 className="text-xl font-semibold text-gray-800">
            Self Assessment
          </h2>

          <p className="text-gray-500 mt-2 text-sm">
            Complete the assessment form yourself and review your responses.
          </p>
        </button>

      </div>
    </main>
  );
}