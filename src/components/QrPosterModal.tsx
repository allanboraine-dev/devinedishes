"use client";

import React from "react";
import { Flame, MapPin, Printer, QrCode, X } from "lucide-react";
import { BUSINESS_INFO } from "@/data/menu";
import { useStore } from "@/context/StoreContext";

export function QrPosterModal() {
  const { isQrModalOpen, setIsQrModalOpen, trailerStatus } = useStore();

  if (!isQrModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-poster-title"
    >
      <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-5 py-3.5 bg-[#111111] text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[#F59E0B]" />
            <span className="text-sm font-extrabold">
              Trailer Window QR Poster
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsQrModalOpen(false)}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
            aria-label="Close QR poster preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Poster Card */}
        <div className="p-6 bg-[#111111] text-white text-center space-y-5 border-y-4 border-[#F59E0B]">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-[#D32F2F] flex items-center justify-center border-2 border-[#F59E0B] mb-2">
              <Flame className="w-7 h-7 text-[#F59E0B]" />
            </div>
            <h2
              id="qr-poster-title"
              className="text-2xl font-black uppercase tracking-tight"
            >
              {BUSINESS_INFO.name}
            </h2>
            <p className="text-xs text-[#F59E0B] italic font-semibold">
              &ldquo;{BUSINESS_INFO.tagline}&rdquo;
            </p>
          </div>

          <div className="bg-white text-[#111111] rounded-2xl p-5 mx-auto max-w-[240px] shadow-xl">
            {/* Crisp SVG QR Code Emblem */}
            <svg
              viewBox="0 0 120 120"
              className="w-44 h-44 mx-auto"
              aria-label="Devine Dishes Order Ahead QR Code"
            >
              <rect width="120" height="120" fill="#FFFFFF" />
              {/* Top-left finder */}
              <rect x="8" y="8" width="32" height="32" fill="#111111" rx="3" />
              <rect x="13" y="13" width="22" height="22" fill="#FFFFFF" rx="2" />
              <rect x="18" y="18" width="12" height="12" fill="#D32F2F" rx="1" />
              {/* Top-right finder */}
              <rect x="80" y="8" width="32" height="32" fill="#111111" rx="3" />
              <rect x="85" y="13" width="22" height="22" fill="#FFFFFF" rx="2" />
              <rect x="90" y="18" width="12" height="12" fill="#D32F2F" rx="1" />
              {/* Bottom-left finder */}
              <rect x="8" y="80" width="32" height="32" fill="#111111" rx="3" />
              <rect x="13" y="85" width="22" height="22" fill="#FFFFFF" rx="2" />
              <rect x="18" y="90" width="12" height="12" fill="#D32F2F" rx="1" />
              {/* Data modules */}
              <rect x="48" y="10" width="8" height="8" fill="#111111" />
              <rect x="62" y="10" width="10" height="8" fill="#111111" />
              <rect x="48" y="24" width="14" height="8" fill="#111111" />
              <rect x="68" y="24" width="6" height="14" fill="#111111" />
              <rect x="10" y="48" width="12" height="8" fill="#111111" />
              <rect x="28" y="48" width="8" height="14" fill="#111111" />
              <rect x="44" y="44" width="32" height="32" fill="#F59E0B" rx="6" />
              <text
                x="60"
                y="64"
                textAnchor="middle"
                fontSize="12"
                fontWeight="900"
                fill="#111111"
              >
                DD
              </text>
              <rect x="84" y="48" width="10" height="8" fill="#111111" />
              <rect x="100" y="48" width="12" height="14" fill="#111111" />
              <rect x="84" y="64" width="14" height="8" fill="#111111" />
              <rect x="10" y="64" width="10" height="8" fill="#111111" />
              <rect x="48" y="84" width="12" height="8" fill="#111111" />
              <rect x="68" y="84" width="10" height="12" fill="#111111" />
              <rect x="86" y="84" width="24" height="10" fill="#111111" />
              <rect x="48" y="100" width="20" height="12" fill="#111111" />
              <rect x="76" y="102" width="14" height="10" fill="#111111" />
              <rect x="96" y="100" width="16" height="12" fill="#111111" />
            </svg>
            <p className="mt-2 text-xs font-black uppercase tracking-wider text-[#D32F2F]">
              Scan to Skip the Queue &amp; Order Ahead
            </p>
          </div>

          <div className="space-y-1 text-xs text-neutral-300">
            <p className="font-bold text-white flex items-center justify-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
              {trailerStatus.locationName}
            </p>
            <p>WhatsApp Direct: {BUSINESS_INFO.phoneDisplay}</p>
          </div>
        </div>

        <div className="p-4 bg-[#F9FAFB] flex items-center justify-end gap-2 print:hidden">
          <button
            type="button"
            onClick={() => setIsQrModalOpen(false)}
            className="px-4 py-2 rounded-xl border border-neutral-300 text-xs font-bold text-neutral-700 hover:bg-neutral-100"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D32F2F] hover:bg-[#B71C1C] text-white text-xs font-extrabold shadow"
          >
            <Printer className="w-4 h-4" />
            Print Poster
          </button>
        </div>
      </div>
    </div>
  );
}
