// ai/agent.ts
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { gemini } from "./gemini";
import { buildSystemPrompt } from "./prompts";
import { ChatSession } from "../database/database"; // ✅ Fixed import path
import { checkSymptomsTool } from "./tools/checkSymptoms";
import { findAvailableDoctorsTool } from "./tools/findAvailableDoctors";
import { reserveAppointmentTool } from "./tools/reserveAppointment";
import {
  getPatientHistoryTool,
  getAppointmentsTool,
  cancelAppointmentTool,
} from "./tools/patientTools";

export async function runMedifyAgent(input: {
  patientId: string;
  sessionId: string;
  message: string;
}) {
  const { patientId, sessionId, message } = input;
  const toolsUsed: string[] = [];

  // ── 1. Build tools ──────────────────────────────────────────
  const tools = [
    checkSymptomsTool,
    findAvailableDoctorsTool,
    reserveAppointmentTool(patientId),
    getPatientHistoryTool(patientId),
    getAppointmentsTool(patientId),
    cancelAppointmentTool(patientId),
  ];

  // ── 2. Bind tools to Gemini ──────────────────────────────────
  const modelWithTools = gemini.bindTools(tools);

  // ── 3. Load history ─────────────────────────────────────────
  let session = await ChatSession.findOne({ sessionId });
  if (!session) {
    session = await ChatSession.create({
      patientId,
      sessionId,
      messages: [],
    });
  }

  const history = session.messages.map((m: any) =>
    m.role === "human" ? new HumanMessage(m.content) : new AIMessage(m.content)
  );

  const allMessages = [
    new SystemMessage(buildSystemPrompt(patientId)),
    ...history,
    new HumanMessage(message),
  ];

  // ── 4. ReAct Loop ────────────────────────────────────────────
  let currentMessages = [...allMessages];
  let finalReply = "";
  let iterations = 0;
  const MAX_ITERATIONS = 5;

  while (iterations < MAX_ITERATIONS) {
    iterations++;
    console.log(`🔄 Iteration ${iterations}`);

    const response = await modelWithTools.invoke(currentMessages);
    const toolCalls = response.tool_calls ?? [];

    if (toolCalls.length === 0) {
      finalReply = typeof response.content === "string" 
        ? response.content 
        : JSON.stringify(response.content);
      break;
    }

    // Execute tool calls
    currentMessages.push(response);

    for (const toolCall of toolCalls) {
      console.log(`🔧 Calling tool: ${toolCall.name}`);
      toolsUsed.push(toolCall.name);

      const matchedTool = tools.find((t) => t.name === toolCall.name);
      if (!matchedTool) {
        console.error(`❌ Tool ${toolCall.name} not found`);
        currentMessages.push({
          role: "tool",
          content: JSON.stringify({ error: `Tool "${toolCall.name}" not found` }),
          tool_call_id: toolCall.id,
        } as any);
        continue;
      }

      try {
        // ✅ Fix: Use type assertion for tool invocation
        const toolResult = await (matchedTool as any).invoke(toolCall.args);
        console.log(`✅ Tool ${toolCall.name} executed successfully`);
        
        currentMessages.push({
          role: "tool",
          content: typeof toolResult === "string" ? toolResult : JSON.stringify(toolResult),
          tool_call_id: toolCall.id,
        } as any);
      } catch (error: any) {
        console.error(`❌ Tool ${toolCall.name} failed:`, error);
        currentMessages.push({
          role: "tool",
          content: JSON.stringify({ error: error.message }),
          tool_call_id: toolCall.id,
        } as any);
      }
    }
  }

  if (!finalReply) {
    finalReply = "I'm sorry, I wasn't able to complete that request. Please try again.";
  }

  // ── 5. Save to database ──────────────────────────────────────
  await ChatSession.findOneAndUpdate(
    { sessionId },
    {
      $push: {
        messages: {
          $each: [
            { role: "human", content: message, ts: new Date() },
            { role: "ai", content: finalReply, ts: new Date() },
          ],
        },
      },
    }
  );

  return { reply: finalReply, toolsUsed };
}