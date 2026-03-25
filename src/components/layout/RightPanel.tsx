"use client";

import React, { useState, useEffect } from "react";
import {
    FileText, Code2, Link, Info, ChevronRight, Activity,
    Search, Binary, ShieldAlert, Sparkles, Files, BarChart3
} from "lucide-react";
import { useProjects } from "@/context/ProjectContext";
import { motion, AnimatePresence } from "framer-motion";
import FilePreviewModal from "../modals/FilePreviewModal";

type Tab = "explorer" | "insights" | "stats";

export default function RightPanel() {
    const { activeProject } = useProjects();
    const [activeTab, setActiveTab] = useState<Tab>("explorer");
    const [files, setFiles] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [insights, setInsights] = useState<any>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    // Preview Modal State
    const [previewFile, setPreviewFile] = useState<{ name: string; content: string } | null>(null);

    useEffect(() => {

        if (activeProject) {
            fetchFiles();
            setInsights(null);
        }
    }, [activeProject]);

    const fetchFiles = async () => {
        if (!activeProject) return;
        try {
            const res = await fetch(`http://localhost:5000/api/projects/${activeProject.id}/files`);
            const data = await res.json();
            setFiles(data.files || []);
        } catch (e) {
            console.error("Failed to fetch files", e);
        }
    };

    const runAnalysis = async (type: "explain" | "analyze") => {
        if (!activeProject) return;
        setIsAnalyzing(true);
        try {
            const res = await fetch(`http://localhost:5000/api/projects/${activeProject.id}/${type}`);
            const data = await res.json();
            setInsights(data);
            setActiveTab("insights");
        } catch (e) {
            console.error(`Failed to ${type} project`, e);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleFileClick = async (filename: string) => {
        if (!activeProject) return;
        try {
            const res = await fetch(`http://localhost:5000/api/projects/${activeProject.id}/files/content?filename=${filename}`);
            const data = await res.json();
            setPreviewFile({ name: data.filename, content: data.content });
        } catch (e) {
            console.error("Failed to fetch file content", e);
        }
    };

    const filteredFiles = files.filter(f => f.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div className="flex flex-col h-full overflow-hidden bg-white/5 relative">
            <FilePreviewModal
                isOpen={!!previewFile}
                onClose={() => setPreviewFile(null)}
                filename={previewFile?.name || ""}
                content={previewFile?.content || ""}
            />
            {/* Header Tabs */}


            <div className="flex border-b border-white/10 p-2">
                {[
                    { id: "explorer", icon: Files, label: "Files" },
                    { id: "insights", icon: Sparkles, label: "Insights" },
                    { id: "stats", icon: BarChart3, label: "Stats" },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as Tab)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all ${activeTab === tab.id
                            ? "bg-primary/20 text-primary border border-primary/20"
                            : "text-white/40 hover:text-white/60 hover:bg-white/5"
                            }`}
                    >
                        <tab.icon className="w-3.5 h-3.5" />
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                <AnimatePresence mode="wait">
                    {activeTab === "explorer" && (
                        <motion.div
                            key="explorer"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="p-4 space-y-4"
                        >
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                                <input
                                    type="text"
                                    placeholder="Search files..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs focus:border-primary/50 outline-none transition-all"
                                />
                            </div>

                            <div className="space-y-1">
                                {filteredFiles.map((file, i) => (
                                    <div
                                        key={i}
                                        onClick={() => handleFileClick(file)}
                                        className="group flex items-center justify-between p-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10 transition-all cursor-pointer"
                                    >

                                        <div className="flex items-center gap-3">
                                            <Code2 className="w-4 h-4 text-secondary/60" />
                                            <span className="text-xs text-white/70 group-hover:text-white truncate max-w-[180px]">{file}</span>
                                        </div>
                                        <ChevronRight className="w-3 h-3 text-white/10 group-hover:text-primary transition-all" />
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {activeTab === "insights" && (
                        <motion.div
                            key="insights"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 space-y-4"
                        >
                            {!insights ? (
                                <div className="space-y-4 pt-4">
                                    <button
                                        disabled={isAnalyzing}
                                        onClick={() => runAnalysis("explain")}
                                        className="w-full p-4 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/10 border border-primary/20 hover:border-primary/40 transition-all flex flex-col items-start gap-2 text-left group"
                                    >
                                        <Sparkles className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                                        <div className="text-sm font-bold">Explain Project</div>
                                        <div className="text-[10px] text-white/40">Generate architecture overview and tech stack breakdown.</div>
                                    </button>

                                    <button
                                        disabled={isAnalyzing}
                                        onClick={() => runAnalysis("analyze")}
                                        className="w-full p-4 rounded-xl bg-gradient-to-br from-secondary/10 to-accent/10 border border-secondary/20 hover:border-secondary/40 transition-all flex flex-col items-start gap-2 text-left group"
                                    >
                                        <ShieldAlert className="w-5 h-5 text-secondary group-hover:scale-110 transition-transform" />
                                        <div className="text-sm font-bold">Smart Audit</div>
                                        <div className="text-[10px] text-white/40">Analyze for bugs, security issues, and performance bottlenecks.</div>
                                    </button>
                                    <button
                                        disabled={isAnalyzing}
                                        onClick={async () => {
                                            if (!activeProject) return;
                                            setIsAnalyzing(true);
                                            try {
                                                const res = await fetch("http://localhost:5000/api/docs/generate", {
                                                    method: "POST",
                                                    headers: { "Content-Type": "application/json" },
                                                    body: JSON.stringify({ projectId: activeProject.id })
                                                });
                                                const data = await res.json();
                                                if (data.markdown) {
                                                    const blob = new Blob([data.markdown], { type: "text/markdown" });
                                                    const url = URL.createObjectURL(blob);
                                                    const a = document.createElement("a");
                                                    a.href = url;
                                                    a.download = `PROJECT_DOCS_${activeProject.name}.md`;
                                                    a.click();
                                                }
                                            } catch (e) {
                                                console.error("Failed to generate docs", e);
                                            } finally {
                                                setIsAnalyzing(false);
                                            }
                                        }}
                                        className="w-full p-4 rounded-xl bg-gradient-to-br from-accent/10 to-primary/10 border border-accent/20 hover:border-accent/40 transition-all flex flex-col items-start gap-2 text-left group"
                                    >
                                        <FileText className="w-5 h-5 text-accent group-hover:scale-110 transition-transform" />
                                        <div className="text-sm font-bold">Generate Documentation</div>
                                        <div className="text-[10px] text-white/40">Synthesize a comprehensive project README and architecture guide.</div>
                                    </button>
                                </div>

                            ) : (
                                <div className="space-y-6">
                                    {insights.architecture && (
                                        <div className="space-y-2">
                                            <h4 className="text-xs font-bold uppercase tracking-wider text-primary">Architecture</h4>
                                            <p className="text-xs text-white/60 leading-relaxed">{insights.architecture}</p>
                                        </div>
                                    )}
                                    {insights.techStack && (
                                        <div className="space-y-2">
                                            <h4 className="text-xs font-bold uppercase tracking-wider text-secondary">Tech Stack</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {insights.techStack.map((tech: string) => (
                                                    <span key={tech} className="px-2 py-1 rounded bg-white/5 border border-white/10 text-[10px] text-white/60">{tech}</span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {insights.bugs && (
                                        <div className="space-y-2">
                                            <h4 className="text-xs font-bold uppercase tracking-wider text-accent text-red-400">Potential Issues</h4>
                                            <ul className="space-y-2">
                                                {insights.bugs.map((bug: string, i: number) => (
                                                    <li key={i} className="text-[11px] text-white/60 flex gap-2">
                                                        <span className="text-red-400 mt-1">•</span> {bug}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    <button
                                        onClick={() => setInsights(null)}
                                        className="text-xs text-primary hover:underline"
                                    >
                                        Back to Tools
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {activeTab === "stats" && (
                        <motion.div
                            key="stats"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 space-y-6"
                        >
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                    <Binary className="w-5 h-5 text-secondary mb-2" />
                                    <div className="text-lg font-bold text-white tracking-tight">{files.length}</div>
                                    <div className="text-[10px] text-white/40 uppercase font-bold">Files Indexed</div>
                                </div>
                                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                    <Activity className="w-5 h-5 text-primary mb-2" />
                                    <div className="text-lg font-bold text-white tracking-tight">~{files.length * 800}</div>
                                    <div className="text-[10px] text-white/40 uppercase font-bold">Tokens Stored</div>
                                </div>
                            </div>

                            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                                <div className="flex items-center justify-between text-[10px]">
                                    <span className="text-white/40 uppercase font-bold">Status</span>
                                    <span className="text-green-400 font-bold flex items-center gap-1">
                                        <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                                        OPERATIONAL
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-[10px]">
                                    <span className="text-white/40 uppercase font-bold">Project ID</span>
                                    <span className="text-white/60 font-mono truncate max-w-[120px]">{activeProject?.id}</span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {isAnalyzing && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="flex flex-col items-center gap-4">
                        <Activity className="w-8 h-8 text-primary animate-spin" />
                        <span className="text-xs font-medium text-white/80 animate-pulse tracking-widest uppercase">Analyzing Neural Core...</span>
                    </div>
                </div>
            )}
        </div>
    );
}
