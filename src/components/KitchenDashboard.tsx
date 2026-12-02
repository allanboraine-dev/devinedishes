"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  MapPin,
  MessageCircle,
  PackageCheck,
  Plus,
  QrCode,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { KIMBERLEY_LOCATION_PRESETS, MENU_CATEGORIES } from "@/data/menu";
import { Order, OrderStatus } from "@/types";
import { useStore } from "@/context/StoreContext";
import { formatTimeAgo, formatZAR } from "@/utils/format";
import { buildCustomerReadyWhatsAppUrl } from "@/utils/whatsapp";

export function KitchenDashboard() {
  const {
    orders,
    updateOrderStatus,
    menuItems,
    toggleMenuItemStock,
    addMenuItem,
    removeMenuItem,
    trailerStatus,
    updateTrailerStatus,
    setIsQrModalOpen,
  } = useStore();

  const [selectedPresetId, setSelectedPresetId] = useState<string>(() => {
    const match = KIMBERLEY_LOCATION_PRESETS.find(
      (p) => p.name === trailerStatus.locationName
    );
    return match ? match.id : "custom";
  });
  const [customLocation, setCustomLocation] = useState(
    trailerStatus.locationName
  );
  const [hoursInput, setHoursInput] = useState(trailerStatus.operatingHours);
  const [readyNotifyOrder, setReadyNotifyOrder] = useState<Order | null>(null);

  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [newDishName, setNewDishName] = useState("");
  const [newDishCategory, setNewDishCategory] = useState<string>("Gatsbys");
  const [customCategoryName, setCustomCategoryName] = useState("");
  const [newDishPrice, setNewDishPrice] = useState("");
  const [newDishDescription, setNewDishDescription] = useState("");
  const [newDishImageUrl, setNewDishImageUrl] = useState("");
  const [newDishPopular, setNewDishPopular] = useState(false);

  const availableCategories = useMemo(() => {
    const base = MENU_CATEGORIES.filter((c) => c !== "All");
    const extra = Array.from(
      new Set(menuItems.map((item) => item.category))
    ).filter((cat) => !base.includes(cat));
    return [...base, ...extra];
  }, [menuItems]);

  const handleAddDishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(newDishPrice);
    const resolvedCategory =
      newDishCategory === "__new__"
        ? customCategoryName.trim()
        : newDishCategory;

    if (
      !newDishName.trim() ||
      !resolvedCategory ||
      Number.isNaN(parsedPrice) ||
      parsedPrice <= 0
    ) {
      return;
    }

    addMenuItem({
      name: newDishName.trim(),
      category: resolvedCategory,
      price: parsedPrice,
      description:
        newDishDescription.trim() ||
        "Freshly prepared to order at the Devine Dishes trailer.",
      imageUrl: newDishImageUrl.trim(),
      popular: newDishPopular,
    });

    setNewDishName("");
    setNewDishCategory(resolvedCategory);
    setCustomCategoryName("");
    setNewDishPrice("");
    setNewDishDescription("");
    setNewDishImageUrl("");
    setNewDishPopular(false);
    setIsAddFormOpen(false);
  };

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== "completed"),
    [orders]
  );
  const completedOrders = useMemo(
    () => orders.filter((o) => o.status === "completed"),
    [orders]
  );

  const handlePresetChange = (presetId: string) => {
    setSelectedPresetId(presetId);
    if (presetId === "custom") return;
    const preset = KIMBERLEY_LOCATION_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setCustomLocation(preset.name);
      updateTrailerStatus({
        locationName: preset.name,
        mapsQuery: `${preset.lat},${preset.lng}`,
      });
    }
  };

  const handleSaveCustomLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customLocation.trim()) return;
    updateTrailerStatus({
      locationName: customLocation.trim(),
      mapsQuery: `${customLocation.trim()}, Kimberley`,
      operatingHours: hoursInput.trim() || "10:00 – 20:00",
    });
  };

  const handleAdvanceStatus = (order: Order, nextStatus: OrderStatus) => {
    updateOrderStatus(order.id, nextStatus);
    if (nextStatus === "ready") {
      setReadyNotifyOrder({ ...order, status: "ready" });
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-6 py-6 space-y-6 pb-16">
      {/* Staff Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-[#111111] text-white p-5 rounded-2xl border border-white/10 shadow-lg">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#F59E0B]">
            <ChefHat className="w-4 h-4" />
            Owner &amp; Kitchen Display System
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-0.5">
            Fazil&apos;s Trailer Command Center
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setIsQrModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#111111] font-extrabold text-xs sm:text-sm transition-colors shadow"
        >
          <QrCode className="w-4 h-4" />
          QR Code Poster Preview
        </button>
      </div>

      {/* One-tap WhatsApp Notify Banner when an order is marked Ready */}
      {readyNotifyOrder && (
        <div className="bg-emerald-950 text-white border border-emerald-500/50 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-lg">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-sm">
                Order #{readyNotifyOrder.ticketNumber} is READY for{" "}
                {readyNotifyOrder.customerName}!
              </p>
              <p className="text-xs text-emerald-200 mt-0.5">
                Tap below to send a one-tap WhatsApp pickup alert to{" "}
                {readyNotifyOrder.customerPhone}.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={buildCustomerReadyWhatsAppUrl(readyNotifyOrder)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-[#111111] font-black text-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Notify Customer on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setReadyNotifyOrder(null)}
              className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Top Grid: 5-Second Location & Status Controller + Live Menu Stock Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 5-Second Location & Status Controller */}
        <section className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-neutral-100">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#D32F2F]" />
              <h3 className="text-base font-black text-[#111111]">
                5-Second Location &amp; Status
              </h3>
            </div>

            <button
              type="button"
              onClick={() =>
                updateTrailerStatus({ isOpen: !trailerStatus.isOpen })
              }
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black transition-colors ${
                trailerStatus.isOpen
                  ? "bg-emerald-500/15 text-emerald-700 border border-emerald-500/40"
                  : "bg-[#F59E0B]/15 text-amber-800 border border-[#F59E0B]/50"
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  trailerStatus.isOpen ? "bg-emerald-500" : "bg-[#F59E0B]"
                }`}
              />
              {trailerStatus.isOpen ? "OPEN NOW" : "CLOSED"}
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="location-preset"
                className="block text-xs font-bold text-neutral-700 mb-1"
              >
                Quick Kimberley Spot
              </label>
              <select
                id="location-preset"
                value={selectedPresetId}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-semibold text-[#111111] bg-white focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
              >
                {KIMBERLEY_LOCATION_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
                ))}
                <option value="custom">Custom Location...</option>
              </select>
            </div>

            <form onSubmit={handleSaveCustomLocation} className="space-y-3">
              <div>
                <label
                  htmlFor="custom-location-input"
                  className="block text-xs font-bold text-neutral-700 mb-1"
                >
                  Displayed Location Text
                </label>
                <input
                  id="custom-location-input"
                  type="text"
                  value={customLocation}
                  onChange={(e) => {
                    setSelectedPresetId("custom");
                    setCustomLocation(e.target.value);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                />
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label
                    htmlFor="operating-hours"
                    className="block text-xs font-bold text-neutral-700 mb-1"
                  >
                    Operating Hours
                  </label>
                  <input
                    id="operating-hours"
                    type="text"
                    value={hoursInput}
                    onChange={(e) => setHoursInput(e.target.value)}
                    placeholder="10:00 – 20:00"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#111111] hover:bg-[#1A1A1A] text-[#F59E0B] text-xs font-extrabold transition-colors shrink-0"
                >
                  Update Banner
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Live Menu Stock Manager */}
        <section className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-100">
            <div className="flex items-center gap-2">
              <Store className="w-5 h-5 text-[#F59E0B]" />
              <h3 className="text-base font-black text-[#111111]">
                Live Menu Manager
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setIsAddFormOpen((open) => !open)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D32F2F] hover:bg-[#B71C1C] text-white text-xs font-extrabold transition-colors"
            >
              {isAddFormOpen ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  Add Dish
                </>
              )}
            </button>
          </div>

          {isAddFormOpen && (
            <form
              onSubmit={handleAddDishSubmit}
              className="p-3.5 rounded-xl bg-[#F9FAFB] border border-neutral-200 space-y-2.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={newDishName}
                  onChange={(e) => setNewDishName(e.target.value)}
                  placeholder="Dish name (e.g. Chicken Tikka Gatsby)"
                  className="px-3 py-2 rounded-lg border border-neutral-300 text-xs font-semibold text-[#111111] bg-white focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newDishCategory}
                    onChange={(e) => setNewDishCategory(e.target.value)}
                    className="px-2.5 py-2 rounded-lg border border-neutral-300 text-xs font-semibold text-[#111111] bg-white focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                    aria-label="New dish category"
                  >
                    {availableCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="__new__">+ New Category...</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newDishPrice}
                    onChange={(e) => setNewDishPrice(e.target.value)}
                    placeholder="Price (R)"
                    className="px-3 py-2 rounded-lg border border-neutral-300 text-xs font-bold tabular-nums text-[#111111] bg-white focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  />
                </div>
              </div>

              {newDishCategory === "__new__" && (
                <input
                  type="text"
                  required
                  value={customCategoryName}
                  onChange={(e) => setCustomCategoryName(e.target.value)}
                  placeholder="Enter new category name (e.g. Dagwoods, Samoosas)"
                  className="w-full px-3 py-2 rounded-lg border border-[#F59E0B] text-xs font-semibold text-[#111111] bg-white focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                />
              )}

              <input
                type="text"
                value={newDishDescription}
                onChange={(e) => setNewDishDescription(e.target.value)}
                placeholder="Short description (optional)"
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-xs text-[#111111] bg-white focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
              />

              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <input
                  type="url"
                  value={newDishImageUrl}
                  onChange={(e) => setNewDishImageUrl(e.target.value)}
                  placeholder="Image URL (optional — branded fallback used if blank)"
                  className="flex-1 px-3 py-2 rounded-lg border border-neutral-300 text-xs text-[#111111] bg-white focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                />
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-700 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={newDishPopular}
                    onChange={(e) => setNewDishPopular(e.target.checked)}
                    className="accent-[#D32F2F]"
                  />
                  Popular
                </label>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#111111] hover:bg-neutral-800 text-[#F59E0B] text-xs font-extrabold transition-colors shrink-0"
                >
                  Save Item
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-neutral-100 max-h-64 overflow-y-auto pr-1">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#111111] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-neutral-500 tabular-nums">
                    {item.category} • {formatZAR(item.price)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleMenuItemStock(item.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
                      item.soldOut
                        ? "bg-[#D32F2F]/15 text-[#D32F2F] border border-[#D32F2F]/40"
                        : "bg-emerald-500/15 text-emerald-700 border border-emerald-500/40"
                    }`}
                  >
                    {item.soldOut ? "SOLD OUT" : "IN STOCK"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMenuItem(item.id)}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-[#D32F2F] hover:bg-[#D32F2F]/10 transition-colors"
                    aria-label={`Remove ${item.name} from menu`}
                    title={`Remove ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Live Kitchen Queue Board */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-[#111111] flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#D32F2F]" />
            Live Kitchen Queue ({activeOrders.length} active)
          </h3>
          {completedOrders.length > 0 && (
            <span className="text-xs font-bold text-neutral-500 tabular-nums">
              {completedOrders.length} completed today
            </span>
          )}
        </div>

        {activeOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-200 p-8 text-center">
            <PackageCheck className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <p className="font-extrabold text-[#111111]">
              All orders cleared!
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              New orders placed in the Customer View will appear here
              immediately.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeOrders.map((order) => {
              const badgeStyle =
                order.status === "received"
                  ? "bg-sky-500/15 text-sky-700 border-sky-500/40"
                  : order.status === "preparing"
                  ? "bg-[#F59E0B]/20 text-amber-900 border-[#F59E0B]/50"
                  : "bg-emerald-500/15 text-emerald-700 border-emerald-500/40";

              const statusLabel =
                order.status === "received"
                  ? "New Ticket"
                  : order.status === "preparing"
                  ? "On the Grill"
                  : "Ready for Pickup";

              return (
                <article
                  key={order.id}
                  className="bg-white rounded-2xl border border-neutral-200 shadow-xs flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-lg font-black text-[#111111] tabular-nums">
                          #{order.ticketNumber}
                        </span>
                        <p className="text-xs font-bold text-neutral-700">
                          {order.customerName} • {order.customerPhone}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${badgeStyle}`}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-neutral-500 bg-[#F9FAFB] px-3 py-1.5 rounded-lg">
                      <span className="flex items-center gap-1 font-semibold">
                        <Clock className="w-3 h-3" />
                        {order.collectionPreference === "Scheduled Time" &&
                        order.scheduledTime
                          ? `At ${order.scheduledTime}`
                          : order.collectionPreference}
                      </span>
                      <span className="tabular-nums">
                        {formatTimeAgo(order.createdAt)}
                      </span>
                    </div>

                    <ul className="space-y-2 text-xs">
                      {order.items.map((item) => (
                        <li
                          key={item.cartItemId}
                          className="pb-2 border-b border-neutral-100 last:border-b-0 last:pb-0"
                        >
                          <div className="flex justify-between font-bold text-[#111111]">
                            <span>
                              {item.quantity}x {item.name}
                            </span>
                            <span className="tabular-nums">
                              {formatZAR(item.unitTotal * item.quantity)}
                            </span>
                          </div>
                          {(Object.keys(item.selectedChoices).length > 0 ||
                            item.selectedAddons.length > 0) && (
                            <p className="text-[11px] text-neutral-600 mt-0.5">
                              {[
                                ...Object.entries(item.selectedChoices).map(
                                  ([k, v]) => `${k}: ${v}`
                                ),
                                ...item.selectedAddons.map(
                                  (a) => `+ ${a.label}`
                                ),
                              ].join(" • ")}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>

                    {order.notes && (
                      <p className="text-xs bg-amber-50 border border-amber-200 text-amber-900 px-2.5 py-1.5 rounded-lg">
                        <strong>Note:</strong> {order.notes}
                      </p>
                    )}
                  </div>

                  <div className="p-3 bg-[#F9FAFB] border-t border-neutral-200 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-500 font-semibold">
                        {order.paymentPreference}
                      </span>
                      <span className="text-sm font-black text-[#D32F2F] tabular-nums">
                        {formatZAR(order.subtotal)}
                      </span>
                    </div>

                    {order.status === "received" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleAdvanceStatus(order, "preparing")
                        }
                        className="w-full py-2.5 px-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#111111] font-black text-xs transition-colors"
                      >
                        Start Preparing
                      </button>
                    )}

                    {order.status === "preparing" && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(order, "ready")}
                        className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs transition-colors"
                      >
                        Mark Ready
                      </button>
                    )}

                    {order.status === "ready" && (
                      <div className="grid grid-cols-2 gap-2">
                        <a
                          href={buildCustomerReadyWhatsAppUrl(order)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            handleAdvanceStatus(order, "completed")
                          }
                          className="py-2.5 px-2 rounded-xl bg-[#111111] hover:bg-neutral-800 text-white font-bold text-[11px] transition-colors"
                        >
                          Completed
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
