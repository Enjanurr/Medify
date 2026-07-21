"use client";

import { useRouter } from "next/navigation";

export default function SelectOption() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-primary flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold text-header mb-2 text-center">
        Select Who You Want to Consult
      </h1>

      <p className="text-white/80 mb-8 text-center max-w-md">
        Choose the right type of healthcare support
      </p>

      <div className="w-full max-w-md space-y-4">
        {/* Doctor */}
        <button
          onClick={() => router.push("/patient/text-based/select-doctor")}
          className="w-full bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition text-left"
        >
          <h2 className="text-xl font-semibold text-gray-800">
            Consult a Doctor
          </h2>
          <p className="text-gray-500 mt-2 text-sm">
            Licensed medical professionals for diagnosis & treatment
          </p>
        </button>

        {/* Health worker */}
        <button
          onClick={() => router.push("/patient/text-based/select-healthWorker")}
          className="w-full bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition text-left"
        >
          <h2 className="text-xl font-semibold text-gray-800">
            Consult a Health Worker
          </h2>
          <p className="text-gray-500 mt-2 text-sm">
            Basic care, guidance, and health support
          </p>
        </button>
      </div>
    </main>
  );
}
