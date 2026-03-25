"use client";

import React, { useState } from "react";
import { Message } from "@/types/chat";
import { motion } from "framer-motion";
import { Sparkles, User, Copy, Check, ExternalLink, FileCode } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import MermaidDiagram from "@/components/ui/MermaidDiagram";


import FilePreviewModal from "./FilePreviewModal";

interface MessageBubbleProps {
    message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
    const [copied, setCopied] = useState(false);
    const [previewFile, setPreviewFile] = useState<{ name: string; content: string } | null>(null);
    const isAssistant = message.role === "assistant";

    const copyToClipboard = () => {
        navigator.clipboard.writeText(message.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleRefClick = (ref: { file: string; lines: string }) => {
        // In a real app, we would fetch the file content from the backend here.
        // For the demo, we'll show a placeholder or the chunk text if we can store it.
        setPreviewFile({
            name: ref.file,
            content: `// Source context from ${ref.file} (Lines: ${ref.lines})\n\n// Content retrieval simulated for demo.\n\nfunction example() {\n  console.log("Viewing source code context...");\n}`,
        });
    };

    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-6 ${isAssistant ? "" : "flex-row-reverse"}`}
            >
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-xl shrink-0 border flex items-center justify-center shadow-lg ${isAssistant
                    ? "bg-primary/10 border-primary/30 text-primary"
                    : "bg-white/5 border-white/20 text-white/60"
                    }`}>
                    {isAssistant ? <Sparkles className="w-5 h-5" /> : <User className="w-5 h-5" />}
                </div>

                {/* Content */}
                <div className={`flex-1 max-w-3xl space-y-4 ${isAssistant ? "" : "text-right"}`}>
                    <div className={`relative group p-6 rounded-2xl ${isAssistant
                        ? "glass-dark border border-white/10"
                        : "bg-primary/10 border border-primary/20 text-white"
                        }`}>
                        {isAssistant && (
                            <button
                                onClick={copyToClipboard}
                                className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 border border-white/10 opacity-0 group-hover:opacity-100 transition-all text-white/40 hover:text-white"
                            >
                                {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                            </button>
                        )}

                        <div className="prose prose-invert max-w-none text-white/80 leading-relaxed text-sm lg:text-base">
                            <ReactMarkdown
                                components={{
                                    code({ node, inline, className, children, ...props }: any) {
                                        const match = /language-(\w+)/.exec(className || "");
                                        const lang = match ? match[1] : "";

                                        if (!inline && lang === "mermaid") {
                                            return <MermaidDiagram chart={String(children).replace(/\n$/, "")} />;
                                        }

                                        return !inline && match ? (
                                            <div className="relative my-4 rounded-xl overflow-hidden border border-white/10 shadow-2xl">
                                                <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/10">
                                                    <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">{match[1]}</span>
                                                </div>
                                                <SyntaxHighlighter
                                                    style={atomDark}
                                                    language={match[1]}
                                                    PreTag="div"
                                                    customStyle={{
                                                        margin: 0,
                                                        padding: '1.5rem',
                                                        background: 'transparent',
                                                        fontSize: '0.9rem',
                                                    }}
                                                    {...props}
                                                >
                                                    {String(children).replace(/\n$/, "")}
                                                </SyntaxHighlighter>
                                            </div>
                                        ) : (

                                            <code className="bg-white/10 rounded px-1.5 py-0.5 font-mono text-primary text-sm" {...props}>
                                                {children}
                                            </code>
                                        );
                                    },
                                }}
                            >
                                {message.content}
                            </ReactMarkdown>
                        </div>

                        {/* References */}
                        {isAssistant && message.references && message.references.length > 0 && (
                            <div className="mt-6 pt-6 border-t border-white/5 space-y-3 text-left">
                                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Context Sources</p>
                                <div className="flex flex-wrap gap-2">
                                    {message.references.map((ref, idx) => (
                                        <div
                                            key={idx}
                                            onClick={() => handleRefClick(ref)}
                                            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-primary/40 transition-all cursor-pointer group/ref"
                                        >
                                            <FileCode className="w-3.5 h-3.5 text-primary" />
                                            <span className="text-xs font-medium text-white/60 group-hover/ref:text-white transition-colors">{ref.file}</span>
                                            <span className="text-[10px] text-white/30">L{ref.lines}</span>
                                            <ExternalLink className="w-3 h-3 text-white/20 group-hover/ref:text-primary transition-colors" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <p className="text-[10px] text-white/20 px-2">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                </div>
            </motion.div>

            <FilePreviewModal
                isOpen={!!previewFile}
                onClose={() => setPreviewFile(null)}
                fileName={previewFile?.name || ""}
                content={previewFile?.content || ""}
            />
        </>
    );
}
