import express from "express";
import { env } from "../config/env.js";

const router = express.Router();
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

router.get("/", async (req, res) => {
  const endpoint = String(req.query.endpoint || "").trim();

  if (!endpoint || !endpoint.startsWith("/")) {
    return res.status(400).json({ error: "Valid endpoint query param is required" });
  }

  try {
    const tmdbUrl = new URL(`${TMDB_BASE_URL}${endpoint}`);
    tmdbUrl.searchParams.set("api_key", env.TMDB_API_KEY);

    for (const [key, rawValue] of Object.entries(req.query)) {
      if (key === "endpoint") continue;
      const value = Array.isArray(rawValue) ? rawValue[0] : rawValue;
      if (value !== undefined && value !== null) {
        tmdbUrl.searchParams.set(key, String(value));
      }
    }

    const response = await fetch(tmdbUrl.toString(), {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(15000),
    });
    const rawBody = await response.text();
    let parsedBody = null;
    if (rawBody) {
      try {
        parsedBody = JSON.parse(rawBody);
      } catch {
        parsedBody = { raw: rawBody };
      }
    }

    if (!response.ok) {
      return res.status(response.status).json({
        error: "TMDB API error",
        details: parsedBody,
      });
    }

    return res.json(parsedBody);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    const cause =
      error instanceof Error && "cause" in error && error.cause
        ? String(error.cause)
        : undefined;

    console.error("TMDB proxy error:", { endpoint, message, cause });
    return res.status(502).json({
      error: "Unable to reach TMDB",
      details: cause || message,
    });
  }
});

export default router;
