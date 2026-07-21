"use client";

import { useRouter } from "next/navigation";

const healthWorkers = [
  {
    id: "hw-dela-cruz",
    name: "Health Worker Dela Cruz",
    specialty: "Community Health",
    rating: 4.7,
    experience: "5 yrs",
  },
  {
    id: "hw-ramos",
    name: "Health Worker Ramos",
    specialty: "Maternal Care",
    rating: 4.8,
    experience: "7 yrs",
  },
  {
    id: "hw-flores",
    name: "Health Worker Flores",
    specialty: "Primary Healthcare",
    rating: 4.6,
    experience: "4 yrs",
  },
];

export default function SelectHealthWorker() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-primary flex flex-col items-center justify-center p-6">

      <h1 className="text-3xl font-bold text-header mb-2 text-center">
        Select a Health Worker
      </h1>

      <p className="text-white/80 mb-8 text-center max-w-md">
        Choose your preferred healthcare assistant
      </p>

      <div className="w-full max-w-md space-y-4">

        {healthWorkers.map((worker) => (
          <button
            key={worker.id}
            onClick={() =>
              router.push(
                `/patient/text-based/healthWorkerChat/${worker.id}`
              )
            }
            className="w-full bg-white rounded-2xl p-5 shadow-md hover:shadow-xl transition text-left"
          >

            <h2 className="text-lg font-semibold text-gray-800">
              {worker.name}
            </h2>

            <p className="text-gray-500 text-sm mt-1">
              {worker.specialty}
            </p>

            <div className="flex justify-between mt-3 text-xs text-gray-500">
              <span>⭐ {worker.rating}</span>
              <span>{worker.experience}</span>
            </div>

          </button>
        ))}

      </div>
    </main>
  );
}