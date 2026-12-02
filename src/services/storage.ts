import { CartItem, MenuItem, Order, TrailerStatus } from "@/types";
import {
  DEFAULT_TRAILER_STATUS,
  INITIAL_MENU_ITEMS,
  INITIAL_ORDERS,
} from "@/data/menu";

/**
 * Storage Service Abstraction
 * Currently backed by browser localStorage; structured so every method can be
 * swapped to Supabase queries/mutations with zero UI component changes.
 */
const STORAGE_KEYS = {
  MENU: "devine_dishes_menu_v1",
  CART: "devine_dishes_cart_v1",
  ORDERS: "devine_dishes_orders_v1",
  TRAILER_STATUS: "devine_dishes_trailer_status_v1",
  NEXT_TICKET: "devine_dishes_next_ticket_v1",
} as const;

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode errors gracefully
  }
}

export const dataService = {
  getMenu(): MenuItem[] {
    return safeRead<MenuItem[]>(STORAGE_KEYS.MENU, INITIAL_MENU_ITEMS);
  },
  saveMenu(items: MenuItem[]): void {
    safeWrite(STORAGE_KEYS.MENU, items);
  },

  getCart(): CartItem[] {
    return safeRead<CartItem[]>(STORAGE_KEYS.CART, []);
  },
  saveCart(items: CartItem[]): void {
    safeWrite(STORAGE_KEYS.CART, items);
  },

  getOrders(): Order[] {
    return safeRead<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
  },
  saveOrders(orders: Order[]): void {
    safeWrite(STORAGE_KEYS.ORDERS, orders);
  },

  getTrailerStatus(): TrailerStatus {
    return safeRead<TrailerStatus>(
      STORAGE_KEYS.TRAILER_STATUS,
      DEFAULT_TRAILER_STATUS
    );
  },
  saveTrailerStatus(status: TrailerStatus): void {
    safeWrite(STORAGE_KEYS.TRAILER_STATUS, status);
  },

  getNextTicketNumber(): string {
    const nextNum = safeRead<number>(STORAGE_KEYS.NEXT_TICKET, 103);
    safeWrite(STORAGE_KEYS.NEXT_TICKET, nextNum + 1);
    return `DD-${nextNum}`;
  },
};
