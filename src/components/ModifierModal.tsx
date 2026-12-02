"use client";

import React, { useMemo, useState } from "react";
import { Check, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { AddonModifier, MenuItem } from "@/types";
import { FoodImage } from "@/components/FoodImage";
import { formatZAR } from "@/utils/format";

interface ModifierModalProps {
  item: MenuItem;
  onClose: () => void;
  onConfirm: (
    item: MenuItem,
    selectedAddons: AddonModifier[],
    selectedChoices: Record<string, string>,
    quantity: number
  ) => void;
}

export function ModifierModal({
  item,
  onClose,
  onConfirm,
}: ModifierModalProps) {
  const [selectedAddons, setSelectedAddons] = useState<AddonModifier[]>([]);
  const [selectedChoices, setSelectedChoices] = useState<
    Record<string, string>
  >(() => {
    const defaults: Record<string, string> = {};
    item.choiceGroups?.forEach((group) => {
      defaults[group.label] = group.defaultOption;
    });
    return defaults;
  });
  const [quantity, setQuantity] = useState(1);

  const toggleAddon = (addon: AddonModifier) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const totalPrice = useMemo(() => {
    const addonsSum = selectedAddons.reduce((sum, a) => sum + a.price, 0);
    return (item.price + addonsSum) * quantity;
  }, [item.price, selectedAddons, quantity]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modifier-modal-title"
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        <div className="relative">
          <FoodImage src={item.imageUrl} alt={item.name} aspect="video" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#111111]/85 hover:bg-[#111111] text-white flex items-center justify-center transition-colors shadow-lg"
            aria-label="Close customization modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h3
                id="modifier-modal-title"
                className="text-xl font-black text-[#111111] leading-tight"
              >
                {item.name}
              </h3>
              <span className="text-lg font-black text-[#D32F2F] tabular-nums shrink-0">
                {formatZAR(item.price)}
              </span>
            </div>
            <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">
              {item.description}
            </p>
          </div>

          {/* Choice Groups (e.g., Chilli Level, Flavour, Topping) */}
          {item.choiceGroups?.map((group) => (
            <div key={group.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold uppercase tracking-wider text-[#111111]">
                  {group.label}
                </label>
                <span className="text-[11px] font-semibold text-[#D32F2F] bg-[#D32F2F]/10 px-2 py-0.5 rounded-full">
                  Required
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {group.options.map((option) => {
                  const active = selectedChoices[group.label] === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() =>
                        setSelectedChoices((prev) => ({
                          ...prev,
                          [group.label]: option,
                        }))
                      }
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all text-center ${
                        active
                          ? "bg-[#111111] text-[#F59E0B] border-[#111111] shadow-sm"
                          : "bg-[#F9FAFB] text-neutral-700 border-neutral-200 hover:border-neutral-300"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Addon Modifiers */}
          {item.addons && item.addons.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#111111]">
                  Optional Extras
                </span>
                <span className="text-[11px] font-medium text-neutral-500">
                  Select any
                </span>
              </div>
              <div className="space-y-2">
                {item.addons.map((addon) => {
                  const checked = selectedAddons.some((a) => a.id === addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon)}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl border transition-all ${
                        checked
                          ? "bg-[#F59E0B]/10 border-[#F59E0B] text-[#111111]"
                          : "bg-[#F9FAFB] border-neutral-200 text-neutral-800 hover:border-neutral-300"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 text-sm font-semibold">
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                            checked
                              ? "bg-[#F59E0B] border-[#F59E0B] text-[#111111]"
                              : "border-neutral-300 bg-white"
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        {addon.label}
                      </span>
                      <span className="text-sm font-bold text-[#111111] tabular-nums">
                        +{formatZAR(addon.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Quantity & Confirm */}
        <div className="p-4 border-t border-neutral-200 bg-[#F9FAFB] flex items-center gap-3">
          <div className="inline-flex items-center bg-white border border-neutral-200 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-neutral-700 hover:bg-neutral-100 transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-black text-sm tabular-nums text-[#111111]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-neutral-700 hover:bg-neutral-100 transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onConfirm(item, selectedAddons, selectedChoices, quantity);
              onClose();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-extrabold text-sm shadow-lg transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Add to Order</span>
            <span className="tabular-nums">• {formatZAR(totalPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
