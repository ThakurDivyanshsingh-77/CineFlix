import { Movie } from "@/data/movies";
import { apiRequest } from "@/services/api";

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

function resolveImageUrl(path: string | null | undefined, size: "w500" | "w1280"): string | undefined {
  if (!path || path === "N/A") return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

async function tmdbFetch(endpoint: string, params: Record<string, string> = {}) {
  const query = new URLSearchParams({ endpoint, ...params });
  return apiRequest<any>(`/api/tmdb?${query.toString()}`);
}

function mapTmdbMovie(m: any): Movie {
  return {
    id: String(m.id),
    title: m.title || m.name || "Untitled",
    genre: m.genre_ids?.map((id: number) => genreMap[id] || "Other") ?? 
           m.genres?.map((g: any) => g.name) ?? [],
    rating: Math.round((m.vote_average || 0) * 10) / 10,
    description: m.overview || "",
    posterUrl: resolveImageUrl(m.poster_path, "w500") || "/placeholder.svg",
    releaseYear: m.release_date
      ? new Date(m.release_date).getFullYear()
      : 0,
    backdrop: resolveImageUrl(m.backdrop_path, "w1280"),
  };
}

const genreMap: Record<number, string> = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy",
  80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family",
  14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music",
  9648: "Mystery", 10749: "Romance", 878: "Sci-Fi", 10770: "TV Movie",
  53: "Thriller", 10752: "War", 37: "Western",
};

export async function fetchTrending(): Promise<Movie[]> {
  const data = await tmdbFetch("/trending/movie/week");
  return (data.results || []).map(mapTmdbMovie);
}

export async function fetchPopular(page = 1): Promise<{ movies: Movie[]; totalPages: number }> {
  const data = await tmdbFetch("/movie/popular", { page: String(page) });
  return {
    movies: (data.results || []).map(mapTmdbMovie),
    totalPages: Math.min(data.total_pages || 1, 500),
  };
}

export async function fetchMovieDetails(id: string): Promise<Movie | null> {
  try {
    const data = await tmdbFetch(`/movie/${id}`, { append_to_response: "recommendations" });
    return mapTmdbMovie(data);
  } catch {
    return null;
  }
}

export async function fetchRecommendations(id: string): Promise<Movie[]> {
  try {
    const data = await tmdbFetch(`/movie/${id}/recommendations`);
    return (data.results || []).slice(0, 8).map(mapTmdbMovie);
  } catch {
    return [];
  }
}

export async function searchMovies(query: string, page = 1): Promise<{ movies: Movie[]; totalPages: number }> {
  const data = await tmdbFetch("/search/movie", { query, page: String(page) });
  return {
    movies: (data.results || []).map(mapTmdbMovie),
    totalPages: Math.min(data.total_pages || 1, 500),
  };
}

export async function fetchByGenre(genreId: number, page = 1): Promise<{ movies: Movie[]; totalPages: number }> {
  const data = await tmdbFetch("/discover/movie", {
    with_genres: String(genreId),
    sort_by: "popularity.desc",
    page: String(page),
  });
  return {
    movies: (data.results || []).map(mapTmdbMovie),
    totalPages: Math.min(data.total_pages || 1, 500),
  };
}

export async function fetchGenres(): Promise<{ id: number; name: string }[]> {
  const data = await tmdbFetch("/genre/movie/list");
  return data.genres || [];
}

export async function fetchMovieTrailers(id: string): Promise<{ key: string; name: string }[]> {
  try {
    const data = await tmdbFetch(`/movie/${id}/videos`);
    return (data.results || [])
      .filter((v: any) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"))
      .map((v: any) => ({ key: v.key, name: v.name }));
  } catch {
    return [];
  }
}

export async function fetchMoviesByIds(ids: string[]): Promise<Movie[]> {
  const results = await Promise.all(
    ids.map((id) => fetchMovieDetails(id).catch(() => null))
  );
  return results.filter((m): m is Movie => m !== null);
}
