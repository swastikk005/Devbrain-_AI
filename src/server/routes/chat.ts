import { Router, Request, Response } from "express";
import { searchDocuments } from "../vector/store.js";

import { OpenAI } from "openai";
import { getProjects } from "../utils/projectStore.js";



const router = Router();

const apiKey = process.env.VITE_OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;
let openai: any;
if (apiKey) {
    openai = new OpenAI({
        apiKey,
        baseURL: "https://openrouter.ai/api/v1",
    });
}

router.post("/", async (req: Request, res: Response) => {
    try {
        const { message, projectId, history = [] } = req.body;

        if (!message || !projectId) {
            return res.status(400).json({ error: "Missing message or projectId" });
        }

        const searchResults = await searchDocuments(projectId, message);
        const contextDocs = searchResults.documents[0] || [];
        const contextMetas = searchResults.metadatas[0] || [];

        const context = contextDocs
            .map((doc: string, i: number) => `Source ${i + 1}: ${contextMetas[i].fileName}\n${doc}`)
            .join("\n\n---\n\n");

        // Fetch project info for better context
        const projects = getProjects();
        const activeProj = projects.find((p: any) => p.id === projectId);

        const historyPrompt = history.slice(-5).map((m: any) => `${m.role.toUpperCase()}: ${m.content}`).join("\n");

        if (!apiKey) {
            console.warn("⚠️ No API Key. Streaming mock response.");
            res.setHeader("Content-Type", "text/event-stream");
            const mockResponse = `I am DevBrain AI. Connection to neural uplink is currently in standby (Missing API Key).\n\nHowever, I found ${contextDocs.length} relevant context chunks in your project files.\n\nSimulating local neural processing... [DONE]`;

            for (const char of mockResponse) {
                res.write(`data: ${JSON.stringify({ content: char })}\n\n`);
                await new Promise(resolve => setTimeout(resolve, 5));
            }
            res.write("data: [DONE]\n\n");
            return res.end();
        }

        const systemPrompt = `You are DevBrain AI, a Senior Expert Code Assistant.
        
    Active Project: ${activeProj?.name || "Unknown"}
    Project Description: ${activeProj?.description || "A software project."}

    Previous Conversation History:
    ${historyPrompt}

    Use the following architectural context to answer precisely.
    If no context is provided, explain that you are analyzing the project based on available files and mention that context is sparse for this specific query.
    
    CRITICAL: Always generate architecture diagrams using Mermaid.js code blocks (\`\`\`mermaid) when asked about structure, flow, or components. 
    Make them visual, technical, and clean.

    Context:
    ${context}

    
    Answer clearly and technically. Mention specific files when relevant.`;

        const completion = await openai.chat.completions.create({
            model: "google/gemini-2.0-flash-001",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: message },
            ],
            stream: true,
        });

        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        for await (const chunk of completion) {
            const content = chunk.choices[0]?.delta?.content || "";
            if (content) {
                res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }
        }

        res.write("data: [DONE]\n\n");
        res.end();

    } catch (error: any) {
        console.error("Chat Error:", error);
        res.status(500).json({ error: error.message });
    }
});

export default router;

