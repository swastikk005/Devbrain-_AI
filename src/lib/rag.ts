import { ai, EMBEDDING_MODEL, supabase } from "./ai";

export interface DocumentChunk {
    content: string;
    metadata: {
        fileName: string;
        filePath: string;
        startLine: number;
        endLine: number;
    };
}

/**
 * Splits text into overlapping chunks for better context retrieval.
 */
export function chunkText(text: string, filePath: string, chunkSize = 1000, overlap = 200): DocumentChunk[] {
    const lines = text.split("\n");
    const chunks: DocumentChunk[] = [];

    // This is a simplified chunking logic by lines for better developer context
    let currentChunk: string[] = [];
    let currentStartLine = 1;

    for (let i = 0; i < lines.length; i++) {
        currentChunk.push(lines[i]);

        // Check if we hit chunk size or end of file
        if (i > 0 && (i % 30 === 0 || i === lines.length - 1)) {
            chunks.push({
                content: currentChunk.join("\n"),
                metadata: {
                    fileName: filePath.split("/").pop() || "",
                    filePath: filePath,
                    startLine: currentStartLine,
                    endLine: i + 1
                }
            });

            // Handle overlap (move start back)
            const overlapLines = 5;
            currentStartLine = i + 1 - overlapLines;
            currentChunk = lines.slice(Math.max(0, i + 1 - overlapLines), i + 1);
        }
    }

    return chunks;
}

/**
 * Generates an embedding for a piece of text.
 */
export async function generateEmbedding(text: string) {
    const response = await ai.embeddings.create({
        model: EMBEDDING_MODEL,
        input: text.replace(/\n/g, " "),
    });
    return response.data[0].embedding;
}

/**
 * Adds a document to the vector store.
 */
export async function indexDocument(content: string, filePath: string, projectId: string) {
    const chunks = chunkText(content, filePath);

    if (!supabase) {
        console.error("Supabase client not initialized. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
        throw new Error("Vector storage (Supabase) is not configured.");
    }

    for (const chunk of chunks) {
        const embedding = await generateEmbedding(chunk.content);

        // Store in Supabase Vector (assumes a 'documents' table exists with an 'embedding' vector column)
        const { error } = await supabase.from("documents").insert({
            project_id: projectId,
            content: chunk.content,
            metadata: chunk.metadata,
            embedding: embedding
        });

        if (error) {
            console.error("Error indexing chunk:", error);
            throw error;
        }
    }
}

/**
 * Core RAG Retrieval - finds relevant chunks for a question.
 */
export async function retrieveContext(query: string, projectId: string, limit = 5) {
    const queryEmbedding = await generateEmbedding(query);

    if (!supabase) {
        console.error("Supabase client not initialized.");
        return [];
    }

    // Call Supabase RPC function for vector similarity search
    const { data, error } = await supabase.rpc("match_documents", {
        query_embedding: queryEmbedding,
        match_threshold: 0.5,
        match_count: limit,
        filter_project_id: projectId
    });

    if (error) {
        console.error("Error retrieving context:", error);
        return [];
    }

    return data || [];
}
