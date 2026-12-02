"use client";

import React, { useMemo, useState } from "react";
import { PartyPopper, Sparkles, Utensils } from "lucide-react";
import { MENU_CATEGORIES } from "@/data/menu";
import { MenuCategory, MenuItem } from "@/types";
import { useStore } from "@/context/StoreContext";
import { MenuCard } from "@/components/MenuCard";
import { ModifierModal } from "@/components/ModifierModal";
import { FoodImage } from "@/components/FoodImage";
import { formatZAR } from "@/utils/format";

export function Storefront() {
  const {
    menuItems,
    addToCart,
    trailerStatus,
    cartCount,
    cartSubtotal,
    setIsCartOpen,
    setIsCateringOpen,
  } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>("All");
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);

  const categories = useMemo(() => {
    const base = MENU_CATEGORIES.filter((c) => c !== "All");
    const extra = Array.from(
      new Set(menuItems.map((item) => item.category))
    ).filter((cat) => !base.includes(cat));
    return ["All", ...base, ...extra];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "All") return menuItems;
    return menuItems.filter((item) => item.category === selectedCategory);
  }, [menuItems, selectedCategory]);

  const handleQuickAdd = (item: MenuItem) => {
    addToCart(item, [], {}, 1);
  };

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6 pb-24 sm:pb-12">
      {/* Hero Banner with Live Trailer Showcase */}
      <section className="relative overflow-hidden rounded-2xl bg-[#111111] text-white p-5 sm:p-7 border border-white/10 shadow-xl">
        <div className="absolute -left-12 -top-12 w-48 h-48 rounded-full bg-[#D32F2F]/20 blur-2xl pointer-events-none" />
        <div className="absolute right-12 -bottom-12 w-40 h-40 rounded-full bg-[#F59E0B]/15 blur-2xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/35 text-[#F59E0B] text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Skip the Lunch-Rush Queue
            </div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              Order Ahead. Collect{" "}
              <span className="text-[#F59E0B]">Piping Hot.</span>
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              Fresh Masala Steak Gatsbys, Durban-style Bunny Chows, Handmade
              Salomies, Flame-Grilled Burgers &amp; Chilled Faloodas in{" "}
              <span className="text-white font-semibold">Kimberley</span>.
            </p>
            {!trailerStatus.isOpen && (
              <p className="inline-block text-xs font-semibold text-[#F59E0B] bg-[#F59E0B]/10 border border-[#F59E0B]/30 px-3 py-1.5 rounded-lg">
                Trailer is currently closed — you can still queue a pre-order
                for our next opening window!
              </p>
            )}

            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsCateringOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#D32F2F] hover:bg-[#B71C1C] text-white text-xs sm:text-sm font-extrabold shadow-lg transition-colors"
              >
                <PartyPopper className="w-4 h-4 text-[#F59E0B]" />
                Book Private Event
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border-2 border-[#F59E0B]/40 shadow-2xl">
              <FoodImage
                src="/images/devine-dishes-trailer.jpg"
                alt="Devine Dishes Mobile Food Trailer in Kimberley"
                aspect="video"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Horizontal Scrollable Category Filter Pills */}
      <section aria-label="Menu Categories" className="-mx-3 px-3 sm:mx-0 sm:px-0">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all shrink-0 border ${
                  active
                    ? "bg-[#111111] text-[#F59E0B] border-[#111111] shadow-sm"
                    : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Menu Grid */}
      <section aria-label="Menu Items" className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-[#111111] flex items-center gap-2">
            <Utensils className="w-5 h-5 text-[#D32F2F]" />
            {selectedCategory === "All" ? "Full Street Menu" : selectedCategory}
          </h3>
          <span className="text-xs font-bold text-neutral-500 tabular-nums">
            {filteredItems.length} item{filteredItems.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredItems.map((item) => (
            <MenuCard
              key={item.id}
              item={item}
              onQuickAdd={handleQuickAdd}
              onCustomize={setCustomizingItem}
            />
          ))}
        </div>
      </section>

      {/* Mobile Sticky Bottom Cart Bar */}
      {cartCount > 0 && (
        <div className="fixed bottom-4 left-3 right-3 z-30 sm:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#D32F2F] hover:bg-[#B71C1C] text-white shadow-2xl border border-white/20"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center font-black text-xs tabular-nums">
                {cartCount}
              </span>
              <span className="font-extrabold text-sm">View Order &amp; Checkout</span>
            </div>
            <span className="font-black text-base tabular-nums">
              {formatZAR(cartSubtotal)}
            </span>
          </button>
        </div>
      )}

      {/* Modifier Modal */}
      {customizingItem && (
        <ModifierModal
          item={customizingItem}
          onClose={() => setCustomizingItem(null)}
          onConfirm={(item, addons, choices, qty) =>
            addToCart(item, addons, choices, qty)
          }
        />
      )}
    </main>
  );
}
