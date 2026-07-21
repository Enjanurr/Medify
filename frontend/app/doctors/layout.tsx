// app/doctors/layout.tsx
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Doctor Dashboard",
  description: "Manage your patients and consultations",
};

export default function DoctorLayout({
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