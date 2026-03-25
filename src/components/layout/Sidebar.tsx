"use client";

import React, { useState } from "react";
import {
    FolderRoot,
    Code2 as Github,
    Settings,
    Plus,
    Search,
    MessageSquare,
    Cpu,
    Crown,
    Zap,
    ChevronUp
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useProjects } from "@/context/ProjectContext";

import { motion } from "framer-motion";

export default function Sidebar() {

    const { projects, activeProject, setActiveProject, addProject, refreshProjects, setIsPricingOpen } = useProjects();



    const handleNewProject = () => {

        const name = prompt("Enter project name:");
        if (name) addProject(name, "New project indexed via DevBrain");
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !activeProject) return;

        const formData = new FormData();
        formData.append("file", file);
        formData.append("projectId", activeProject.id);

        try {
            const res = await fetch("http://localhost:5000/api/upload", {
                method: "POST",
                body: formData,
            });
            const data = await res.json();
            alert(data.message || "File uploaded successfully");
        } catch (error) {
            console.error("Upload failed", error);
        }
    };

    const handleGithubConnect = async () => {
        const url = prompt("Enter GitHub Repository URL:");
        if (!url) return;

        const projectName = prompt("Enter a name for this project:");
        if (!projectName) return;

        try {
            const res = await fetch("http://localhost:5000/api/github", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ repoUrl: url, name: projectName }),
            });
            const data = await res.json();

            if (data.error) {
                alert(`Error: ${data.error}`);
                return;
            }

            alert(data.message || "GitHub Repository Indexed!");

            // Refresh and set active
            await refreshProjects();

            // Note: In a more optimized version, we'd wait for refresh 
            // and then find the project by ID. For now, refresh is enough.
        } catch (error) {
            console.error("GitHub Connect failed", error);
        }
    };



    return (
        <aside className="w-64 border-r border-white/10 flex flex-col glass-dark h-full">
            {/* Brand */}
            <div className="p-6 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-[0_0_15px_rgba(0,242,254,0.4)]">
                    <Cpu className="w-5 h-5 text-black" />
                </div>
                <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                    DevBrain AI
                </h1>
            </div>

            {/* New Project Button */}
            <div className="px-4 mb-6">
                <button
                    onClick={handleNewProject}
                    className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
                >
                    <Plus className="w-4 h-4" />
                    New Project
                </button>
            </div>

            {/* Search */}
            <div className="px-4 mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                    <input
                        type="text"
                        placeholder="Search projects..."
                        className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-primary/50 transition-colors"
                    />
                </div>
            </div>

            {/* Project Navigation */}
            <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
                <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest px-4 mb-2">
                    Projects
                </div>
                {projects.map((project) => (
                    <div
                        key={project.id}
                        onClick={() => setActiveProject(project)}
                        className={cn(
                            "sidebar-item",
                            activeProject?.id === project.id && "sidebar-item-active"
                        )}
                    >
                        <FolderRoot className="w-4 h-4" />
                        <span className="text-sm font-medium">{project.name}</span>
                    </div>
                ))}

                <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest px-4 mt-8 mb-2">
                    Platform
                </div>
                <label className="sidebar-item w-full group">
                    <Plus className="w-4 h-4" />
                    <span className="text-sm">Neural Import (Upload)</span>
                    <input type="file" className="hidden" onChange={handleFileUpload} />
                </label>
                <button onClick={handleGithubConnect} className="sidebar-item w-full text-left">
                    <Github className="w-4 h-4" />
                    <span className="text-sm">GitHub Sync</span>
                </button>
                <div className="sidebar-item">
                    <MessageSquare className="w-4 h-4" />
                    <span className="text-sm font-medium">Global Chat</span>
                </div>
            </nav>

            {/* Usage Dashboard */}
            <div className="px-4 py-6 border-t border-white/10">
                <div
                    onClick={() => setIsPricingOpen(true)}
                    className="p-4 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 cursor-pointer group hover:scale-[1.02] transition-all"
                >
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <Zap className="w-3.5 h-3.5 text-primary animate-pulse" />
                            <span className="text-[10px] font-bold text-white tracking-widest uppercase">Neural Credits</span>
                        </div>
                        <span className="text-[10px] font-bold text-primary">80%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden mb-3">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: "80%" }}
                            className="h-full bg-gradient-to-r from-primary to-secondary"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] text-white/40">3/5 Projects</span>
                        <div className="flex items-center gap-1 text-[10px] font-bold text-white group-hover:text-primary transition-colors">
                            UPGRADE <ChevronUp className="w-3 h-3" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-white/10">
                <div onClick={() => setIsPricingOpen(true)} className="sidebar-item mb-2 cursor-pointer text-primary hover:bg-primary/10">
                    <Crown className="w-4 h-4" />
                    <span className="text-sm font-bold">Go Elite</span>
                </div>
                <div className="sidebar-item mb-2">
                    <Settings className="w-4 h-4" />
                    <span className="text-sm font-medium">Settings</span>
                </div>
                <div className="flex items-center gap-3 px-4 py-3">
                    <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20" />
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">Developer Mode</p>
                        <p className="text-xs text-white/40 truncate">dev@brain.ai</p>
                    </div>
                </div>
            </div>
        </aside>
    );
}


