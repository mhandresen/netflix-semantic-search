import { useState, useRef, useCallback } from 'react';
import { Movie } from '../types';

// Global cache (outside hook to persist across unmounts)
const cache = new Map<string, Movie[]>();

export function useSemanticSearch() {
  const [results, setResults] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latency, setLatency] = useState<number | null>(null);
  
  const abortController = useRef<AbortController | null>(null);

  const search = useCallback(async (query: string) => {
    // 1. Reset
    if (!query || query.trim() === "") {
      setResults([]);
      setError(null);
      setLatency(null);
      return;
    }

    // 2. Cache Hit
    if (cache.has(query)) {
      setResults(cache.get(query)!);
      setLatency(0); 
      return;
    }

    // 3. Abort previous
    if (abortController.current) {
      abortController.current.abort();
    }

    setIsLoading(true);
    setError(null);
    
    const controller = new AbortController();
    abortController.current = controller;
    const start = performance.now();

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
        signal: controller.signal,
      });

      if (!res.ok) {
        if (res.status === 429) throw new Error("Rate limit exceeded");
        throw new Error("Failed to fetch results");
      }

      // Capture Server-Timing if available
      const serverTiming = res.headers.get("Server-Timing");
      let serverLatency = null;
      if (serverTiming) {
        const match = serverTiming.match(/dur=([\d.]+)/);
        if (match) serverLatency = parseFloat(match[1]);
      }

      const data = await res.json();
      const end = performance.now();
      
      if (!controller.signal.aborted) {
        const movies: Movie[] = data.data || [];
        setResults(movies);
        // Prefer server latency if available, else calc client side
        setLatency(serverLatency || Math.round(end - start));
        cache.set(query, movies);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      if (abortController.current === controller) {
        setIsLoading(false);
      }
    }
  }, []);

  return { results, isLoading, error, latency, search };
}