import { Movie } from "@/data/movies";
import { useAuth } from "@/contexts/AuthContext";
import { Heart, Star } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

interface MovieCardProps {
  movie: Movie;
  index?: number;
}

export default function MovieCard({ movie, index = 0 }: MovieCardProps) {
  const { user, isAuthenticated, toggleFavorite } = useAuth();
  const isFavorite = user?.favorites.includes(movie.id) ?? false;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group relative"
    >
      <Link to={`/movie/${movie.id}`} className="block">
        <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-secondary">
          <img
            src={movie.posterUrl}
            alt={movie.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          <div className="absolute inset-0 card-overlay opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <p className="text-xs text-muted-foreground line-clamp-2">{movie.description}</p>
          </div>
        </div>
      </Link>

      {/* Favorite button */}
      {isAuthenticated && (
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(movie.id);
          }}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-background/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all hover:bg-background/80"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isFavorite ? "fill-primary text-primary" : "text-foreground"
            }`}
          />
        </button>
      )}

      {/* Info */}
      <div className="mt-2 space-y-1">
        <h3 className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
          {movie.title}
        </h3>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-cinema-gold text-cinema-gold" />
            {movie.rating}
          </span>
          <span>•</span>
          <span>{movie.releaseYear}</span>
          <span>•</span>
          <span>{movie.genre[0]}</span>
        </div>
      </div>
    </motion.div>
  );
}
