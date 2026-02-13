import { useAuth } from "@/contexts/AuthContext";
import { fetchTrending, fetchMoviesByIds, fetchRecommendations } from "@/services/tmdb";
import HeroSection from "@/components/HeroSection";
import MovieRow from "@/components/MovieRow";
import Navbar from "@/components/Navbar";
import { useQuery } from "@tanstack/react-query";
import SkeletonCard from "@/components/SkeletonCard";

export default function Index() {
  const { user, isAuthenticated } = useAuth();

  const { data: trending = [], isLoading: trendingLoading } = useQuery({
    queryKey: ["trending"],
    queryFn: fetchTrending,
    staleTime: 1000 * 60 * 10,
  });

  const featured = trending[0];

  // Fetch recommendations based on last viewed movie
  const lastViewedId = user?.lastViewed;
  const { data: recommendations = [] } = useQuery({
    queryKey: ["recommendations", lastViewedId],
    queryFn: () => fetchRecommendations(lastViewedId!),
    enabled: isAuthenticated && !!lastViewedId,
    staleTime: 1000 * 60 * 5,
  });

  // Fetch favorite movies to show a row
  const favoriteIds = user?.favorites || [];
  const { data: favoriteMovies = [] } = useQuery({
    queryKey: ["favoriteMovies", favoriteIds],
    queryFn: () => fetchMoviesByIds(favoriteIds),
    enabled: isAuthenticated && favoriteIds.length > 0,
    staleTime: 1000 * 60 * 5,
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {featured ? (
          <HeroSection featuredMovie={featured} />
        ) : (
          <div className="h-[70vh] min-h-[500px] bg-secondary animate-pulse" />
        )}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 py-10">
          {isAuthenticated && recommendations.length > 0 && (
            <MovieRow title="Recommended for You" movies={recommendations} />
          )}
          {trendingLoading ? (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-foreground">Trending Now</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            </section>
          ) : (
            <MovieRow title="Trending Now" movies={trending.slice(0, 8)} />
          )}
          {isAuthenticated && favoriteMovies.length > 0 && (
            <MovieRow title="Your Favorites" movies={favoriteMovies.slice(0, 6)} />
          )}
        </div>
      </main>
    </div>
  );
}
