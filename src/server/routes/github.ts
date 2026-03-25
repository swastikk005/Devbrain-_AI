import { Router, Request, Response } from "express";

import simpleGit from "simple-git";

import fs from "fs-extra";
import path from "path";
import { chunkText } from "../utils/chunkText.js";
import { addDocuments } from "../vector/store.js";
import { getProjects, addProject, updateProject } from "../utils/projectStore.js";


const router = Router();
const git = simpleGit();

const IGNORE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".gif", ".pdf", ".zip", ".exe", ".bin"];
const IGNORE_DIRS = ["node_modules", ".git", "dist", "build", ".next", ".cache"];

router.post("/", async (req: Request, res: Response) => {
    const { repoUrl, name } = req.body;

    // Create new project if name provided
    let projectId: string;
    if (name) {
        projectId = name.toLowerCase().replace(/[^a-z0-9]/g, "-") + "-" + Date.now();
        addProject({
            id: projectId,
            name,
            description: `Imported from ${repoUrl}`,
            createdAt: new Date().toISOString(),
            filesCount: 0,
        });
    } else {
        return res.status(400).json({ error: "Project name is required" });
    }

    const tempDir = path.join(process.cwd(), "temp_repos", projectId);

    try {
        if (!repoUrl) {
            return res.status(400).json({ error: "Missing repoUrl" });
        }


        if (await fs.pathExists(tempDir)) {
            await fs.remove(tempDir);
        }

        await git.clone(repoUrl, tempDir);

        const filesToIndex: string[] = [];

        function walkDir(currentDir: string) {
            const files = fs.readdirSync(currentDir);
            for (const file of files) {
                const filePath = path.join(currentDir, file);
                const stat = fs.statSync(filePath);

                if (stat.isDirectory()) {
                    if (!IGNORE_DIRS.includes(file)) {
                        walkDir(filePath);
                    }
                } else {
                    if (!IGNORE_EXTENSIONS.includes(path.extname(file).toLowerCase())) {
                        filesToIndex.push(filePath);
                    }
                }
            }
        }

        walkDir(tempDir);

        let totalChunks = 0;
        for (const filePath of filesToIndex) {
            try {
                const content = fs.readFileSync(filePath, "utf-8");
                const relativePath = path.relative(tempDir, filePath);
                const chunks = await chunkText(content, relativePath);
                await addDocuments(projectId, chunks);
                totalChunks += chunks.length;
            } catch (e) {
                console.error(`Error indexing ${filePath}:`, e);
            }
        }

        await fs.remove(tempDir);

        // Update project metadata
        updateProject(projectId, { filesCount: filesToIndex.length });

        res.json({ message: "Repository indexed successfully", projectId, filesProcessed: filesToIndex.length, totalChunks });

    } catch (error: any) {
        console.error("GitHub Import Error:", error);
        if (await fs.pathExists(tempDir)) await fs.remove(tempDir);
        res.status(500).json({ error: error.message });
    }
});

export default router;

