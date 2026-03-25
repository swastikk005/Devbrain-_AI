"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Send, Sparkles, Paperclip, Code2 as Github, Terminal, RotateCcw, Mic, MicOff, Image as ImageIcon, Volume2, VolumeX, Share2 } from "lucide-react";

import MessageBubble from "./MessageBubble";
import { motion, AnimatePresence } from "framer-motion";
import { useChat } from "@/hooks/useChat";
import { useProjects } from "@/context/ProjectContext";
import { useVoice } from "@/hooks/useVoice";

export default function ChatInterface() {
    const { activeProject } = useProjects();
    const { messages, sendMessage, isLoading } = useChat(activeProject?.id || "");
    const [input, setInput] = useState("");
    const [isAutoSpeak, setIsAutoSpeak] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { isListening, startListening, stopListening, speak, isSpeaking } = useVoice((text) => {
        setInput(text);
        // Auto-send voice input for a hands-free experience
        if (text.trim()) {
            sendMessage(text);
        }
    });

    // Auto-speak new assistant messages
    useEffect(() => {
        if (isAutoSpeak && messages.length > 0) {
            const lastMessage = messages[messages.length - 1];
            if (lastMessage.role === "assistant" && !isLoading) {
                speak(lastMessage.content);
            }
        }
    }, [messages, isAutoSpeak, isLoading, speak]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = () => {
        if (!input.trim() || isLoading) return;
        sendMessage(input);
        setInput("");
    };

    const handleVisionUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64 = reader.result as string;
            // Send to vision endpoint
            sendMessage(`Analyzing image: ${file.name}...`);
            try {
                const res = await fetch("http://localhost:5000/api/vision", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        image: base64,
                        prompt: "Explain the architecture or UI shown in this image."
                    })
                });
                const data = await res.json();
                if (data.analysis) {
                    // Manually add response context if needed, but for now we'll just show the analysis
                    sendMessage(`[VISION ANALYSIS] ${data.analysis}`);
                }
            } catch (err) {
                console.error("Vision Upload Failed", err);
            }
        };
        reader.readAsDataURL(file);
    };

    const explainProject = () => {
        sendMessage("Provide a comprehensive architecture overview of this project, including tech stack, main components, and file structure.");
    };

    return (
        <div className="flex flex-col h-full relative">
            {/* Chat Header */}
            <div className="px-8 py-4 border-b border-white/10 flex items-center justify-between glass-dark z-10">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <h2 className="text-sm font-semibold text-white/80">Project: {activeProject?.name || "Select Project"}</h2>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setIsAutoSpeak(!isAutoSpeak)}
                        className={`transition-colors ${isAutoSpeak ? 'text-primary' : 'text-white/40 hover:text-white'}`}
                        title="Toggle Auto-Speak"
                    >
                        {isAutoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </button>
                    <button className="text-white/40 hover:text-white transition-colors">
                        <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                        onClick={async () => {
                            const res = await fetch("http://localhost:5000/api/share", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                    messages,
                                    projectId: activeProject?.id,
                                    projectName: activeProject?.name
                                })
                            });
                            const data = await res.json();
                            if (data.url) {
                                navigator.clipboard.writeText(data.url);
                                alert("Share link copied to clipboard!");
                            }
                        }}
                        className="p-2 text-white/40 hover:text-primary transition-colors"
                        title="Share Conversation"
                    >
                        <Share2 className="w-4 h-4" />
                    </button>
                    <div className="h-4 w-px bg-white/10" />
                    <button
                        onClick={explainProject}

                        className="flex items-center gap-2 text-xs font-bold text-primary px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-all"
                    >
                        <Sparkles className="w-3.5 h-3.5" />
                        Explain Project
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto px-8 py-8 space-y-8 scroll-smooth"
            >
                <AnimatePresence initial={false}>
                    {messages.map((message) => (
                        <MessageBubble key={message.id} message={message} />
                    ))}
                </AnimatePresence>

                {isLoading && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex gap-4 max-w-3xl"
                    >
                        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
                            <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                        </div>
                        <div className="space-y-2">
                            <div className="h-4 w-48 bg-white/5 rounded-md animate-pulse" />
                            <div className="h-4 w-32 bg-white/5 rounded-md animate-pulse" />
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Input Area */}
            <div className="px-8 pb-8 pt-4">
                <div className="max-w-4xl mx-auto relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/50 to-secondary/50 rounded-2xl blur opacity-20 group-focus-within:opacity-50 transition duration-500"></div>

                    {/* Voice Pulse Overlay */}
                    {isListening && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="absolute inset-0 z-10 bg-primary/5 rounded-2xl flex items-center justify-center pointer-events-none"
                        >
                            <div className="flex gap-1 items-center">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <motion.div
                                        key={i}
                                        animate={{ height: [4, 16, 4] }}
                                        transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }}
                                        className="w-1 bg-primary rounded-full"
                                    />
                                ))}
                            </div>
                        </motion.div>
                    )}

                    <div className="relative glass border border-white/10 rounded-2xl p-2 shadow-2xl">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder={isListening ? "Listening..." : "Ask anything about your codebase..."}
                            className="w-full bg-transparent border-none focus:ring-0 text-white placeholder-white/20 resize-none py-4 px-4 min-h-[60px] max-h-[200px]"
                            rows={1}
                        />
                        <div className="flex items-center justify-between px-4 pb-2">
                            <div className="flex items-center gap-2">
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleVisionUpload}
                                />
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-primary transition-all"
                                    title="Upload Image (Vision AI)"
                                >
                                    <ImageIcon className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={isListening ? stopListening : startListening}
                                    className={`p-2 rounded-lg hover:bg-white/5 transition-all ${isListening ? 'text-red-500 animate-pulse' : 'text-white/40 hover:text-primary'}`}
                                    title="Voice Input (STT)"
                                >
                                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                                </button>
                                <button className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-primary transition-all">
                                    <Terminal className="w-4 h-4" />
                                </button>
                            </div>
                            <button
                                onClick={handleSend}
                                disabled={(!input.trim() && !isListening) || isLoading}
                                className="btn-primary !py-2 !px-4 flex items-center gap-2 text-sm disabled:opacity-50 disabled:hover:scale-100"
                            >
                                <span>{isListening ? 'Recording' : 'Send'}</span>
                                <Send className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <p className="text-[10px] text-center text-white/20 mb-4">
                DevBrain AI can make mistakes. Check important information.
            </p>
        </div>
    );
}

