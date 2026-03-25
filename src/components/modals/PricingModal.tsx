"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check, Zap, Crown, Rocket, X } from "lucide-react";

interface PricingModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function PricingModal({ isOpen, onClose }: PricingModalProps) {
    const plans = [
        {
            name: "Free",
            price: "$0",
            icon: Rocket,
            features: ["3 Projects", "Basic AI Chat", "GitHub Import (Public)", "Standard Support"],
            color: "zinc"
        },
        {
            name: "Pro",
            price: "$19",
            icon: Zap,
            features: ["Unlimited Projects", "Advanced RAG context", "Private GitHub Support", "Voice & Vision AI", "Priority Processing"],
            color: "blue",
            popular: true
        },
        {
            name: "Elite",
            price: "$49",
            icon: Crown,
            features: ["Everything in Pro", "Team Collaboration", "Architecture Diagram Export", "Advanced Code Audits", "24/7 Dedicated Support"],
            color: "purple"
        }
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-md"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-5xl bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/5 text-white/40 hover:text-white transition-all z-10"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="p-6 md:p-12">
                            <div className="text-center mb-10 md:mb-16">
                                <h2 className="text-2xl md:text-4xl font-bold bg-gradient-to-r from-white to-white/40 bg-clip-text text-transparent mb-4">Choose Your Path to Mastery</h2>
                                <p className="text-sm md:text-base text-zinc-400 max-w-lg mx-auto">Unlock the full potential of DevBrain AI with elite neural processing.</p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 items-stretch">
                                {plans.map((plan) => (
                                    <motion.div
                                        key={plan.name}
                                        whileHover={{ y: -5 }}
                                        className={`relative flex flex-col p-6 md:p-8 rounded-2xl border transition-all duration-500 group ${plan.popular
                                            ? "bg-blue-500/5 border-blue-500/30 shadow-[0_0_40px_rgba(59,130,246,0.1)]"
                                            : "bg-zinc-900/50 border-white/5 hover:border-white/20"
                                            }`}
                                    >
                                        {plan.popular && (
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-blue-600 text-[10px] font-black text-white rounded-full tracking-[0.2em] uppercase shadow-[0_0_20px_rgba(59,130,246,0.5)] z-20">Popular</div>
                                        )}

                                        <div className="flex items-center gap-4 mb-8">
                                            <div className={`p-3.5 rounded-xl shrink-0 ${plan.color === 'blue' ? 'bg-blue-500/20 text-blue-400' : plan.color === 'purple' ? 'bg-purple-500/20 text-purple-400' : 'bg-zinc-500/20 text-zinc-400'}`}>
                                                <plan.icon className="w-6 h-6" />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="text-lg font-bold text-white leading-tight">{plan.name}</h3>
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-2xl font-extrabold text-white">{plan.price}</span>
                                                    <span className="text-xs text-zinc-500 font-medium">/mo</span>
                                                </div>
                                            </div>
                                        </div>

                                        <ul className="space-y-4 mb-10 flex-grow">
                                            {plan.features.map((feature) => (
                                                <li key={feature} className="flex items-start gap-3 text-sm text-zinc-400/90 leading-relaxed">
                                                    <Check className={`w-4 h-4 mt-0.5 shrink-0 ${plan.color === 'blue' ? 'text-blue-400' : plan.color === 'purple' ? 'text-purple-400' : 'text-zinc-500'}`} />
                                                    <span className="min-w-0">{feature}</span>
                                                </li>
                                            ))}
                                        </ul>

                                        <button className={`w-full py-4 rounded-xl font-bold text-sm transition-all active:scale-[0.98] ${plan.color === 'blue' ? 'bg-blue-500 text-white hover:bg-blue-400 shadow-[0_10px_25px_-5px_rgba(59,130,246,0.4)]' :
                                            plan.color === 'purple' ? 'bg-purple-500 text-white hover:bg-purple-400 shadow-[0_10px_25px_-5px_rgba(147,51,234,0.4)]' :
                                                'bg-white/5 text-white hover:bg-white/10'
                                            }`}>
                                            Start {plan.name} Trial
                                        </button>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Background Decoration */}
                        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 blur-[120px] rounded-full -mr-48 -mt-48"></div>
                        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/5 blur-[120px] rounded-full -ml-48 -mb-48"></div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
