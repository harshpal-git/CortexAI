import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Conversation from "./models/Conversation.js";

dotenv.config();
const app = express();
const port = Number(process.env.PORT || 8002);
app.use(express.json());
app.get("/health", (_req, res) => res.json({ service: "chat", status: "ok" }));

// Gateway forwards /api/chat/* here. Auth is enforced by the session cookie at the gateway boundary in later stages.
app.get("/conversations", async (req, res) => {
  const userId = req.header("x-user-id");
  if (!userId) return res.status(401).json({ message: "x-user-id is required" });
  const conversations = await Conversation.find({ userId }).sort({ updatedAt: -1 });
  res.json({ conversations });
});
app.post("/conversations", async (req, res) => {
  const userId = req.header("x-user-id");
  if (!userId) return res.status(401).json({ message: "x-user-id is required" });
  const conversation = await Conversation.create({ userId, title: req.body.title || "New chat" });
  res.status(201).json({ conversation });
});
app.post("/conversations/:id/messages", async (req, res) => {
  const userId = req.header("x-user-id");
  const { content } = req.body ?? {};
  if (!userId || !content?.trim()) return res.status(400).json({ message: "user and message content are required" });
  const conversation = await Conversation.findOne({ _id: req.params.id, userId });
  if (!conversation) return res.status(404).json({ message: "Conversation not found" });
  conversation.messages.push({ role: "user", content: content.trim() });
  await conversation.save();
  res.status(201).json({ conversation });
});

await mongoose.connect(process.env.MONGODB_URI);
app.listen(port, () => console.log(`Chat service started at http://localhost:${port}`));
