import { NextRequest, NextResponse } from "next/server";
import { indexDocument } from "@/lib/rag";

export async function POST(req: NextRequest) {
    try {
        const { content, filePath, projectId } = await req.json();

        if (!content || !filePath || !projectId) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        await indexDocument(content, filePath, projectId);

        return NextResponse.json({ message: "File indexed successfully" });
    } catch (error: any) {
        console.error("Indexing Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
