"use client";

import React from "react";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  MessageCircle,
  X,
} from "lucide-react";
import { Order, OrderStatus } from "@/types";
import { buildOrderWhatsAppUrl } from "@/utils/whatsapp";
import { formatZAR } from "@/utils/format";

interface OrderReceiptModalProps {
  order: Order;
  onClose: () => void;
}

const STEPS: { key: OrderStatus; label: string; icon: React.ReactNode }[] = [
  {
    key: "received",
    label: "Order Received",
    icon: <Clock className="w-4 h-4" />,
  },
  {
    key: "preparing",
    label: "Preparing on Grill",
    icon: <Flame className="w-4 h-4" />,
  },
  {
    key: "ready",
    label: "Ready for Collection",
    icon: <CheckCircle2 className="w-4 h-4" />,
  },
];

function getStepIndex(status: OrderStatus): number {
  if (status === "received") return 0;
  if (status === "preparing") return 1;
  return 2;
}

export function OrderReceiptModal({ order, onClose }: OrderReceiptModalProps) {
  const activeStep = getStepIndex(order.status);
  const whatsappUrl = buildOrderWhatsAppUrl(order);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-title"
    >
      <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        {/* Top Ticket Banner */}
        <div className="bg-[#111111] text-white p-5 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            aria-label="Close receipt"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 text-[#F59E0B] text-xs font-extrabold uppercase tracking-wider">
            <ChefHat className="w-4 h-4" />
            Digital Order Ticket
          </div>
          <div className="mt-1 flex items-baseline gap-2.5">
            <h2
              id="receipt-title"
              className="text-3xl font-black tracking-tight tabular-nums"
            >
              #{order.ticketNumber}
            </h2>
            <span className="text-xs text-neutral-300 font-semibold">
              for {order.customerName}
            </span>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Live Status Tracker */}
          <div className="bg-[#F9FAFB] border border-neutral-200 rounded-xl p-4">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-neutral-500 mb-3">
              Live Kitchen Status
            </p>
            <div className="grid grid-cols-3 gap-2">
              {STEPS.map((step, idx) => {
                const reached = idx <= activeStep;
                const isCurrent = idx === activeStep;
                return (
                  <div key={step.key} className="flex flex-col items-center text-center">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
                        reached
                          ? isCurrent
                            ? "bg-[#F59E0B] border-[#F59E0B] text-[#111111] shadow"
                            : "bg-emerald-500 border-emerald-500 text-white"
                          : "bg-white border-neutral-300 text-neutral-400"
                      }`}
                    >
                      {step.icon}
                    </div>
                    <span
                      className={`mt-1.5 text-[11px] font-bold leading-tight ${
                        reached ? "text-[#111111]" : "text-neutral-400"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Primary WhatsApp CTA */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            Send Order Ticket to WhatsApp
          </a>

          {/* Order Summary */}
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between text-xs text-neutral-600 pb-2 border-b border-neutral-200">
              <span>
                Collection:{" "}
                <strong className="text-[#111111]">
                  {order.collectionPreference === "Scheduled Time" &&
                  order.scheduledTime
                    ? `Scheduled (${order.scheduledTime})`
                    : order.collectionPreference}
                </strong>
              </span>
              <span className="font-semibold text-[#111111]">
                {order.paymentPreference}
              </span>
            </div>

            {order.items.map((item) => (
              <div
                key={item.cartItemId}
                className="flex items-start justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-[#111111]">
                    {item.quantity}x {item.name}
                  </p>
                  {(Object.keys(item.selectedChoices).length > 0 ||
                    item.selectedAddons.length > 0) && (
                    <p className="text-xs text-neutral-500">
                      {[
                        ...Object.entries(item.selectedChoices).map(
                          ([k, v]) => `${k}: ${v}`
                        ),
                        ...item.selectedAddons.map((a) => `+ ${a.label}`),
                      ].join(" • ")}
                    </p>
                  )}
                </div>
                <span className="font-bold text-[#111111] tabular-nums shrink-0">
                  {formatZAR(item.unitTotal * item.quantity)}
                </span>
              </div>
            ))}

            <div className="pt-3 border-t border-neutral-200 flex items-center justify-between">
              <span className="font-extrabold text-[#111111]">Total</span>
              <span className="text-lg font-black text-[#D32F2F] tabular-nums">
                {formatZAR(order.subtotal)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
