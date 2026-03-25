import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECTS_FILE = path.join(__dirname, "../../data/projects.json");

// Ensure data directory exists
const dataDir = path.dirname(PROJECTS_FILE);
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

interface Project {
    id: string;
    name: string;
    description?: string;
    createdAt: string;
    filesCount: number;
}

// Initial state with Jarvis Demo
const INITIAL_PROJECTS: Project[] = [
    {
        id: "jarvis-ai-demo",
        name: "J.A.R.V.I.S. (Demo)",
        description: "Pre-indexed neural core for demo analysis.",
        createdAt: new Date().toISOString(),
        filesCount: 0,
    }
];

export function getProjects(): Project[] {
    if (!fs.existsSync(PROJECTS_FILE)) {
        saveProjects(INITIAL_PROJECTS);
        return INITIAL_PROJECTS;
    }
    try {
        const data = fs.readFileSync(PROJECTS_FILE, "utf-8");
        return JSON.parse(data);
    } catch (e) {
        return INITIAL_PROJECTS;
    }
}

export function saveProjects(projects: Project[]) {
    fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2));
}

export function addProject(project: Project) {
    const projects = getProjects();
    projects.push(project);
    saveProjects(projects);
}

export function updateProject(projectId: string, updates: Partial<Project>) {
    let projects = getProjects();
    projects = projects.map(p => p.id === projectId ? { ...p, ...updates } : p);
    saveProjects(projects);
}

export function deleteProject(projectId: string) {
    let projects = getProjects();
    projects = projects.filter(p => p.id !== projectId);
    saveProjects(projects);
}

