import { chunkText } from "./utils/chunkText.js";
import { addDocuments } from "./vector/store.js";

const DEMO_PROJECT_ID = "jarvis-ai-demo";

const DEMO_FILES = [
  {
    name: "useChat.ts",
    content: `
export function useChat(projectId: string) {
  // Chat logic for Jarvis AI
  console.log("Jarvis Chat Initialized");
}
`
  },
  {
    name: "api.ts",
    content: `
export const fetchAIResponse = async (query: string) => {
  return "I am Jarvis. How can I assist you today?";
}
`
  },
  {
    name: "App.tsx",
    content: `
import React from 'react';
export default function App() {
  return <div>Welcome to Jarvis AI Dashboard</div>;
}
`
  }
];

export async function indexDemoProject() {
  console.log("🚀 Indexing Demo Project: Jarvis AI...");

  for (const file of DEMO_FILES) {
    const chunks = await chunkText(file.content, file.name);
    await addDocuments(DEMO_PROJECT_ID, chunks);
  }

  console.log("✅ Demo Project Indexed.");
}
