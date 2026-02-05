"use client";

import { useState } from "react";
import { Info } from "lucide-react";

export function SystemInfo() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="absolute top-6 right-6 z-50">
      <div 
        className="relative"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        {/* The Trigger Button */}
        <div 
          className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border text-xs transition-all cursor-help ${
            isOpen 
              ? "bg-zinc-800 border-white/20 text-white" 
              : "bg-zinc-900/50 backdrop-blur border-white/10 text-gray-400 hover:text-white"
          }`}
        >
          <Info className="w-3 h-3" />
          <span className="font-mono">Architecture</span>
        </div>

        {/* The Tooltip Content - Rendered Conditionally */}
        <div 
          className={`absolute top-full right-0 mt-3 w-72 p-4 bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl transition-all duration-200 origin-top-right ${
            isOpen 
              ? "opacity-100 scale-100 translate-y-0 visible" 
              : "opacity-0 scale-95 -translate-y-2 invisible pointer-events-none"
          }`}
        >
          {/* Decorative Triangle */}
          <div className="absolute -top-1.5 right-4 w-3 h-3 bg-zinc-950 border-t border-l border-zinc-800 transform rotate-45" />

          <div className="relative z-10">
            <h4 className="font-semibold text-white text-xs mb-3 uppercase tracking-wider">
              System Design Strategy
            </h4>
            <ul className="space-y-2.5">
              <li className="flex items-start text-xs text-gray-400">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1 mr-2 flex-shrink-0 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                <span>
                  <strong className="text-gray-200">Embeddings:</strong><br/> 
                  OpenAI text-embedding-3-small
                </span>
              </li>
              <li className="flex items-start text-xs text-gray-400">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1 mr-2 flex-shrink-0" />
                <span>
                  <strong className="text-gray-200">Vector DB:</strong><br/> 
                  Pgvector with HNSW Index (O(log n))
                </span>
              </li>
              <li className="flex items-start text-xs text-gray-400">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1 mr-2 flex-shrink-0" />
                <span>
                  <strong className="text-gray-200">Latency:</strong><br/> 
                  Edge Caching + Optimistic UI
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}