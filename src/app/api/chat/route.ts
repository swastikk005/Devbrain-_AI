import { NextRequest, NextResponse } from "next/server";
import { ai, CHAT_MODEL } from "@/lib/ai";
import { retrieveContext } from "@/lib/rag";

export const runtime = "edge"; // Optional: Use edge for faster streaming

export async function POST(req: NextRequest) {
    try {
        const { message, projectId } = await req.json();

        if (!message || !projectId) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // 1. Retrieve Context from Vector Store
        const contextChunks = await retrieveContext(message, projectId);
        const contextText = contextChunks
            .map((c: any) => `File: ${c.metadata.filePath}\nContent: ${c.content}`)
            .join("\n\n---\n\n");

        // 2. Build Prompt
        const systemPrompt = `You are DevBrain AI, an AI that understands developer projects. Answer using provided context only.
    
    Context Information:
    ${contextText || "No specific context found for this query."}
    
    If the context doesn't contain the answer, politely state that you can't find that information in the indexed files.
    Always format code blocks with language tags.`;

        // 3. Stream Translation from OpenAI/OpenRouter
        const response = await ai.chat.completions.create({
            model: CHAT_MODEL,
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: message },
            ],
            stream: true,
        });

        // Create a ReadableStream from the OpenAI response
        const stream = new ReadableStream({
            async start(controller) {
                for await (const chunk of response) {
                    const content = chunk.choices[0]?.delta?.content || "";
                    if (content) {
                        controller.enqueue(new TextEncoder().encode(content));
                    }
                }
                controller.close();
            },
        });

        return new Response(stream, {
            headers: {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
            },
        });

    } catch (error: any) {
        console.error("Chat API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
