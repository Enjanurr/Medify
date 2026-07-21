// ai/tools/checkSymptoms.ts
import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const checkSymptomsTool = tool(
  async (args: { symptoms: string[]; duration: string; severity: string }) => {
    const { symptoms, duration, severity } = args;
    
    const severityMap: Record<string, string> = {
      mild: "🟢 SAFE – Minor symptoms, self-care recommended",
      moderate: "🟡 WARNING – Should see a doctor within 24-48 hours",
      severe: "🔴 EMERGENCY – Seek immediate medical attention",
    };

    return JSON.stringify({
      assessment: severityMap[severity] || severityMap.mild,
      symptoms: symptoms.join(", "),
      duration,
      severity,
      advice: "Please consult a healthcare professional for proper evaluation.",
      recommendation: severity === "severe" ? "Call emergency services immediately" : 
                       severity === "moderate" ? "Schedule a doctor's appointment within 48 hours" : 
                       "Self-care and monitoring recommended"
    });
  },
  {
    name: "checkSymptoms",
    description: "Assess the patient's symptoms and classify severity. Use when patient describes any symptoms.",
    schema: z.object({
      symptoms: z.array(z.string()).describe("List of symptoms the patient is experiencing"),
      duration: z.string().describe("How long the symptoms have been present"),
      severity: z.enum(["mild", "moderate", "severe"]).describe("Severity level based on symptoms"),
    }),
  }
);