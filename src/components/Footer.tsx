"use client";

import React from "react";
import { ChefHat, Flame, MessageCircle } from "lucide-react";
import { BUSINESS_INFO } from "@/data/menu";
import { useStore } from "@/context/StoreContext";

export function Footer() {
  const { activeMode, setActiveMode } = useStore();

  return (
    <footer className="bg-[#111111] text-neutral-400 border-t border-white/10 mt-auto">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2 text-white font-bold">
          <Flame className="w-4 h-4 text-[#F59E0B]" />
          <span>{BUSINESS_INFO.name}</span>
          <span className="text-neutral-500">•</span>
          <a
            href={`https://wa.me/${BUSINESS_INFO.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            {BUSINESS_INFO.phoneDisplay}
          </a>
        </div>

        <p className="text-center text-neutral-400 font-medium">
          {BUSINESS_INFO.poweredBy}
        </p>

        <button
          type="button"
          onClick={() =>
            setActiveMode(activeMode === "customer" ? "staff" : "customer")
          }
          className="inline-flex items-center gap-1.5 text-neutral-300 hover:text-[#F59E0B] font-bold transition-colors"
        >
          <ChefHat className="w-3.5 h-3.5" />
          {activeMode === "customer"
            ? "Switch to Owner / Kitchen Demo"
            : "Back to Customer Storefront"}
        </button>
      </div>
    </footer>
  );
}
