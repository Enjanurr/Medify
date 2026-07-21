// ai/gemini.ts
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn("⚠️ GEMINI_API_KEY not found in environment variables");
  console.warn("⚠️ Get your API key at: https://aistudio.google.com");
}

export const gemini = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY!,
  model: "gemini-flash-latest",
  temperature: 0.3,
  maxOutputTokens: 1024,
});