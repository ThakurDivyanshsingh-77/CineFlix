export interface Movie {
  id: string;
  title: string;
  genre: string[];
  rating: number;
  description: string;
  posterUrl: string;
  releaseYear: number;
  backdrop?: string;
}
