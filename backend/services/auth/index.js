import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import session from "express-session";
import { createClient } from "redis";
import { RedisStore } from "connect-redis";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();
const app = express();
const port = Number(process.env.PORT || 8001);

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173", credentials: true }));
app.use(express.json());
app.get("/health", (_req, res) => res.json({ service: "auth", status: "ok" }));

const redisClient = createClient({ url: process.env.REDIS_URL || "redis://localhost:6379" });
redisClient.on("error", (err) => console.error("Redis error:", err.message));
await redisClient.connect();

app.use(session({
  name: "cortex.sid",
  store: new RedisStore({ client: redisClient, prefix: "cortex:session:" }),
  secret: process.env.SESSION_SECRET || "dev-only-change-this-secret",
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 7 * 24 * 60 * 60 * 1000 },
}));
app.use("/", authRoutes);

await connectDB();
app.listen(port, () => console.log(`Auth service started at http://localhost:${port}`));
