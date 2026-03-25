import { ChromaClient } from "chromadb";
import { generateEmbedding } from "../embeddings/generateEmbedding.js";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let client: any;
let isMock = false;

try {
    client = new ChromaClient();
    console.log("📡 ChromaDB Client Initialized");
} catch (e) {
    console.warn("⚠️ ChromaDB not found. Switching to Mock Mode.");
    isMock = true;
}

const MOCK_STORE_FILE = path.join(__dirname, "../../data/vector_mock.json");

let mockCollections: any = {};
if (fs.existsSync(MOCK_STORE_FILE)) {
    try {
        mockCollections = JSON.parse(fs.readFileSync(MOCK_STORE_FILE, "utf-8"));
    } catch (e) {
        mockCollections = {};
    }
}

function saveMockStore() {
    const dataDir = path.dirname(MOCK_STORE_FILE);
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(MOCK_STORE_FILE, JSON.stringify(mockCollections, null, 2));
}

export async function getCollection(projectId: string): Promise<any> {
    if (isMock) return {
        name: projectId,
        add: async (data: any) => {
            if (!mockCollections[projectId]) mockCollections[projectId] = [];

            // Convert to internal format
            const docs = data.documents.map((content: string, i: number) => ({
                pageContent: content,
                metadata: data.metadatas[i] || {}
            }));

            mockCollections[projectId].push(...docs);
            saveMockStore();
            console.log(`📝 [Mock] Added ${docs.length} docs to ${projectId}`);
        },
        get: async (options: any) => {
            const docs = mockCollections[projectId] || [];
            if (options?.where?.fileName) {
                const matches = docs.filter((d: any) => d.metadata.fileName === options.where.fileName);
                return { documents: matches.map((m: any) => m.pageContent), metadatas: matches.map((m: any) => m.metadata) };
            }
            return { documents: docs.map((d: any) => d.pageContent), metadatas: docs.map((d: any) => d.metadata) };
        }
    };

    try {
        return await client.getOrCreateCollection({
            name: `project_${projectId.replace(/[^a-zA-Z0-9]/g, "_")}`,
        });
    } catch (e) {
        console.warn("⚠️ ChromaDB connection failed. Using Mock Collection.");
        isMock = true;
        return getCollection(projectId);
    }
}

export async function addDocuments(projectId: string, documents: any[]) {
    try {
        const collection = await getCollection(projectId);

        if (isMock) {
            await collection.add({
                documents: documents.map(d => d.pageContent),
                metadatas: documents.map(d => d.metadata)
            });
            return;
        }

        const ids = documents.map((doc, i) => `${doc.metadata.fileName}_${Date.now()}_${i}`);
        const embeddings = await Promise.all(
            documents.map(async (doc) => await generateEmbedding(doc.pageContent))
        );
        const metadatas = documents.map((doc) => doc.metadata);
        const contents = documents.map((doc) => doc.pageContent);

        await collection.add({
            ids,
            embeddings,
            metadatas,
            documents: contents,
        });
    } catch (e: any) {
        console.error("❌ ChromaDB Add Error:", e.message);
        isMock = true;
    }
}

export async function searchDocuments(projectId: string, query: string, limit: number = 5) {
    if (isMock) {
        const docs = mockCollections[projectId] || [];
        const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 2);

        // Match if any word from query exists in doc
        const matches = docs.filter((d: any) => {
            const content = d.pageContent.toLowerCase();
            return queryWords.some(word => content.includes(word)) || content.includes(query.toLowerCase());
        }).slice(0, limit);

        return {
            documents: [matches.map(m => m.pageContent)],
            metadatas: [matches.map(m => m.metadata)]
        };
    }

    try {
        const collection = await getCollection(projectId);
        const queryEmbedding = await generateEmbedding(query);

        const results = await collection.query({
            queryEmbeddings: [queryEmbedding],
            nResults: limit,
        });

        return results;
    } catch (e: any) {
        console.error("❌ ChromaDB Search Error:", e.message);
        return { documents: [[]], metadatas: [[]] };
    }
}

export async function deleteProject(projectId: string) {
    if (isMock) {
        delete mockCollections[projectId];
        saveMockStore();
        return;
    }
    try {
        await client.deleteCollection({
            name: `project_${projectId.replace(/[^a-zA-Z0-9]/g, "_")}`,
        });
    } catch (e) { }
}

