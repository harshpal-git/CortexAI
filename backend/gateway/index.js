import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { createProxyMiddleware } from "http-proxy-middleware";
// structure

dotenv.config();
const app = express();
const port = Number(process.env.PORT || 8000);

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173", credentials: true }));
app.use(morgan("dev"));
app.get("/health", (_req, res) => res.json({ service: "gateway", status: "ok" }));

const routes = [
  ["/api/auth", process.env.AUTH_SERVICE_URL || "http://localhost:8001"],
  ["/api/chat", process.env.CHAT_SERVICE_URL || "http://localhost:8002"],
  ["/api/agent", process.env.AGENT_SERVICE_URL || "http://localhost:8003"],
];
for (const [path, target] of routes) {
  app.use(path, createProxyMiddleware({
    target, changeOrigin: true,
    pathRewrite: (requestPath) => requestPath.replace(new RegExp(`^${path}`), ""),
  }));
}
app.listen(port, () => console.log(`Gateway started at http://localhost:${port}`));
