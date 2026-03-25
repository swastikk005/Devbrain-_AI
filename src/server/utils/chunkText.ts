/**
 * A simple recursive character splitter to avoid LangChain dependency issues.
 * Splits text into chunks based on separators, keeping chunks under chunkSize.
 */
function splitText(text: string, chunkSize: number, chunkOverlap: number): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
        let end = start + chunkSize;

        if (end < text.length) {
            // Look for any of the separators within the last 20% of the chunk
            const searchSpace = text.substring(start + Math.floor(chunkSize * 0.8), end);
            const lastNewline = searchSpace.lastIndexOf("\n");
            const lastSpace = searchSpace.lastIndexOf(" ");

            const breakPoint = lastNewline !== -1 ? lastNewline : (lastSpace !== -1 ? lastSpace : -1);

            if (breakPoint !== -1) {
                end = start + Math.floor(chunkSize * 0.8) + breakPoint + 1;
            }
        }

        chunks.push(text.substring(start, end));
        start = end - chunkOverlap;

        // Safety break
        if (start >= text.length || end >= text.length && start >= end) break;
        if (start < 0) start = 0;
        if (chunks.length > 5000) break; // Limit to 5000 chunks
    }

    return chunks;
}

export async function chunkText(text: string, fileName: string, chunkSize: number = 3000, chunkOverlap: number = 400) {
    const rawChunks = splitText(text, chunkSize, chunkOverlap);

    return rawChunks.map((content, index) => ({
        pageContent: content,
        metadata: {
            fileName,
            chunkIndex: index,
            length: content.length,
        },
    }));
}

