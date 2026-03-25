import { Router, Request, Response } from "express";
import multer from "multer";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

import { chunkText } from "../utils/chunkText.js";
import { addDocuments } from "../vector/store.js";
import { updateProject } from "../utils/projectStore.js";



const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("file"), async (req: Request, res: Response) => {
    try {
        const { projectId } = req.body;
        const file = req.file;

        if (!file || !projectId) {
            return res.status(400).json({ error: "Missing file or projectId" });
        }

        let text = "";
        const fileName = file.originalname;

        if (fileName.endsWith(".pdf")) {
            const data = await pdf(file.buffer);
            text = data.text;
        } else {
            text = file.buffer.toString("utf-8");
        }

        const chunks = await chunkText(text, fileName);
        await addDocuments(projectId, chunks);

        res.json({ message: "File processed and indexed successfully", chunks: chunks.length });
    } catch (error: any) {
        console.error("Upload Error:", error);
        res.status(500).json({ error: error.message });
    }
});

export default router;

