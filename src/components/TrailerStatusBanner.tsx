"use client";

import React from "react";
import { Clock, MapPin, Navigation } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function TrailerStatusBanner() {
  const { trailerStatus } = useStore();

  const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(
    trailerStatus.mapsQuery
  )}`;

  return (
    <div className="sticky top-0 z-30 bg-[#111111] text-white border-b border-white/10 shadow-md">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {trailerStatus.isOpen ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-extrabold tracking-wide uppercase">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              OPEN NOW
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#F59E0B] text-xs font-extrabold tracking-wide uppercase">
              <span className="inline-flex rounded-full h-2 w-2 bg-[#F59E0B]" />
              CLOSED / PRE-ORDER
            </span>
          )}

          <div className="flex items-center gap-1.5 text-xs sm:text-sm text-neutral-100 font-medium">
            <span className="relative flex h-2 w-2 shrink-0 sm:hidden">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F59E0B] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F59E0B]" />
            </span>
            <MapPin className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
            <span className="line-clamp-1">{trailerStatus.locationName}</span>
          </div>

          <div className="flex items-center gap-1 text-xs text-neutral-400">
            <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <span className="tabular-nums">{trailerStatus.operatingHours}</span>
          </div>
        </div>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#111111] text-xs font-bold transition-colors shrink-0 self-start sm:self-auto"
        >
          <Navigation className="w-3.5 h-3.5" />
          Get Directions
        </a>
      </div>
    </div>
  );
}
