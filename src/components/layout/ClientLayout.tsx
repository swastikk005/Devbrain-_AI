"use client";

import { useState, useEffect } from "react";
import StartupBootAnimation from "@/components/ui/StartupBootAnimation";
import { ProjectProvider } from "@/context/ProjectContext";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const [isBooted, setIsBooted] = useState(false);

    // Skip boot if already seen in session
    useEffect(() => {
        const hasBooted = sessionStorage.getItem("devbrain_booted");
        if (hasBooted) setIsBooted(true);
    }, []);

    const handleBootComplete = () => {
        setIsBooted(true);
        sessionStorage.setItem("devbrain_booted", "true");
    };

    return (
        <ProjectProvider>
            {!isBooted && <StartupBootAnimation onComplete={handleBootComplete} />}
            <div className={isBooted ? "opacity-100" : "opacity-0 invisible"}>
                {children}
            </div>
        </ProjectProvider>
    );
}
