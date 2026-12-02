import { BUSINESS_INFO } from "@/data/menu";
import { CateringQuoteInput, Order } from "@/types";
import { formatZAR } from "@/utils/format";

export function buildOrderWhatsAppUrl(order: Order): string {
  const lines: string[] = [
    `*DEVINE DISHES – NEW ORDER TICKET*`,
    `*Ticket:* #${order.ticketNumber}`,
    `*Customer:* ${order.customerName}`,
    `*Phone:* ${order.customerPhone}`,
    `*Collection:* ${
      order.collectionPreference === "Scheduled Time" && order.scheduledTime
        ? `Scheduled (${order.scheduledTime})`
        : order.collectionPreference
    }`,
    `*Payment:* ${order.paymentPreference}`,
    ``,
    `*ORDER ITEMS:*`,
  ];

  order.items.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. ${item.quantity}x ${item.name} — ${formatZAR(
        item.unitTotal * item.quantity
      )}`
    );
    const choiceEntries = Object.entries(item.selectedChoices);
    if (choiceEntries.length > 0) {
      lines.push(
        `   • ${choiceEntries.map(([k, v]) => `${k}: ${v}`).join(" | ")}`
      );
    }
    if (item.selectedAddons.length > 0) {
      lines.push(
        `   • Extras: ${item.selectedAddons
          .map((a) => `${a.label} (+${formatZAR(a.price)})`)
          .join(", ")}`
      );
    }
  });

  if (order.notes?.trim()) {
    lines.push(``, `*Notes:* ${order.notes.trim()}`);
  }

  lines.push(``, `*TOTAL: ${formatZAR(order.subtotal)}*`);
  lines.push(`_Sent via Devine Dishes Skip-the-Queue App_`);

  return `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
    lines.join("\n")
  )}`;
}

export function normalizeZaPhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 10) {
    return `27${digits.slice(1)}`;
  }
  if (digits.startsWith("27")) {
    return digits;
  }
  return digits;
}

export function buildCustomerReadyWhatsAppUrl(order: Order): string {
  const targetPhone = normalizeZaPhoneForWhatsApp(order.customerPhone);
  const message = `Hi ${order.customerName}, your Devine Dishes order #${order.ticketNumber} is HOT & READY for collection at the trailer! 🍔🔥`;
  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;
}

export function buildCateringWhatsAppUrl(
  input: CateringQuoteInput,
  packageName: string,
  minTotal: number,
  maxTotal: number
): string {
  const lines = [
    `*DEVINE DISHES – PRIVATE EVENT & CATERING QUOTE REQUEST*`,
    `Hi ${BUSINESS_INFO.owner}, I'd like to request a catering quote:`,
    ``,
    `*Event Date:* ${input.eventDate || "TBC"}`,
    `*Event Location:* ${input.eventLocation || "Kimberley"}`,
    `*Estimated Guests:* ${input.guestCount} guests`,
    `*Selected Combo:* ${packageName}`,
    `*Ballpark Estimate:* ${formatZAR(minTotal)} – ${formatZAR(maxTotal)}`,
  ];

  if (input.notes.trim()) {
    lines.push(`*Additional Notes:* ${input.notes.trim()}`);
  }

  lines.push(``, `Please let me know availability and final pricing. Thanks!`);

  return `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
    lines.join("\n")
  )}`;
}
