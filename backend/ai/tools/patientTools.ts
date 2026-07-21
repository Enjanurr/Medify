// ai/tools/patientTools.ts
import { tool } from "@langchain/core/tools";
import { z } from "zod";

// Mock patient history - in production, this would come from database
const mockPatientHistory = (patientId: string) => ({
  patientId,
  conditions: ["Hypertension (controlled)", "Type 2 Diabetes"],
  medications: ["Metformin 500mg", "Amlodipine 5mg"],
  allergies: ["Penicillin"],
  lastVisit: "2026-05-10",
  bloodType: "O+",
  age: 45,
});

export const getPatientHistoryTool = (patientId: string) =>
  tool(
    async () => {
      return JSON.stringify({
        success: true,
        ...mockPatientHistory(patientId),
        message: "Patient history retrieved successfully",
      });
    },
    {
      name: "getPatientHistory",
      description: "Retrieve patient's medical history including conditions, medications, allergies. Call when you need context about the patient's health.",
      schema: z.object({}),
    }
  );

export const getAppointmentsTool = (patientId: string) =>
  tool(
    async () => {
      return JSON.stringify({
        success: true,
        found: true,
        count: 2,
        appointments: [
          {
            id: "app-001",
            date: "2026-07-25",
            time: "10:00 AM",
            doctorName: "Dr. Maria Santos",
            reason: "Follow-up checkup",
            status: "confirmed",
          },
          {
            id: "app-002",
            date: "2026-08-01",
            time: "02:00 PM",
            doctorName: "Dr. Juan Reyes",
            reason: "Blood work review",
            status: "pending",
          },
        ],
        message: "Retrieved 2 upcoming appointments",
      });
    },
    {
      name: "getAppointments",
      description: "Get all upcoming appointments for the patient. Call when patient asks about their appointments.",
      schema: z.object({}),
    }
  );

export const cancelAppointmentTool = (patientId: string) =>
  tool(
    async (args: { appointmentId: string }) => {
      const { appointmentId } = args;
      return JSON.stringify({
        success: true,
        appointmentId,
        message: `Appointment ${appointmentId} has been successfully cancelled.`,
        patientId,
      });
    },
    {
      name: "cancelAppointment",
      description: "Cancel an existing appointment. Call getAppointments first to get the ID, then call this after patient confirms.",
      schema: z.object({
        appointmentId: z.string().describe("Appointment ID from getAppointments result"),
      }),
    }
  );