// types/index.ts
export interface Movie {
  id: string;
  score: number;
  title: string;
  overview: string;
  genre: string;
  poster_path: string; // We'll need this for the background effect
}

export interface SearchState {
  results: Movie[];
  isLoading: boolean;
  error: string | null;
  latency: number | null;
}