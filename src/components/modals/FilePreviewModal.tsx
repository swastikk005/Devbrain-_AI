"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Code2, Copy, Check } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface FilePreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    filename: string;
    content: string;
}

export default function FilePreviewModal({ isOpen, onClose, filename, content }: FilePreviewModalProps) {
    const [copied, setCopied] = React.useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="w-full max-w-4xl h-[80vh] bg-background border border-white/10 rounded-3xl overflow-hidden flex flex-col shadow-2xl"
                >
                    {/* Header */}
                    <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10">
                                <Code2 className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-white tracking-tight">{filename}</h3>
                                <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Neural Context Source</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleCopy}
                                className="p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-all"
                            >
                                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                            </button>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-all"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6 bg-[#0a0a0b] custom-scrollbar">
                        <pre className="text-xs font-mono text-white/70 leading-relaxed whitespace-pre-wrap">
                            {content || "No source content found in project embeddings."}
                        </pre>
                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-white/10 bg-white/5 flex items-center justify-between">
                        <div className="text-[10px] text-white/40 font-medium">
                            CHUNKED BY DEV_SPLITTER_V1
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            <span className="text-[10px] text-primary font-bold uppercase tracking-widest">Context Secured</span>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
