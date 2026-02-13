import { useAuth } from "@/contexts/AuthContext";
import { fetchMoviesByIds } from "@/services/tmdb";
import MovieCard from "@/components/MovieCard";
import Navbar from "@/components/Navbar";
import SkeletonCard from "@/components/SkeletonCard";
import { Heart } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";

export default function Favorites() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const favoriteIds = user?.favorites || [];

  const { data: favoriteMovies = [], isLoading } = useQuery({
    queryKey: ["favoriteMovies", favoriteIds],
    queryFn: () => fetchMoviesByIds(favoriteIds),
    enabled: favoriteIds.length > 0,
    staleTime: 1000 * 60 * 5,
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center gap-3">
            <Heart className="w-6 h-6 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">My Favorites</h1>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {Array.from({ length: favoriteIds.length }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : favoriteMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {favoriteMovies.map((movie, i) => (
                <MovieCard key={movie.id} movie={movie} index={i} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 space-y-3">
              <Heart className="w-12 h-12 text-muted-foreground mx-auto" />
              <p className="text-lg text-muted-foreground">No favorites yet</p>
              <p className="text-sm text-muted-foreground">
                Browse movies and add them to your favorites
              </p>
              <Link
                to="/movies"
                className="inline-block mt-4 bg-primary text-primary-foreground px-6 py-2.5 rounded-md text-sm font-semibold hover:bg-primary/90 transition-colors"
              >
                Browse Movies
              </Link>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
