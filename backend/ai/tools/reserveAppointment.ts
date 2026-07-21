// ai/tools/reserveAppointment.ts
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

export const reserveAppointmentTool = (patientId: string) =>
  tool(
    async (args: { doctorId: string; doctorName: string; date: string; time: string; reason: string }) => {
      const { doctorId, doctorName, date, time, reason } = args;
      
      const appointmentId = uuidv4();
      
      return JSON.stringify({
        success: true,
        appointmentId,
        doctorId,
        doctorName,
        date,
        time,
        reason,
        status: "confirmed",
        message: `✅ Appointment booked successfully with ${doctorName} on ${date} at ${time}`,
        patientId,
      });
    },
    {
      name: "reserveAppointment",
      description: "Book a confirmed appointment for the patient. ONLY call AFTER the patient has explicitly chosen a doctor and time slot.",
      schema: z.object({
        doctorId: z.string().describe("Doctor's ID from findAvailableDoctors result"),
        doctorName: z.string().describe("Doctor's full name for confirmation"),
        date: z.string().describe("Appointment date in YYYY-MM-DD format"),
        time: z.string().describe("Appointment time (e.g., '09:00 AM')"),
        reason: z.string().describe("Reason for the appointment based on symptoms"),
      }),
    }
  );