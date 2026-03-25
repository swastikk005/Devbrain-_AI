"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Terminal, Cpu, Database, Activity } from "lucide-react";

export default function StartupBootAnimation({ onComplete }: { onComplete: () => void }) {
    const [step, setStep] = useState(0);
    const [terminalLines, setTerminalLines] = useState<string[]>([]);

    const steps = [
        { icon: Terminal, text: "INITIALIZING NEURAL CORE..." },
        { icon: Cpu, text: "LINKING QUANTUM PROCESSORS..." },
        { icon: Database, text: "FETCHING DISTRIBUTED KNOWLEDGE..." },
        { icon: Activity, text: "SYNAPTIC HANDSHAKE COMPLETE." }
    ];

    useEffect(() => {
        if (step < steps.length) {
            const timer = setTimeout(() => {
                setTerminalLines(prev => [...prev, `[SYS] ${steps[step].text}`]);
                setStep(step + 1);
            }, 800);
            return () => clearTimeout(timer);
        } else {
            const finalTimer = setTimeout(onComplete, 1200);
            return () => clearTimeout(finalTimer);
        }
    }, [step, onComplete]);

    return (
        <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center font-mono overflow-hidden">
            {/* Background Grid */}
            <div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(18,18,18,1)_1px,transparent_1px),linear-gradient(90deg,rgba(18,18,18,1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 w-full max-w-xl p-8"
            >
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                            <AnimatePresence mode="wait">
                                {steps[step < steps.length ? step : steps.length - 1] && (
                                    <motion.div
                                        key={step}
                                        initial={{ rotateY: 90, opacity: 0 }}
                                        animate={{ rotateY: 0, opacity: 1 }}
                                        exit={{ rotateY: -90, opacity: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        {(() => {
                                            const Icon = steps[step < steps.length ? step : steps.length - 1].icon;
                                            return <Icon className="w-8 h-8 text-blue-400" />;
                                        })()}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tighter text-white">DEVBRAIN <span className="text-blue-500">AI</span></h1>
                            <p className="text-xs text-blue-400/60 uppercase tracking-widest">Neural Developer Uplink v4.0</p>
                        </div>
                    </div>

                    <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 h-48 overflow-y-auto custom-scrollbar">
                        {terminalLines.map((line, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="text-sm text-zinc-400 mb-1"
                            >
                                <span className="text-blue-500 mr-2">❯</span> {line}
                            </motion.div>
                        ))}
                        {step < steps.length && (
                            <motion.div
                                animate={{ opacity: [0, 1] }}
                                transition={{ repeat: Infinity, duration: 0.8 }}
                                className="inline-block w-2 h-4 bg-blue-500 ml-1 translate-y-0.5"
                            />
                        )}
                    </div>

                    <div className="flex gap-2">
                        {steps.map((_, i) => (
                            <div
                                key={i}
                                className={`h-1 flex-1 rounded-full transition-all duration-500 ${i < step ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'bg-zinc-800'}`}
                            />
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Glowing Orbs */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 blur-[120px] rounded-full"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full"></div>
        </div>
    );
}
