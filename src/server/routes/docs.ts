import { Router, Request, Response } from "express";
import { searchDocuments } from "../vector/store.js";


import { OpenAI } from "openai";


const router = Router();
const apiKey = process.env.VITE_OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;

let openai: any;
if (apiKey) {
    openai = new OpenAI({
        apiKey,
        baseURL: "https://openrouter.ai/api/v1",
    });
}

router.post("/generate", async (req: Request, res: Response) => {
    try {
        const { projectId } = req.body;
        if (!projectId || !openai) {
            return res.status(400).json({ error: "Missing projectId or API Key" });
        }

        // Search for core high-level docs or project structure
        const searchResults = await searchDocuments(projectId, "project architecture overview main components tech stack");
        const context = searchResults.documents[0].join("\n\n---\n\n");

        const prompt = `You are a technical writer. Based on the following code snippets from a project, generate a professional, comprehensive README.md file.
        Include:
        - Project Title & Description
        - Tech Stack
        - Key Features
        - Architecture Overview (use a mermaid diagram if possible)
        - Getting Started instructions (generic based on files like package.json if present)
        
        Context:
        ${context}
        `;

        const response = await openai.chat.completions.create({
            model: "google/gemini-2.0-flash-001",
            messages: [{ role: "user", content: prompt }]
        });

        res.json({ markdown: response.choices[0].message.content });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;

