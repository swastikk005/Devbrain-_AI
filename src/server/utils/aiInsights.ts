import { OpenAI } from "openai";
import { searchDocuments } from "../vector/store.js";


const apiKey = process.env.VITE_OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;
let openai: any;
if (apiKey) {
    openai = new OpenAI({
        apiKey,
        baseURL: "https://openrouter.ai/api/v1",
    });
}

async function getProjectContext(projectId: string, query: string = "Provide a general overview of the project structure and primary logic.") {
    const searchResults = await searchDocuments(projectId, query, 15); // Get more context for overview
    const contextDocs = searchResults.documents[0] || [];
    const contextMetas = searchResults.metadatas[0] || [];

    return contextDocs
        .map((doc: string, i: number) => `File: ${contextMetas[i].fileName}\n${doc}`)
        .join("\n\n---\n\n");
}

export async function explainProject(projectId: string) {
    if (!apiKey) {
        return {
            overview: "DevBrain AI Architecture Overview (Mock Mode)",
            techStack: ["React", "Express", "ChromaDB", "Node.js"],
            summary: "This project appears to be a modern web application leveraging a RAG (Retrieval Augmented Generation) architecture for intelligent codebase analysis."
        };
    }

    const context = await getProjectContext(projectId);
    const prompt = `You are a Senior Software Architect. Based on the following project source code snippets, provide a professional architecture overview.
  
  Context:
  ${context}
  
  Please return a JSON object with:
  - architecture: A high-level description of the system design.
  - techStack: An array of identified technologies/frameworks.
  - summary: A 2-sentence elevator pitch of the project.`;

    const response = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content);
}

export async function analyzeProject(projectId: string) {
    if (!apiKey) {
        return {
            bugs: ["Potentially missing error handling in async routes"],
            improvements: ["Implement structured logging", "Add unit tests for core utilities"],
            critical: "No critical security vulnerabilities identified in mock analysis."
        };
    }

    const context = await getProjectContext(projectId, "Identify potential bugs, security flaws, or code smells.");
    const prompt = `You are a Lead Security Engineer and Code Reviewer. Analyze the following project context for issues.
  
  Context:
  ${context}
  
  Please return a JSON object with:
  - bugs: Array of identified potential bugs.
  - improvements: Array of suggestions for better performance or maintainability.
  - critical: Any high-priority security or stability concerns.`;

    const response = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content);
}

