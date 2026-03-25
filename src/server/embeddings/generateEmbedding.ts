import { OpenAI } from "openai";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.VITE_OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;

let openai: any;
if (apiKey) {
    openai = new OpenAI({
        apiKey: apiKey,
        baseURL: "https://openrouter.ai/api/v1",
    });
}

export async function generateEmbedding(text: string): Promise<number[]> {
    if (!apiKey) {
        console.warn("⚠️ No API Key found. Using Mock Embedding.");
        // Return a random 1536-dim vector for mock
        return Array.from({ length: 1536 }, () => Math.random());
    }

    try {
        const response = await openai.embeddings.create({
            model: "text-embedding-3-small",
            input: text.replace(/\n/g, " "),
        });

        return response.data[0].embedding;
    } catch (error: any) {
        console.error("Error generating embedding:", error.message);
        console.warn("⚠️ Embedding API failed. Falling back to Mock.");
        return Array.from({ length: 1536 }, () => Math.random());
    }
}

