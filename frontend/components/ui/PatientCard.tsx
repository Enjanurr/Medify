// components/ui/PatientCard.tsx
"use client";

interface Patient {
  _id: string;
  username: string;
  isOnline: boolean;
  unreadCount: number;
  profile: {
    age?: number;
    bloodType?: string;
  };
  lastMessage?: {
    text: string;
  };
}

interface PatientCardProps {
  patient: Patient;
  onSelect: (id: string) => void;
}

export function PatientCard({ patient, onSelect }: PatientCardProps) {
  // ✅ Debug: Log the patient being rendered
  console.log("🃏 PatientCard rendering:", patient.username, "ID:", patient._id);

  const handleClick = () => {
    console.log("🖱️ PatientCard clicked:", patient.username);
    console.log("🖱️ Patient ID being passed:", patient._id);
    console.log("🖱️ ID length:", patient._id?.length);
    
    if (!patient._id || patient._id.length !== 24) {
      console.error("❌ Invalid patient ID in PatientCard:", patient._id);
      return;
    }
    
    onSelect(patient._id);
  };

  return (
    <button
      onClick={handleClick}
      className="w-full bg-white rounded-2xl p-5 shadow-md hover:shadow-xl transition text-left"
    >
      <div className="flex justify-between items-start">
        <h2 className="text-lg font-semibold text-gray-800">
          {patient.username}
        </h2>
        <span className={`text-xs px-2 py-1 rounded-full ${patient.isOnline ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
          {patient.isOnline ? '🟢 Online' : '⚪ Offline'}
        </span>
      </div>

      <p className="text-gray-500 text-sm mt-1">
        {patient.profile.age ? `Age: ${patient.profile.age}` : 'No age provided'}
        {patient.profile.bloodType && ` • Blood Type: ${patient.profile.bloodType}`}
      </p>

      <div className="mt-3 flex justify-between items-center text-xs">
        <span className="text-primary font-medium">
          {patient.unreadCount > 0 ? `${patient.unreadCount} unread` : 'No new messages'}
        </span>
        {patient.lastMessage && (
          <span className="text-gray-500 truncate max-w-[150px]">
            {patient.lastMessage.text}
          </span>
        )}
      </div>
    </button>
  );
}