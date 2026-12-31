import express from "express";
import dotenv from "dotenv";
import { runChatAgent } from "./workflow.js";

dotenv.config();
const app = express();
const port = Number(process.env.PORT || 8003);
app.use(express.json());
app.get("/health", (_req, res) => res.json({ service: "agent", status: "ok" }));
app.post("/run", async (req, res) => {
  try {
    const { prompt } = req.body ?? {};
    if (!prompt?.trim()) return res.status(400).json({ message: "prompt is required" });
    const answer = await runChatAgent(prompt.trim());
    res.json({ answer });
  } catch (error) {
    console.error("Agent error:", error);
    res.status(500).json({ message: error.message || "Agent failed" });
  }
});
app.listen(port, () => console.log(`Agent service started at http://localhost:${port}`));
