"use client";

import { useState } from "react";

export function SimpleTooltip({ 
  children, 
  content 
}: { 
  children: React.ReactNode; 
  content: React.ReactNode 
}) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div 
      className="relative flex items-center"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div className="absolute top-full mt-2 right-0 w-64 p-3 bg-zinc-950 border border-zinc-800 rounded-lg shadow-xl z-50 animate-in fade-in zoom-in-95 duration-200">
          <div className="text-xs text-gray-300 leading-relaxed">
            {content}
          </div>
        </div>
      )}
    </div>
  );
}