"use client";

import { useState } from "react";
import { Search } from "./components/search";
import { SystemInfo } from "./components/system-info";
import { Movie } from "./types";

export default function Home() {
  const [activeMovie, setActiveMovie] = useState<Movie | null>(null);

  return (
    <main className="relative h-screen w-full bg-black text-white overflow-hidden">
      
      {/* --- FIXED BACKGROUND LAYER --- */}
      {/* These stay locked in place while content scrolls */}
      <div className={`absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-red-900/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen transition-opacity duration-700 ${activeMovie ? 'opacity-0' : 'opacity-100'}`} />
      <div className={`absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-red-900/10 rounded-full blur-[100px] pointer-events-none mix-blend-screen transition-opacity duration-700 ${activeMovie ? 'opacity-0' : 'opacity-100'}`} />
      
      {/* Movie Poster Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-700 ease-in-out"
        style={{
           backgroundImage: activeMovie?.poster_url 
             ? `url('${activeMovie.poster_url}')` 
             : 'none',
           opacity: activeMovie ? 0.4 : 0
        }}
      />
      
      {/* Gradient & Noise */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40 pointer-events-none" />
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>

      {/* --- SCROLLABLE CONTENT AREA --- */}
      {/* This div allows scrolling when results appear, but centers content initially */}
      <div className="relative z-10 h-full w-full overflow-y-auto scroll-smooth">
        
        <SystemInfo />

        <div className="min-h-full flex flex-col items-center justify-center p-4 py-20">
          <div className="w-full max-w-4xl flex flex-col items-center gap-6">
            
            {/* Header */}
            <div className="flex flex-col items-center space-y-6 text-center transition-all duration-500">
              <div className="inline-flex items-center justify-center px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">
                  ✨ Powered by OpenAI
                </span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-white">
                Netflix <span className="text-red-600 drop-shadow-[0_0_15px_rgba(220,38,38,0.5)]">Semantic</span>
              </h1>
            </div>

            {/* Search Component */}
            <Search onHoverMovie={setActiveMovie} />
            
          </div>

          <footer className="mt-20 text-gray-700 text-[10px] uppercase tracking-widest font-medium">
            Concept Portfolio
          </footer>
        </div>
      </div>
    </main>
  )
}