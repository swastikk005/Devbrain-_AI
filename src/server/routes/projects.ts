import { Router, Request, Response } from "express";
import { getProjects, addProject, deleteProject } from "../utils/projectStore.js";
import { deleteProject as deleteVectorCollection, getCollection } from "../vector/store.js";
import { explainProject, analyzeProject } from "../utils/aiInsights.js";


const router = Router();

router.get("/", (req: Request, res: Response) => {
    res.json(getProjects());
});

router.get("/:id/files", async (req: Request, res: Response) => {
    try {
        const projectId = req.params.id as string;
        const collection = await getCollection(projectId);
        const results = await collection.get();

        // Extract unique file names from metadata
        const files = [...new Set(results.metadatas.map((m: any) => m.fileName))];
        res.json({ files });
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

router.get("/:id/files/content", async (req: Request, res: Response) => {
    try {
        const { filename } = req.query;
        const projectId = req.params.id as string;
        const collection = await getCollection(projectId);

        // Fetch all chunks for this file
        const results = await collection.get({
            where: { fileName: filename as string }
        });

        // Sort and combine chunks
        const content = results.documents.join("\n\n---\n\n");
        res.json({ filename, content });
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

router.get("/:id/explain", async (req: Request, res: Response) => {
    try {
        const projectId = req.params.id as string;
        const insights = await explainProject(projectId);
        res.json(insights);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

router.get("/:id/analyze", async (req: Request, res: Response) => {
    try {
        const projectId = req.params.id as string;
        const insights = await analyzeProject(projectId);
        res.json(insights);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

router.post("/", (req: Request, res: Response) => {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });

    const newProject = {
        id: name.toLowerCase().replace(/[^a-z0-9]/g, "-") + "-" + Date.now(),
        name,
        description,
        createdAt: new Date().toISOString(),
        filesCount: 0,
    };

    addProject(newProject);
    res.status(201).json(newProject);
});

router.delete("/:id", async (req: Request, res: Response) => {
    try {
        const projectId = req.params.id as string;
        deleteProject(projectId);
        await deleteVectorCollection(projectId);
        res.json({ success: true });
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

export default router;
