import { Router, Request, Response } from "express";
import { OpenAI } from "openai";

const router = Router();
const apiKey = process.env.VITE_OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;

let openai: any;
if (apiKey) {
    openai = new OpenAI({
        apiKey,
        baseURL: "https://openrouter.ai/api/v1",
    });
}

router.post("/", async (req: Request, res: Response) => {
    try {
        const { image, prompt } = req.body;

        if (!image || !apiKey) {
            return res.status(400).json({ error: "Missing image or API key" });
        }

        const response = await openai.chat.completions.create({
            model: "google/gemini-2.0-flash-001",
            messages: [
                {
                    role: "user",
                    content: [
                        { type: "text", text: prompt || "Analyze this code or UI screenshot and explain its logic or design structure." },
                        {
                            type: "image_url",
                            image_url: {
                                url: image
                            }
                        }
                    ]
                }
            ]
        });

        res.json({ analysis: response.choices[0].message.content });
    } catch (error: any) {
        console.error("Vision Error:", error);
        res.status(500).json({ error: error.message });
    }
});

export default router;

