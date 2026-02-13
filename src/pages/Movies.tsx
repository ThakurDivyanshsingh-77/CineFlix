import { useState, useEffect, useRef, useCallback } from "react";
import { fetchPopular, searchMovies, fetchGenres, fetchByGenre } from "@/services/tmdb";
import { Movie } from "@/data/movies";
import MovieCard from "@/components/MovieCard";
import Navbar from "@/components/Navbar";
import SkeletonCard from "@/components/SkeletonCard";
import { Search, X, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";

export default function Movies() {
  const [query, setQuery] = useState("");
  const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const { data: genres = [] } = useQuery({
    queryKey: ["genres"],
    queryFn: fetchGenres,
    staleTime: 1000 * 60 * 60,
  });

  const isSearching = query.trim().length > 0;

  const fetchFn = useCallback(
    ({ pageParam = 1 }: { pageParam?: number }) => {
      if (isSearching) return searchMovies(query, pageParam);
      if (selectedGenreId) return fetchByGenre(selectedGenreId, pageParam);
      return fetchPopular(pageParam);
    },
    [query, isSearching, selectedGenreId]
  );

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["movies-infinite", isSearching ? query : null, selectedGenreId],
    queryFn: fetchFn,
    initialPageParam: 1,
    getNextPageParam: (lastPage, _, lastPageParam) =>
      (lastPageParam as number) < lastPage.totalPages ? (lastPageParam as number) + 1 : undefined,
    staleTime: 1000 * 60 * 5,
  });

  const movies = data?.pages.flatMap((p) => p.movies) ?? [];

  // Intersection observer for infinite scroll
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleGenreChange = (val: string) => {
    setSelectedGenreId(val ? Number(val) : null);
  };

  const handleSearch = (val: string) => {
    setQuery(val);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <h1 className="text-3xl font-bold text-foreground">Browse Movies</h1>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search movies..."
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-md bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              />
              {query && (
                <button onClick={() => handleSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              value={selectedGenreId || ""}
              onChange={(e) => handleGenreChange(e.target.value)}
              disabled={isSearching}
              className="px-4 py-2.5 rounded-md bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
            >
              <option value="">All Genres</option>
              {genres.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>

          {/* Results */}
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : movies.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {movies.map((movie, i) => (
                  <MovieCard key={`${movie.id}-${i}`} movie={movie} index={i} />
                ))}
              </div>

              {/* Sentinel + loading indicator */}
              <div ref={sentinelRef} className="flex justify-center py-8">
                {isFetchingNextPage && (
                  <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
                )}
                {!hasNextPage && (
                  <p className="text-sm text-muted-foreground">You've reached the end</p>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              <p className="text-lg">No movies found</p>
              <p className="text-sm mt-1">Try adjusting your search</p>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
