"use client";

import { useState, useCallback } from "react";
import { Message } from "@/types/chat";

export function useChat(projectId: string) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sendMessage = useCallback(async (content: string) => {
        if (!content.trim() || !projectId) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: "user",
            content,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMsg]);
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch("http://localhost:5000/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: content, projectId }),
            });

            if (!response.ok) throw new Error("Failed to connect to RAG backend");

            const reader = response.body?.getReader();
            const decoder = new TextDecoder();
            let assistantContent = "";

            const assistantMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: "",
                timestamp: new Date(),
                references: []
            };

            setMessages((prev) => [...prev, assistantMsg]);

            if (reader) {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const chunk = decoder.decode(value);
                    const lines = chunk.split("\n");

                    for (const line of lines) {
                        if (line.startsWith("data: ")) {
                            const data = line.slice(6);
                            if (data === "[DONE]") break;

                            try {
                                const parsed = JSON.parse(data);
                                assistantContent += parsed.content;

                                setMessages((prev) => {
                                    const newMessages = [...prev];
                                    const lastMsg = newMessages[newMessages.length - 1];
                                    if (lastMsg && lastMsg.role === "assistant") {
                                        lastMsg.content = assistantContent;
                                    }
                                    return newMessages;
                                });
                            } catch (e) {
                                // Skip partial/invalid JSON
                            }
                        }
                    }
                }
            }

        } catch (err: any) {
            setError(err.message);
            console.error("Chat Error:", err);
        } finally {
            setIsLoading(false);
        }
    }, [projectId]);

    return { messages, sendMessage, isLoading, error, setMessages };
}
