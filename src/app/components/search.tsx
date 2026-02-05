"use client";

import { useEffect, useState } from "react";
import { Search as SearchIcon, AlertCircle, Zap, Film } from "lucide-react";
import { useSemanticSearch } from "../hooks/use-semantic-search";
import { Movie } from "../types";

// PROPS Interface: This component now communicates with the parent
interface SearchProps {
  onHoverMovie: (movie: Movie | null) => void;
}

export function Search({ onHoverMovie }: SearchProps) {
  const [query, setQuery] = useState("");
  const { results, isLoading, error, latency, search } = useSemanticSearch();

  // Debounce logic
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      search(query);
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [query, search]);

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Search Input */}
      <div className="relative group z-50 mb-8 md:mb-12">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-red-600/30 to-red-900/30 rounded-full blur opacity-0 group-focus-within:opacity-100 transition duration-500"></div>
        <div className="relative flex items-center">
          <SearchIcon className={`absolute left-4 w-5 h-5 transition-colors duration-300 ${isLoading ? 'text-red-500 animate-pulse' : 'text-gray-400'}`} />
          <input
            type="text"
            className="block w-full pl-12 pr-32 py-4 bg-white/5 border border-white/10 backdrop-blur-xl rounded-full text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500/50 text-base shadow-2xl transition-all"
            placeholder="Describe the vibe... (e.g. '90s thriller that makes me think')"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {latency !== null && !isLoading && (
            <div className="absolute right-4 flex items-center space-x-1.5 px-2 py-1 rounded-md bg-black/40 border border-white/5">
              <Zap className={`w-3 h-3 ${latency === 0 ? 'text-blue-400' : 'text-green-400'}`} />
              <span className="text-[10px] font-mono text-gray-300">
                {latency === 0 ? 'CACHE' : `${latency}ms`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Results Area */}
      <div className="min-h-[200px]">
        {error && (
          <div className="flex justify-center p-4 mb-4 text-red-400 bg-red-950/20 border border-red-900/30 rounded-lg">
            <AlertCircle className="w-4 h-4 mr-2" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {isLoading ? (
          // RESTORED SKELETON LOADER
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-[140px] w-full rounded-xl bg-white/5 animate-pulse border border-white/5 p-5">
                <div className="h-5 w-2/3 bg-white/10 rounded mb-4" />
                <div className="h-3 w-1/4 bg-white/5 rounded mb-4" />
                <div className="space-y-2">
                  <div className="h-2 w-full bg-white/5 rounded" />
                  <div className="h-2 w-5/6 bg-white/5 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {results.map((movie) => (
              <div 
                key={movie.id}
                // --- HOVER INTERACTION STARTS HERE ---
                onMouseEnter={() => onHoverMovie(movie)}
                onMouseLeave={() => onHoverMovie(null)}
                // -------------------------------------
                className="group relative flex flex-col p-5 bg-zinc-900/40 border border-white/5 rounded-xl hover:bg-zinc-900/60 hover:border-red-500/20 transition-all duration-300 cursor-default overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/0 via-red-500/0 to-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                <div className="flex justify-between items-start mb-3 relative z-10">
                  <div className="flex-1 mr-4">
                     <h3 className="text-base font-semibold text-gray-100 group-hover:text-red-500 transition-colors line-clamp-1">
                      {movie.title}
                    </h3>
                    <div className="flex items-center mt-1 space-x-2">
                       <Film className="w-3 h-3 text-gray-600" />
                       <span className="text-xs text-gray-500 uppercase tracking-wider">{movie.genre}</span>
                    </div>
                  </div>
                  <div className={`flex flex-col items-end`}>
                    <span className={`text-sm font-bold font-mono ${movie.score > 0.85 ? 'text-green-400' : 'text-yellow-500'}`}>
                      {Math.round(movie.score * 100)}%
                    </span>
                    <span className="text-[10px] text-gray-600 uppercase">Match</span>
                  </div>
                </div>
                <p className="relative z-10 text-sm text-gray-400 leading-relaxed line-clamp-3 group-hover:text-gray-300 transition-colors">
                  {movie.overview}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}