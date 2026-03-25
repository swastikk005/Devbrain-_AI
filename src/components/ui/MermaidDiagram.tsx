"use client";

import React, { useEffect, useRef } from "react";
import mermaid from "mermaid";

mermaid.initialize({
    startOnLoad: true,
    theme: "dark",
    securityLevel: "loose",
    fontFamily: "var(--font-geist-mono)",
    themeVariables: {
        primaryColor: "#3b82f6",
        primaryTextColor: "#fff",
        primaryBorderColor: "#3b82f6",
        lineColor: "#60a5fa",
        secondaryColor: "#1e293b",
        tertiaryColor: "#0f172a"
    }
});

interface MermaidProps {
    chart: string;
}

export default function MermaidDiagram({ chart }: MermaidProps) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (ref.current && chart) {
            ref.current.removeAttribute("data-processed");
            mermaid.contentLoaded();
        }
    }, [chart]);

    return (
        <div className="mermaid bg-black/20 p-6 rounded-xl border border-white/5 my-4 overflow-x-auto" ref={ref}>
            {chart}
        </div>
    );
}
