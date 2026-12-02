"use client";

import React from "react";
import { Flame, Plus, SlidersHorizontal } from "lucide-react";
import { MenuItem } from "@/types";
import { FoodImage } from "@/components/FoodImage";
import { formatZAR } from "@/utils/format";

interface MenuCardProps {
  item: MenuItem;
  onQuickAdd: (item: MenuItem) => void;
  onCustomize: (item: MenuItem) => void;
}

export function MenuCard({ item, onQuickAdd, onCustomize }: MenuCardProps) {
  const hasModifiers =
    (item.addons && item.addons.length > 0) ||
    (item.choiceGroups && item.choiceGroups.length > 0);

  return (
    <article
      className={`group bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col ${
        item.soldOut ? "opacity-80" : ""
      }`}
    >
      <div className="relative">
        <FoodImage src={item.imageUrl} alt={item.name} aspect="video" />

        {/* Category / Popular badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-[#111111]/85 backdrop-blur-xs text-white text-[11px] font-bold">
            {item.category}
          </span>
          {item.popular && !item.soldOut && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#F59E0B] text-[#111111] text-[11px] font-black uppercase tracking-wide shadow">
              <Flame className="w-3 h-3" />
              Popular
            </span>
          )}
        </div>

        {/* Bold diagonal SOLD OUT badge */}
        {item.soldOut && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-none">
            <div className="-rotate-12 bg-[#D32F2F] text-white font-black text-sm sm:text-base tracking-widest uppercase px-6 py-1.5 border-2 border-white shadow-xl">
              SOLD OUT
            </div>
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-extrabold text-[#111111] leading-snug">
              {item.name}
            </h3>
            <span className="text-base font-black text-[#D32F2F] tabular-nums shrink-0">
              {formatZAR(item.price)}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1.5 leading-relaxed line-clamp-2">
            {item.description}
          </p>
        </div>

        <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-2">
          {hasModifiers ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-500">
              <SlidersHorizontal className="w-3 h-3 text-[#F59E0B]" />
              Customizable
            </span>
          ) : (
            <span className="text-[11px] font-semibold text-neutral-500">
              Fresh to order
            </span>
          )}

          <button
            type="button"
            disabled={item.soldOut}
            onClick={() =>
              hasModifiers ? onCustomize(item) : onQuickAdd(item)
            }
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition-colors ${
              item.soldOut
                ? "bg-neutral-200 text-neutral-500 cursor-not-allowed"
                : "bg-[#D32F2F] hover:bg-[#B71C1C] text-white shadow-xs"
            }`}
          >
            <Plus className="w-4 h-4" />
            {item.soldOut ? "Sold Out" : hasModifiers ? "Select & Add" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
