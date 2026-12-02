/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import { ChefHat, UtensilsCrossed } from "lucide-react";

interface FoodImageProps {
  src: string;
  alt: string;
  aspect?: "video" | "square";
  className?: string;
}

export function FoodImage({
  src,
  alt,
  aspect = "video",
  className = "",
}: FoodImageProps) {
  const [hasError, setHasError] = useState(false);

  const aspectClass = aspect === "square" ? "aspect-square" : "aspect-video";

  return (
    <div
      className={`relative overflow-hidden bg-[#1A1A1A] ${aspectClass} ${className}`}
    >
      {!hasError && src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-center block transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#111111] via-[#1A1A1A] to-[#261B0A] border border-[#F59E0B]/25 p-4 text-center">
          <div className="w-12 h-12 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 flex items-center justify-center mb-2">
            <ChefHat className="w-6 h-6 text-[#F59E0B]" />
          </div>
          <span className="text-xs font-bold tracking-wider uppercase text-[#F59E0B]">
            Devine Dishes
          </span>
          <span className="text-[11px] text-neutral-300 mt-0.5 line-clamp-1 flex items-center gap-1">
            <UtensilsCrossed className="w-3 h-3 text-[#F59E0B]/80 shrink-0" />
            {alt}
          </span>
        </div>
      )}
    </div>
  );
}
