// app/patient/layout.tsx
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Patient Portal",
  description: "Manage your health consultations",
};

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      {children}
    </div>
  );
}