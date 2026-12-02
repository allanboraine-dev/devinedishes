"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  MapPin,
  MessageCircle,
  PartyPopper,
  Users,
  X,
} from "lucide-react";
import { CATERING_PACKAGES } from "@/data/menu";
import { useStore } from "@/context/StoreContext";
import { formatZAR } from "@/utils/format";
import { buildCateringWhatsAppUrl } from "@/utils/whatsapp";
import { isSupabaseConfigured } from "@/lib/supabase";
import { supabaseService } from "@/services/supabaseService";

export function CateringModal() {
  const { isCateringOpen, setIsCateringOpen, showToast } = useStore();

  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("Kimberley");
  const [guestCount, setGuestCount] = useState(60);
  const [packageId, setPackageId] = useState(CATERING_PACKAGES[0].id);
  const [notes, setNotes] = useState("");

  const selectedPkg = useMemo(
    () =>
      CATERING_PACKAGES.find((p) => p.id === packageId) ?? CATERING_PACKAGES[0],
    [packageId]
  );

  const minTotal = guestCount * selectedPkg.pricePerGuestMin;
  const maxTotal = guestCount * selectedPkg.pricePerGuestMax;

  if (!isCateringOpen) return null;

  const whatsappUrl = buildCateringWhatsAppUrl(
    { eventDate, eventLocation, guestCount, packageId, notes },
    selectedPkg.name,
    minTotal,
    maxTotal
  );

  const handleRequestQuote = () => {
    if (isSupabaseConfigured) {
      void supabaseService
        .insertCateringLead({
          eventDate,
          eventLocation,
          guestCount,
          packageType: selectedPkg.name,
          estimatedTotalZar: Math.round((minTotal + maxTotal) / 2),
          notes,
        })
        .then(() => {
          showToast({
            title: "Catering enquiry saved!",
            description: "Opening WhatsApp to send your quote to Fazil.",
            variant: "success",
          });
        });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="catering-modal-title"
    >
      <div className="bg-white w-full sm:max-w-xl rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#111111] text-white px-5 py-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F59E0B]/20 border border-[#F59E0B]/40 flex items-center justify-center">
              <PartyPopper className="w-5 h-5 text-[#F59E0B]" />
            </div>
            <div>
              <h2
                id="catering-modal-title"
                className="text-lg font-black tracking-tight"
              >
                Private Event &amp; Catering Quote
              </h2>
              <p className="text-xs text-neutral-400">
                Corporate lunches, weddings &amp; sports tournaments in Kimberley
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCateringOpen(false)}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            aria-label="Close catering calculator"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="event-date"
                className="flex items-center gap-1.5 text-xs font-bold text-[#111111] mb-1"
              >
                <Calendar className="w-3.5 h-3.5 text-[#F59E0B]" />
                Event Date
              </label>
              <input
                id="event-date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
              />
            </div>

            <div>
              <label
                htmlFor="event-location"
                className="flex items-center gap-1.5 text-xs font-bold text-[#111111] mb-1"
              >
                <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
                Event Location / Venue
              </label>
              <input
                id="event-location"
                type="text"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                placeholder="e.g. Diamond Oval, Kimberley"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
              />
            </div>
          </div>

          {/* Guest Count Slider + Input */}
          <div className="bg-[#F9FAFB] border border-neutral-200 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="guest-count"
                className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#111111]"
              >
                <Users className="w-4 h-4 text-[#D32F2F]" />
                Estimated Guests
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="guest-count"
                  type="number"
                  min={20}
                  max={300}
                  value={guestCount}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) {
                      setGuestCount(Math.min(300, Math.max(20, val)));
                    }
                  }}
                  className="w-20 px-2.5 py-1 rounded-lg border border-neutral-300 text-sm font-black text-center tabular-nums text-[#111111] bg-white"
                />
                <span className="text-xs font-bold text-neutral-500">
                  guests
                </span>
              </div>
            </div>
            <input
              type="range"
              min={20}
              max={300}
              step={5}
              value={guestCount}
              onChange={(e) => setGuestCount(Number(e.target.value))}
              className="w-full accent-[#D32F2F] cursor-pointer"
              aria-label="Estimated Guest Count Slider"
            />
            <div className="flex justify-between text-[11px] font-semibold text-neutral-400 tabular-nums">
              <span>20</span>
              <span>100</span>
              <span>200</span>
              <span>300</span>
            </div>
          </div>

          {/* Platter / Combo Selector */}
          <div className="space-y-2.5">
            <span className="block text-xs font-extrabold uppercase tracking-wider text-[#111111]">
              Select Platter / Combo Package
            </span>
            <div className="space-y-2.5">
              {CATERING_PACKAGES.map((pkg) => {
                const active = pkg.id === selectedPkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setPackageId(pkg.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      active
                        ? "bg-[#111111] text-white border-[#111111] shadow-md"
                        : "bg-white text-[#111111] border-neutral-200 hover:border-neutral-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-extrabold text-sm flex items-center gap-1.5">
                          {active && (
                            <Check className="w-4 h-4 text-[#F59E0B] shrink-0" />
                          )}
                          {pkg.name}
                        </p>
                        <p
                          className={`text-xs mt-1 leading-relaxed ${
                            active ? "text-neutral-300" : "text-neutral-600"
                          }`}
                        >
                          {pkg.description}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-black tabular-nums shrink-0 px-2.5 py-1 rounded-full ${
                          active
                            ? "bg-[#F59E0B] text-[#111111]"
                            : "bg-neutral-100 text-[#111111]"
                        }`}
                      >
                        {formatZAR(pkg.pricePerGuestMin)}–
                        {formatZAR(pkg.pricePerGuestMax)}/pp
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="catering-notes"
              className="block text-xs font-bold text-[#111111] mb-1"
            >
              Event Notes / Dietary Requests (Optional)
            </label>
            <input
              id="catering-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Halal setup, serving time 12:30, vegetarian option"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
            />
          </div>
        </div>

        {/* Estimate & WhatsApp Footer */}
        <div className="p-4 border-t border-neutral-200 bg-[#F9FAFB] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                Estimated Ballpark Quote
              </p>
              <p className="text-xs text-neutral-500">
                For {guestCount} guests • {selectedPkg.name}
              </p>
            </div>
            <span className="text-xl font-black text-[#D32F2F] tabular-nums">
              {formatZAR(minTotal)} – {formatZAR(maxTotal)}
            </span>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleRequestQuote}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            Request Catering Quote via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
