"use client";

import React, { useState } from "react";
import {
  Clock,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { CollectionPreference, PaymentPreference } from "@/types";
import { useStore } from "@/context/StoreContext";
import { FoodImage } from "@/components/FoodImage";
import { formatZAR } from "@/utils/format";

export function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    submitOrder,
  } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [collectionPreference, setCollectionPreference] =
    useState<CollectionPreference>("ASAP (15–20 mins)");
  const [scheduledTime, setScheduledTime] = useState("13:00");
  const [paymentPreference, setPaymentPreference] =
    useState<PaymentPreference>("Pay on Collection (Card/Yoco)");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  if (!isCartOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!customerName.trim()) {
      setFormError("Please enter your name for the order ticket.");
      return;
    }
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, "").length < 9) {
      setFormError("Please enter a valid phone / WhatsApp number.");
      return;
    }
    if (collectionPreference === "Scheduled Time" && !scheduledTime) {
      setFormError("Please pick a scheduled collection time.");
      return;
    }

    setFormError(null);
    submitOrder({
      customerName,
      customerPhone,
      collectionPreference,
      scheduledTime:
        collectionPreference === "Scheduled Time" ? scheduledTime : undefined,
      paymentPreference,
      notes,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Order Cart Drawer"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-[#111111] text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F59E0B]" />
            <h2 className="text-lg font-black tracking-tight">Your Order</h2>
          </div>
          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-semibold text-neutral-400 hover:text-white px-2 py-1"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              aria-label="Close cart"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#F9FAFB] border border-neutral-200 flex items-center justify-center mb-4">
              <ShoppingBag className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-extrabold text-[#111111]">
              Your tray is empty
            </h3>
            <p className="text-sm text-neutral-500 mt-1 max-w-xs">
              Add a Masala Steak Gatsby, Bunny Chow, or Falooda to skip the
              queue!
            </p>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="mt-5 px-5 py-2.5 rounded-xl bg-[#D32F2F] hover:bg-[#B71C1C] text-white text-sm font-extrabold transition-colors"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Cart Items */}
              <div className="space-y-3">
                {cart.map((item) => {
                  const choiceList = Object.entries(item.selectedChoices);
                  return (
                    <div
                      key={item.cartItemId}
                      className="flex gap-3 p-3 rounded-xl bg-[#F9FAFB] border border-neutral-200"
                    >
                      <div className="w-16 shrink-0 rounded-lg overflow-hidden">
                        <FoodImage
                          src={item.imageUrl}
                          alt={item.name}
                          aspect="square"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-extrabold text-[#111111] leading-snug">
                            {item.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.cartItemId)}
                            className="text-neutral-400 hover:text-[#D32F2F] transition-colors"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {(choiceList.length > 0 ||
                          item.selectedAddons.length > 0) && (
                          <div className="mt-1 space-y-0.5 text-[11px] text-neutral-600">
                            {choiceList.map(([key, val]) => (
                              <p key={key}>
                                <span className="font-semibold">{key}:</span>{" "}
                                {val}
                              </p>
                            ))}
                            {item.selectedAddons.length > 0 && (
                              <p>
                                <span className="font-semibold">Extras:</span>{" "}
                                {item.selectedAddons
                                  .map((a) => `${a.label} (+${formatZAR(a.price)})`)
                                  .join(", ")}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center bg-white border border-neutral-200 rounded-lg">
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(item.cartItemId, -1)
                              }
                              className="w-7 h-7 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 rounded-l-lg"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-black tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(item.cartItemId, 1)
                              }
                              className="w-7 h-7 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 rounded-r-lg"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-black text-[#111111] tabular-nums">
                            {formatZAR(item.unitTotal * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Customer Details Form */}
              <div className="space-y-3.5 pt-3 border-t border-neutral-200">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                  Collection Details
                </h3>

                {formError && (
                  <div className="p-3 rounded-xl bg-[#D32F2F]/10 border border-[#D32F2F]/30 text-xs font-bold text-[#D32F2F]">
                    {formError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="customer-name"
                    className="block text-xs font-bold text-[#111111] mb-1"
                  >
                    Your Name <span className="text-[#D32F2F]">*</span>
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Thabo Mokoena"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="customer-phone"
                    className="block text-xs font-bold text-[#111111] mb-1"
                  >
                    Phone / WhatsApp Number{" "}
                    <span className="text-[#D32F2F]">*</span>
                  </label>
                  <input
                    id="customer-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. 082 123 4567"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  />
                </div>

                {/* Collection Preference */}
                <div>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-[#111111] mb-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
                    Collection Time
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        "ASAP (15–20 mins)",
                        "Scheduled Time",
                      ] as CollectionPreference[]
                    ).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setCollectionPreference(opt)}
                        className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                          collectionPreference === opt
                            ? "bg-[#111111] text-[#F59E0B] border-[#111111]"
                            : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-300"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {collectionPreference === "Scheduled Time" && (
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="mt-2 w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm font-semibold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                    />
                  )}
                </div>

                {/* Payment Preference */}
                <div>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-[#111111] mb-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#F59E0B]" />
                    Payment Preference
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        "Pay on Collection (Card/Yoco)",
                        "Cash at Trailer",
                      ] as PaymentPreference[]
                    ).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setPaymentPreference(opt)}
                        className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all text-left sm:text-center ${
                          paymentPreference === opt
                            ? "bg-[#111111] text-[#F59E0B] border-[#111111]"
                            : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-300"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-notes"
                    className="block text-xs font-bold text-[#111111] mb-1"
                  >
                    Kitchen Notes (Optional)
                  </label>
                  <input
                    id="order-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. No onions, extra serviettes"
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  />
                </div>
              </div>
            </div>

            {/* Checkout Footer */}
            <div className="p-4 border-t border-neutral-200 bg-[#F9FAFB] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-neutral-600">
                  Order Total
                </span>
                <span className="text-xl font-black text-[#111111] tabular-nums">
                  {formatZAR(cartSubtotal)}
                </span>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-xl bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-black text-sm shadow-lg transition-colors"
              >
                Place Order &amp; Generate Ticket
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
