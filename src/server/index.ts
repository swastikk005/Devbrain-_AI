import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import uploadRoutes from "./routes/upload.js";
import githubRoutes from "./routes/github.js";
import chatRoutes from "./routes/chat.js";
import projectsRoutes from "./routes/projects.js";
import visionRoutes from "./routes/vision.js";
import shareRoutes from "./routes/share.js";
import docsRoutes from "./routes/docs.js";

import { indexDemoProject } from "./demo.js";


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

indexDemoProject().catch(console.error);

app.use(cors());
app.use(express.json({ limit: "50mb" }));

// Routes
app.use("/api/projects", projectsRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/github", githubRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/vision", visionRoutes);
app.use("/api/share", shareRoutes);
app.use("/api/docs", docsRoutes);

app.get("/health", (req: Request, res: Response) => {
    res.json({ status: "ok", message: "DevBrain AI Backend is running" });
});

app.listen(PORT, () => {
    console.log(`🚀 DevBrain AI Backend running on http://localhost:${PORT}`);
});

