import { NextRequest, NextResponse } from "next/server";

// Mock database for project metadata (Replace with actual DB in production)
let projects = [
    { id: "jarvis", name: "Jarvis AI", description: "Personal assistant project" },
    { id: "fudira", name: "Fudira Admin", description: "Admin panel for Fudira" },
];

export async function GET() {
    return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
    const { name, description } = await req.json();
    const newProject = {
        id: name.toLowerCase().replace(/\s+/g, '-'),
        name,
        description
    };
    projects.push(newProject);
    return NextResponse.json(newProject, { status: 201 });
}
