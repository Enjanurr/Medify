"use client";

import { useState } from "react";

const questions = [
  "Hello! What country or destination are you traveling to?",
  "How long will you be staying there?",
  "Do you currently have any symptoms such as fever, cough, or fatigue?",
  "Do you have any existing medical conditions?",
  "Have you traveled internationally in the last 30 days?",
];

type Triage = "safe" | "monitor" | "emergency";

function getAssessment(messages: any[]): {
  type: Triage;
  message: string;
} {
  const allText = messages
    .filter((m) => m.sender === "patient")
    .map((m) => m.text.toLowerCase())
    .join(" ");

  // 🧠 VERY simple rule-based logic (replace later with real AI API)
  const hasSevereSymptoms =
    allText.includes("chest pain") ||
    allText.includes("difficulty breathing") ||
    allText.includes("severe") ||
    allText.includes("high fever");

  const hasMildSymptoms =
    allText.includes("cough") ||
    allText.includes("fever") ||
    allText.includes("fatigue");

  if (hasSevereSymptoms) {
    return {
      type: "emergency",
      message:
        "🚨 Emergency detected based on your symptoms. Please seek immediate medical attention.",
    };
  }

  if (hasMildSymptoms) {
    return {
      type: "monitor",
      message:
        "⚠️ Your symptoms appear mild. It is safe to continue monitoring your condition. Rest, hydrate, and observe changes. If symptoms worsen, consult a doctor.",
    };
  }

  return {
    type: "safe",
    message:
      "✅ You appear fit for travel based on your responses. No immediate medical concern detected.",
  };
}

export default function AIAssessment() {
  const [messages, setMessages] = useState([
    { sender: "ai", text: questions[0] },
  ]);

  const [input, setInput] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [result, setResult] = useState<any>(null);

  function sendMessage() {
    if (!input.trim()) return;

    const userMessage = { sender: "patient", text: input };
    const updatedMessages = [...messages, userMessage];

    // Still in question flow
    if (questionIndex < questions.length - 1) {
      updatedMessages.push({
        sender: "ai",
        text: questions[questionIndex + 1],
      });

      setQuestionIndex((prev) => prev + 1);
      setMessages(updatedMessages);
      setInput("");
      return;
    }

    // 🧠 FINAL ASSESSMENT
    const assessment = getAssessment(updatedMessages);
    setResult(assessment);

    updatedMessages.push({
      sender: "ai",
      text: assessment.message,
    });

    setMessages(updatedMessages);
    setInput("");
  }

  return (
    <main className="h-screen flex flex-col bg-gray-100">

      {/* Header */}
      <div className="bg-primary text-white p-4 font-semibold">
        AI Travel Assessment
      </div>

      {/* Chat */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.sender === "patient"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <div
              className={`max-w-[75%] px-4 py-2 rounded-2xl shadow text-sm ${
                message.sender === "patient"
                  ? "bg-primary text-white"
                  : "bg-white text-gray-800"
              }`}
            >
              {message.text}
            </div>
          </div>
        ))}

        {/* 🚨 Emergency Button */}
        {result?.type === "emergency" && (
          <button className="w-full mt-4 bg-red-600 text-white py-3 rounded-xl font-semibold">
            Call Emergency Services
          </button>
        )}
      </div>

      {/* Input */}
      {!result && (
        <div className="bg-white border-t p-3 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your answer..."
            className="flex-1 border rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-primary"
          />

          <button
            onClick={sendMessage}
            className="bg-primary text-white px-4 rounded-xl"
          >
            Send
          </button>
        </div>
      )}
    </main>
  );
}