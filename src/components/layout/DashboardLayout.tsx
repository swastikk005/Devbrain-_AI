"use client";

import React, { useState } from "react";
import Sidebar from "./Sidebar";
import RightPanel from "./RightPanel";
import PricingModal from "../modals/PricingModal";
import { useProjects } from "@/context/ProjectContext";

import { motion, AnimatePresence } from "framer-motion";
import { useHotkeys } from "@/hooks/useHotkeys";
import { UploadCloud } from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { isPricingOpen, setIsPricingOpen } = useProjects();
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true);

  const [isDragging, setIsDragging] = useState(false);

  // Keyboard Shortcuts
  useHotkeys("k", () => console.log("Search (Ctrl+K) triggered"));
  useHotkeys("n", () => {
    const modal = document.getElementById("new-project-btn");
    if (modal) modal.click();
  });
  useHotkeys("u", () => {
    const input = document.getElementById("file-upload-input");
    if (input) input.click();
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    // Future: Handle multiple files upload logic
    console.log("Files dropped", e.dataTransfer.files);
  };

  return (
    <div
      className="flex h-screen w-full bg-background overflow-hidden text-foreground relative"
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {/* Left Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        <div className="flex-1 overflow-hidden">
          {children}
        </div>

        {/* Drag & Drop Overlay */}
        <AnimatePresence>
          {isDragging && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-primary/10 backdrop-blur-md border-2 border-dashed border-primary m-4 rounded-2xl pointer-events-none"
            >
              <div className="flex flex-col items-center gap-4 bg-background/80 p-8 rounded-3xl border border-white/10 shadow-2xl">
                <div className="p-4 rounded-full bg-primary/20 animate-bounce">
                  <UploadCloud className="w-12 h-12 text-primary" />
                </div>
                <h3 className="text-xl font-bold tracking-widest uppercase">Neural Uplink Initialized</h3>
                <p className="text-sm text-white/40">Drop files anywhere to start indexing</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>


      {/* Right Panel */}
      <AnimatePresence>
        {isRightPanelOpen && (
          <motion.aside
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 100 }}
            className="w-80 border-l border-white/10 glass-dark hidden xl:block"
          >
            <RightPanel />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Toggle Right Panel (Optional button could be added here) */}

      {/* Global Modals */}
      <PricingModal
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
      />
    </div>

  );
}
