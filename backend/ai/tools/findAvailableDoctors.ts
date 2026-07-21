// ai/tools/findAvailableDoctors.ts
import { tool } from "@langchain/core/tools";
import { z } from "zod";

const MOCK_DOCTORS = [
  { 
    doctorId: "doc-001", 
    doctorName: "Dr. Maria Santos", 
    specialty: "General Practice",
    hospital: "St. Mary's Medical Center",
    fee: 1200,
    availableSlots: ["09:00 AM", "02:00 PM", "04:00 PM"]
  },
  { 
    doctorId: "doc-002", 
    doctorName: "Dr. Juan Reyes", 
    specialty: "Internal Medicine",
    hospital: "Health Center",
    fee: 1000,
    availableSlots: ["10:00 AM", "03:00 PM"]
  },
  { 
    doctorId: "doc-003", 
    doctorName: "Dr. Ana Garcia", 
    specialty: "Cardiology",
    hospital: "Heart Institute",
    fee: 1500,
    availableSlots: ["11:00 AM"]
  },
  { 
    doctorId: "doc-004", 
    doctorName: "Dr. Carlos Lopez", 
    specialty: "Neurology",
    hospital: "Brain & Spine Center",
    fee: 1600,
    availableSlots: ["09:30 AM", "01:00 PM"]
  },
];

export const findAvailableDoctorsTool = tool(
  async (args: { specialty?: string; date?: string }) => {
    const { specialty, date } = args;
    
    let doctors = MOCK_DOCTORS;

    if (specialty) {
      doctors = doctors.filter(d => 
        d.specialty.toLowerCase().includes(specialty.toLowerCase())
      );
    }

    const slots = doctors.map(d => ({
      doctorId: d.doctorId,
      doctorName: d.doctorName,
      specialty: d.specialty,
      hospital: d.hospital,
      fee: d.fee,
      date: date || new Date().toISOString().split("T")[0],
      availableSlots: d.availableSlots,
    }));

    return JSON.stringify({
      found: slots.length > 0,
      count: slots.length,
      slots,
      message: slots.length > 0 ? 
        `Found ${slots.length} doctor(s) available` : 
        "No doctors found for those criteria"
    });
  },
  {
    name: "findAvailableDoctors",
    description: "Find available doctors by specialty and date. Call when patient wants to see a doctor or asks about availability.",
    schema: z.object({
      specialty: z.string().optional().describe("Medical specialty (e.g., Cardiology, General Practice)"),
      date: z.string().optional().describe("Preferred date in YYYY-MM-DD format"),
    }),
  }
);