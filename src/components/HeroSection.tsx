import { motion } from "framer-motion";
import { Play, Info } from "lucide-react";
import { Link } from "react-router-dom";
import { Movie } from "@/data/movies";
import heroBg from "@/assets/hero-bg.jpg";

interface HeroSectionProps {
  featuredMovie: Movie;
}

export default function HeroSection({ featuredMovie }: HeroSectionProps) {
  return (
    <section className="relative h-[70vh] min-h-[500px] flex items-end">
      <div className="absolute inset-0">
        <img src={heroBg} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 hero-overlay" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-xl space-y-4"
        >
          <span className="text-xs font-semibold tracking-widest uppercase text-primary">
            Featured
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground leading-tight">
            {featuredMovie.title}
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base line-clamp-3">
            {featuredMovie.description}
          </p>
          <div className="flex items-center gap-3 pt-2">
            <Link
              to={`/movie/${featuredMovie.id}`}
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-md font-semibold text-sm hover:bg-primary/90 transition-colors cinema-glow"
            >
              <Play className="w-4 h-4" />
              View Details
            </Link>
            <Link
              to="/movies"
              className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-6 py-3 rounded-md font-semibold text-sm hover:bg-secondary/80 transition-colors"
            >
              <Info className="w-4 h-4" />
              Browse All
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
