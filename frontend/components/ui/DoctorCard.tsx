// components/ui/DoctorCard.tsx
"use client";

interface Doctor {
  _id: string;
  username: string;
  isOnline: boolean;
  unreadCount: number;
  profile: {
    specialty?: string;
    yearsExperience?: number;
    hospital?: string;
    consultationFee?: number;
  };
}

interface DoctorCardProps {
  doctor: Doctor;
  onSelect: (id: string) => void;
}

export function DoctorCard({ doctor, onSelect }: DoctorCardProps) {
  const handleClick = () => {
    console.log("🖱️ Doctor card clicked:", doctor.username, "ID:", doctor._id);
    if (doctor._id) {
      onSelect(doctor._id);
    } else {
      console.error("❌ Doctor ID is missing!");
    }
  };

  return (
    <button
      onClick={handleClick}
      className="w-full bg-white rounded-2xl p-5 shadow-md hover:shadow-xl transition text-left"
    >
      <div className="flex justify-between items-start">
        <h2 className="text-lg font-semibold text-gray-800">
          {doctor.username}
        </h2>
        <span className={`text-xs px-2 py-1 rounded-full ${doctor.isOnline ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
          {doctor.isOnline ? '🟢 Online' : '⚪ Offline'}
        </span>
      </div>

      <p className="text-gray-500 text-sm mt-1">
        {doctor.profile.specialty || 'General Practice'}
        {doctor.profile.hospital && ` • ${doctor.profile.hospital}`}
      </p>

      <div className="flex justify-between mt-3 text-xs text-gray-500">
        <span>
          {doctor.profile.yearsExperience ? `⭐ ${doctor.profile.yearsExperience} yrs exp` : '⭐ New'}
        </span>
        <span>
          {doctor.profile.consultationFee ? `💰 ₱${doctor.profile.consultationFee}` : '💰 No fee set'}
        </span>
        {doctor.unreadCount > 0 && (
          <span className="text-primary font-medium">
            {doctor.unreadCount} unread
          </span>
        )}
      </div>
    </button>
  );
}