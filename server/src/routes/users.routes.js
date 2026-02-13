import express from "express";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

router.patch("/me/favorites/:movieId", requireAuth, async (req, res) => {
  try {
    const movieId = String(req.params.movieId || "").trim();
    if (!movieId) {
      return res.status(400).json({ error: "movieId is required" });
    }

    const favorites = req.user.favorites || [];
    const hasMovie = favorites.includes(movieId);

    req.user.favorites = hasMovie
      ? favorites.filter((id) => id !== movieId)
      : [...favorites, movieId];

    await req.user.save();

    return res.json({ user: req.user.toPublic() });
  } catch {
    return res.status(500).json({ error: "Unable to update favorites" });
  }
});

router.patch("/me/last-viewed", requireAuth, async (req, res) => {
  try {
    const movieId = String(req.body?.movieId || "").trim();
    if (!movieId) {
      return res.status(400).json({ error: "movieId is required" });
    }

    req.user.lastViewed = movieId;
    await req.user.save();

    return res.json({ user: req.user.toPublic() });
  } catch {
    return res.status(500).json({ error: "Unable to update last viewed movie" });
  }
});

export default router;
