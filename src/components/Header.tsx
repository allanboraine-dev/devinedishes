"use client";

import React from "react";
import {
  ChefHat,
  Flame,
  PartyPopper,
  Receipt,
  ShoppingBag,
  Store,
} from "lucide-react";
import { BUSINESS_INFO } from "@/data/menu";
import { useStore } from "@/context/StoreContext";
import { formatZAR } from "@/utils/format";

export function Header() {
  const {
    activeMode,
    setActiveMode,
    cartCount,
    cartSubtotal,
    setIsCartOpen,
    setIsCateringOpen,
    activeOrderReceipt,
    setActiveOrderReceipt,
    orders,
  } = useStore();

  const activeKitchenCount = orders.filter(
    (o) => o.status === "received" || o.status === "preparing"
  ).length;

  return (
    <header className="bg-[#1A1A1A] text-white border-b border-white/10">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#D32F2F] to-[#B71C1C] flex items-center justify-center shadow-lg border border-[#F59E0B]/40 shrink-0">
            <Flame className="w-6 h-6 text-[#F59E0B]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black tracking-tight uppercase leading-none">
                {BUSINESS_INFO.name}
              </h1>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30">
                Kimberley
              </span>
            </div>
            <p className="text-xs text-[#F59E0B] font-medium italic mt-0.5">
              &ldquo;{BUSINESS_INFO.tagline}&rdquo;
            </p>
          </div>
        </div>

        {/* Actions & Mode Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 ml-auto">
          {activeOrderReceipt && activeMode === "customer" && (
            <button
              type="button"
              onClick={() => setActiveOrderReceipt(activeOrderReceipt)}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition-colors"
              title="View Active Order Ticket"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span className="hidden md:inline">
                #{activeOrderReceipt.ticketNumber}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsCateringOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-colors border border-white/10"
          >
            <PartyPopper className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span className="hidden sm:inline">Events &amp; Catering</span>
            <span className="sm:hidden">Catering</span>
          </button>

          {/* Owner / Kitchen Demo Toggle Pill */}
          <div
            className="inline-flex items-center p-0.5 rounded-full bg-[#111111] border border-white/15"
            role="group"
            aria-label="View Mode Switcher"
          >
            <button
              type="button"
              onClick={() => setActiveMode("customer")}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                activeMode === "customer"
                  ? "bg-[#D32F2F] text-white shadow"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Order</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMode("staff")}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                activeMode === "staff"
                  ? "bg-[#F59E0B] text-[#111111] shadow"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <ChefHat className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Owner / Kitchen</span>
              <span className="sm:hidden">Kitchen</span>
              {activeKitchenCount > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-black tabular-nums ${
                    activeMode === "staff"
                      ? "bg-[#111111] text-[#F59E0B]"
                      : "bg-[#D32F2F] text-white"
                  }`}
                >
                  {activeKitchenCount}
                </span>
              )}
            </button>
          </div>

          {/* Cart Button (visible in customer mode) */}
          {activeMode === "customer" && (
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#D32F2F] hover:bg-[#B71C1C] text-white text-xs sm:text-sm font-bold shadow-lg transition-colors"
              aria-label="Open order cart"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">
                {cartCount > 0 ? `${cartCount} • ${formatZAR(cartSubtotal)}` : "Cart"}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
