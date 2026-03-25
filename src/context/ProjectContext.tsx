"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface Project {
    id: string;
    name: string;
    description?: string;
}

interface ProjectContextType {
    projects: Project[];
    activeProject: Project | null;
    setActiveProject: (project: Project) => void;
    isLoading: boolean;
    addProject: (name: string, description: string) => Promise<void>;
    deleteProject: (id: string) => Promise<void>;
    refreshProjects: () => Promise<void>;
    isPricingOpen: boolean;
    setIsPricingOpen: (isOpen: boolean) => void;

}



const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: React.ReactNode }) {
    const [projects, setProjects] = useState<Project[]>([]);
    const [activeProject, setActiveProject] = useState<Project | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isPricingOpen, setIsPricingOpen] = useState(false);


    const fetchProjects = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/projects");
            const data = await res.json();
            setProjects(data);
            if (data.length > 0 && !activeProject) setActiveProject(data[0]);
        } catch (err) {
            console.error("Failed to fetch projects", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const refreshProjects = async () => {
        setIsLoading(true);
        await fetchProjects();
    };


    const addProject = async (name: string, description: string) => {
        try {
            const res = await fetch("http://localhost:5000/api/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, description }),
            });
            const newProject = await res.json();
            setProjects((prev) => [...prev, newProject]);
            setActiveProject(newProject);
        } catch (err) {
            console.error("Failed to add project", err);
        }
    };

    const deleteProject = async (id: string) => {
        try {
            await fetch(`http://localhost:5000/api/projects/${id}`, {
                method: "DELETE"
            });
            setProjects((prev) => prev.filter(p => p.id !== id));
            if (activeProject?.id === id) setActiveProject(null);
        } catch (err) {
            console.error("Failed to delete project", err);
        }
    }

    return (
        <ProjectContext.Provider value={{
            projects,
            activeProject,
            setActiveProject,
            isLoading,
            addProject,
            deleteProject,
            refreshProjects,
            isPricingOpen,
            setIsPricingOpen
        }}>

            {children}
        </ProjectContext.Provider>
    );


}

export function useProjects() {
    const context = useContext(ProjectContext);
    if (context === undefined) {
        throw new Error("useProjects must be used within a ProjectProvider");
    }
    return context;
}
