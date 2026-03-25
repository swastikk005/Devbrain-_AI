import { Router, Request, Response } from "express";
import fs from "fs";
import path from "path";
import nodeCrypto from "crypto";
import { fileURLToPath } from "url";

const router = Router();

// Fix for __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SHARES_FILE = path.join(__dirname, "../../data/shares.json");

// Ensure data directory exists
if (!fs.existsSync(path.dirname(SHARES_FILE))) {
    fs.mkdirSync(path.dirname(SHARES_FILE), { recursive: true });
}

function getShares(): any {
    if (!fs.existsSync(SHARES_FILE)) return {};
    try {
        return JSON.parse(fs.readFileSync(SHARES_FILE, "utf-8"));
    } catch (e) {
        return {};
    }
}

function saveShares(shares: any) {
    fs.writeFileSync(SHARES_FILE, JSON.stringify(shares, null, 2));
}

router.post("/", async (req: Request, res: Response) => {
    try {
        const { messages, projectId, projectName } = req.body;
        const id = nodeCrypto.randomBytes(4).toString("hex");

        const shares = getShares();
        shares[id] = {
            id,
            messages,
            projectId,
            projectName,
            createdAt: new Date().toISOString()
        };

        saveShares(shares);
        res.json({ id, url: `http://localhost:3000/share/${id}` });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

router.get("/:id", async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const shares = getShares();
        const share = shares[id];

        if (!share) {

            return res.status(404).json({ error: "Share not found" });
        }

        res.json(share);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;

