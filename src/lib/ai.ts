import { createClient } from "@supabase/supabase-js";
import OpenAI from "openai";

// Supabase Configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Only initialize if URL and Key are provided to avoid crash during build
export const supabase = (supabaseUrl && supabaseKey)
    ? createClient(supabaseUrl, supabaseKey)
    : null as any;

// OpenRouter / OpenAI Configuration
export const ai = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY || "",
    baseURL: "https://openrouter.ai/api/v1",
    defaultHeaders: {
        "HTTP-Referer": "https://devbrain-ai.vercel.app", // Optional for OpenRouter
        "X-Title": "DevBrain AI",
    },
});

// AI Constants
export const EMBEDDING_MODEL = "text-embedding-3-small";
export const CHAT_MODEL = "anthropic/claude-3-haiku"; // Fast and efficient for RAG
