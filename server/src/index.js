import express from "express";
import dns from "node:dns";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import usersRoutes from "./routes/users.routes.js";
import tmdbRoutes from "./routes/tmdb.routes.js";

dns.setDefaultResultOrder("ipv4first");

const app = express();
const configuredOrigins = env.CLIENT_ORIGIN.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const defaultDevOrigins = ["http://localhost:5173", "http://localhost:8080"];
const allowedOrigins = Array.from(new Set([...defaultDevOrigins, ...configuredOrigins]));

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
  })
);
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/tmdb", tmdbRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const start = async () => {
  app.listen(env.PORT, () => {
    console.log(`API listening on http://localhost:${env.PORT}`);
  });

  try {
    await connectDB(env.MONGODB_URI);
  } catch (error) {
    console.error("MongoDB connection failed. API is up, but auth/user endpoints may fail.", error);
  }
};

start().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
