"use client";

import { useState } from "react";

const healthWorkers = [
  { id: "hw-dela-cruz", name: "Health Worker Dela Cruz" },
  { id: "hw-ramos", name: "Health Worker Ramos" },
  { id: "hw-flores", name: "Health Worker Flores" },
];

export default function ChatPage({
  params,
}: {
  params: { healthWorkerId: string };
}) {

  const healthWorker = healthWorkers.find(
    (h) => h.id === params.healthWorkerId
  );

  const [messages, setMessages] = useState([
    {
      sender: "healthworker",
      text: "Hello! How can I assist you today?",
    },
  ]);

  const [input, setInput] = useState("");

  function sendMessage() {
    if (!input.trim()) return;

    setMessages((prev) => [
      ...prev,
      {
        sender: "patient",
        text: input,
      },
    ]);

    setInput("");
  }

  return (
    <main className="h-screen flex flex-col bg-gray-100">

      {/* Header */}
      <div className="bg-primary text-white p-4 font-semibold">
        {healthWorker?.name || "Health Worker"}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${
              msg.sender === "patient"
                ? "justify-end"
                : "justify-start"
            }`}
          >

            <div
              className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow
              ${
                msg.sender === "patient"
                  ? "bg-primary text-white rounded-br-sm"
                  : "bg-white text-gray-800 rounded-bl-sm"
              }`}
            >
              {msg.text}
            </div>

          </div>
        ))}

      </div>

      {/* Input */}
      <div className="p-3 bg-white flex gap-2 border-t">

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 border rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-primary"
        />

        <button
          onClick={sendMessage}
          className="bg-primary text-white px-4 rounded-xl"
        >
          Send
        </button>

      </div>
    </main>
  );
}