import { useParams, Link, useNavigate } from "react-router-dom";
import { fetchMovieDetails, fetchRecommendations, fetchMovieTrailers } from "@/services/tmdb";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import MovieRow from "@/components/MovieRow";
import { Heart, Star, Calendar, Tag, ArrowLeft, Play } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

export default function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, toggleFavorite, setLastViewed } = useAuth();

  const { data: movie, isLoading } = useQuery({
    queryKey: ["movie", id],
    queryFn: () => fetchMovieDetails(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 10,
  });

  const { data: similar = [] } = useQuery({
    queryKey: ["recommendations", id],
    queryFn: () => fetchRecommendations(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 10,
  });

  const { data: trailers = [] } = useQuery({
    queryKey: ["trailers", id],
    queryFn: () => fetchMovieTrailers(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 10,
  });

  const [activeTrailer, setActiveTrailer] = useState<string | null>(null);

  const isFavorite = user?.favorites.includes(id || "") ?? false;

  useEffect(() => {
    if (movie && isAuthenticated && id) {
      setLastViewed(id);
    }
  }, [movie?.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 text-center text-muted-foreground">
          <div className="animate-pulse">Loading...</div>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 text-center text-muted-foreground">
          <p className="text-lg">Movie not found</p>
          <Link to="/movies" className="text-primary hover:underline text-sm mt-2 inline-block">
            Back to movies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20">
        {/* Hero */}
        <div className="relative h-[50vh] min-h-[400px]">
          <img
            src={movie.backdrop || movie.posterUrl}
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 hero-overlay" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-32 relative z-10 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row gap-8"
          >
            {/* Poster */}
            <div className="flex-shrink-0">
              <img
                src={movie.posterUrl}
                alt={movie.title}
                className="w-48 md:w-64 rounded-lg shadow-2xl border border-border/50"
              />
            </div>

            {/* Info */}
            <div className="space-y-4 flex-1">
              <button
                onClick={() => navigate(-1)}
                className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground">{movie.title}</h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-cinema-gold text-cinema-gold" />
                  <span className="text-foreground font-semibold">{movie.rating}</span>/10
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {movie.releaseYear}
                </span>
                <span className="flex items-center gap-1">
                  <Tag className="w-4 h-4" />
                  {movie.genre.join(", ")}
                </span>
              </div>

              <p className="text-muted-foreground leading-relaxed max-w-2xl">{movie.description}</p>

              <div className="flex items-center gap-3 pt-2">
                {isAuthenticated && (
                  <button
                    onClick={() => toggleFavorite(movie.id)}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-md font-semibold text-sm transition-colors ${
                      isFavorite
                        ? "bg-primary text-primary-foreground cinema-glow"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
                    {isFavorite ? "In Favorites" : "Add to Favorites"}
                  </button>
                )}
              </div>

              {/* Genre badges */}
              <div className="flex flex-wrap gap-2 pt-2">
                {movie.genre.map((g) => (
                  <span
                    key={g}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Trailers */}
          {trailers.length > 0 && (
            <div className="mt-12">
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <Play className="w-5 h-5 text-primary" /> Trailers
              </h2>
              {activeTrailer ? (
                <div className="aspect-video w-full max-w-3xl rounded-lg overflow-hidden border border-border/50">
                  <iframe
                    src={`https://www.youtube.com/embed/${activeTrailer}?autoplay=1`}
                    title="Movie Trailer"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                </div>
              ) : null}
              <div className="flex flex-wrap gap-3 mt-4">
                {trailers.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => setActiveTrailer(t.key)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTrailer === t.key
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    <Play className="w-3 h-3" />
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Similar */}
          {similar.length > 0 && (
            <div className="mt-16">
              <MovieRow title="You Might Also Like" movies={similar} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
