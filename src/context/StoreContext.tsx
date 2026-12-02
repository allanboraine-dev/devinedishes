"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AddonModifier,
  CartItem,
  CollectionPreference,
  MenuItem,
  Order,
  OrderStatus,
  PaymentPreference,
  TrailerStatus,
} from "@/types";
import {
  DEFAULT_TRAILER_STATUS,
  INITIAL_MENU_ITEMS,
  INITIAL_ORDERS,
} from "@/data/menu";
import { dataService } from "@/services/storage";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  DbMenuItemRow,
  DbOrderRow,
  DbTrailerStatusRow,
  mapDbMenuItem,
  mapDbOrder,
  mapDbTrailerStatus,
  supabaseService,
} from "@/services/supabaseService";
import { playNewOrderChime } from "@/utils/chime";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "info" | "warning";
}

interface SubmitOrderPayload {
  customerName: string;
  customerPhone: string;
  collectionPreference: CollectionPreference;
  scheduledTime?: string;
  paymentPreference: PaymentPreference;
  notes?: string;
}

interface StoreContextValue {
  hydrated: boolean;
  isRealtimeConnected: boolean;
  menuItems: MenuItem[];
  cart: CartItem[];
  orders: Order[];
  trailerStatus: TrailerStatus;
  activeMode: "customer" | "staff";
  setActiveMode: (mode: "customer" | "staff") => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCateringOpen: boolean;
  setIsCateringOpen: (open: boolean) => void;
  isQrModalOpen: boolean;
  setIsQrModalOpen: (open: boolean) => void;
  activeOrderReceipt: Order | null;
  setActiveOrderReceipt: (order: Order | null) => void;
  toasts: ToastMessage[];
  showToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
  addToCart: (
    item: MenuItem,
    selectedAddons: AddonModifier[],
    selectedChoices: Record<string, string>,
    quantity?: number
  ) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  submitOrder: (payload: SubmitOrderPayload) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  toggleMenuItemStock: (itemId: string) => void;
  addMenuItem: (item: Omit<MenuItem, "id" | "soldOut">) => void;
  removeMenuItem: (itemId: string) => void;
  updateTrailerStatus: (patch: Partial<TrailerStatus>) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [trailerStatus, setTrailerStatus] = useState<TrailerStatus>(
    DEFAULT_TRAILER_STATUS
  );

  const [activeMode, setActiveMode] = useState<"customer" | "staff">(
    "customer"
  );
  const activeModeRef = useRef<"customer" | "staff">(activeMode);
  useEffect(() => {
    activeModeRef.current = activeMode;
  }, [activeMode]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCateringOpen, setIsCateringOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [activeOrderReceiptId, setActiveOrderReceiptId] = useState<
    string | null
  >(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3200);
    },
    [dismissToast]
  );

  // Initial hydration: load localStorage immediately, then sync from Supabase if configured
  useEffect(() => {
    queueMicrotask(() => {
      setCart(dataService.getCart());
      if (!isSupabaseConfigured) {
        setMenuItems(dataService.getMenu());
        setOrders(dataService.getOrders());
        setTrailerStatus(dataService.getTrailerStatus());
      }
      setHydrated(true);
    });
  }, []);

  // Supabase initial fetch + Realtime subscriptions (Storefront & Kitchen)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let cancelled = false;

    const loadInitial = async () => {
      const [remoteStatus, remoteMenu, remoteOrders] = await Promise.all([
        supabaseService.fetchTrailerStatus(),
        supabaseService.fetchMenuItems(),
        supabaseService.fetchOrders(),
      ]);

      if (cancelled) return;
      if (remoteStatus) setTrailerStatus(remoteStatus);
      if (remoteMenu && remoteMenu.length > 0) setMenuItems(remoteMenu);
      if (remoteOrders) setOrders(remoteOrders);
    };

    loadInitial();

    const channel = supabase
      .channel("devine-dishes-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "trailer_status" },
        (payload) => {
          if (payload.new && "location_name" in payload.new) {
            setTrailerStatus(
              mapDbTrailerStatus(payload.new as DbTrailerStatusRow)
            );
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "menu_items" },
        (payload) => {
          if (payload.eventType === "INSERT" && payload.new) {
            const incoming = mapDbMenuItem(payload.new as DbMenuItemRow);
            setMenuItems((prev) =>
              prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
            );
          } else if (payload.eventType === "UPDATE" && payload.new) {
            const updated = mapDbMenuItem(payload.new as DbMenuItemRow);
            setMenuItems((prev) =>
              prev.map((m) => (m.id === updated.id ? updated : m))
            );
          } else if (payload.eventType === "DELETE" && payload.old) {
            const deletedId = (payload.old as { id?: string }).id;
            if (deletedId) {
              setMenuItems((prev) => prev.filter((m) => m.id !== deletedId));
            }
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload) => {
          if (payload.eventType === "INSERT" && payload.new) {
            const incoming = mapDbOrder(payload.new as DbOrderRow);
            setOrders((prev) => {
              if (prev.some((o) => o.id === incoming.id)) return prev;
              if (activeModeRef.current === "staff") {
                playNewOrderChime();
                showToast({
                  title: `New Order #${incoming.ticketNumber}!`,
                  description: `${incoming.customerName} • ${incoming.items.length} item(s)`,
                  variant: "info",
                });
              }
              return [incoming, ...prev];
            });
          } else if (payload.eventType === "UPDATE" && payload.new) {
            const updated = mapDbOrder(payload.new as DbOrderRow);
            setOrders((prev) =>
              prev.map((o) => (o.id === updated.id ? updated : o))
            );
          }
        }
      )
      .subscribe((status) => {
        setIsRealtimeConnected(status === "SUBSCRIBED");
      });

    return () => {
      cancelled = true;
      setIsRealtimeConnected(false);
      supabase?.removeChannel(channel);
    };
  }, [showToast]);

  // Dedicated Realtime subscription for the customer's active order receipt
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !activeOrderReceiptId) return;

    const orderChannel = supabase
      .channel(`order-tracker-${activeOrderReceiptId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${activeOrderReceiptId}`,
        },
        (payload) => {
          if (payload.new) {
            const updated = mapDbOrder(payload.new as DbOrderRow);
            setOrders((prev) =>
              prev.map((o) => (o.id === updated.id ? updated : o))
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(orderChannel);
    };
  }, [activeOrderReceiptId]);

  // Persist localStorage fallback whenever state changes
  useEffect(() => {
    if (!hydrated) return;
    dataService.saveCart(cart);
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated || isSupabaseConfigured) return;
    dataService.saveMenu(menuItems);
  }, [menuItems, hydrated]);

  useEffect(() => {
    if (!hydrated || isSupabaseConfigured) return;
    dataService.saveOrders(orders);
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated || isSupabaseConfigured) return;
    dataService.saveTrailerStatus(trailerStatus);
  }, [trailerStatus, hydrated]);

  const activeOrderReceipt = useMemo(
    () => orders.find((o) => o.id === activeOrderReceiptId) ?? null,
    [orders, activeOrderReceiptId]
  );

  const setActiveOrderReceipt = useCallback((order: Order | null) => {
    setActiveOrderReceiptId(order ? order.id : null);
  }, []);

  const addToCart = useCallback(
    (
      item: MenuItem,
      selectedAddons: AddonModifier[],
      selectedChoices: Record<string, string>,
      quantity = 1
    ) => {
      const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
      const unitTotal = item.price + addonsTotal;

      const signature = JSON.stringify({
        id: item.id,
        addons: selectedAddons.map((a) => a.id).sort(),
        choices: Object.entries(selectedChoices).sort(([a], [b]) =>
          a.localeCompare(b)
        ),
      });

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (ci) => ci.cartItemId === signature
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
          };
          return updated;
        }

        return [
          ...prev,
          {
            cartItemId: signature,
            menuItemId: item.id,
            name: item.name,
            basePrice: item.price,
            quantity,
            selectedAddons,
            selectedChoices,
            unitTotal,
            imageUrl: item.imageUrl,
          },
        ];
      });

      showToast({
        title: `Added ${item.name}`,
        description: "Tap Cart to review or send to WhatsApp",
        variant: "success",
      });
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitTotal * item.quantity, 0),
    [cart]
  );

  const submitOrder = useCallback(
    (payload: SubmitOrderPayload): Order => {
      const ticketNumber = dataService.getNextTicketNumber();
      const tempId = `ord-${ticketNumber.toLowerCase()}-${Date.now()}`;
      const newOrder: Order = {
        id: tempId,
        ticketNumber,
        customerName: payload.customerName.trim(),
        customerPhone: payload.customerPhone.trim(),
        collectionPreference: payload.collectionPreference,
        scheduledTime: payload.scheduledTime,
        paymentPreference: payload.paymentPreference,
        items: [...cart],
        subtotal: cartSubtotal,
        status: "received",
        createdAt: new Date().toISOString(),
        notes: payload.notes?.trim() || undefined,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      setIsCartOpen(false);
      setActiveOrderReceipt(newOrder);

      if (isSupabaseConfigured) {
        void supabaseService.insertOrder(newOrder).then((saved) => {
          if (saved) {
            setOrders((prev) =>
              prev.map((o) => (o.id === tempId ? saved : o))
            );
            setActiveOrderReceiptId((currentId) =>
              currentId === tempId ? saved.id : currentId
            );
          }
        });
      }

      showToast({
        title: `Order #${ticketNumber} sent to Kitchen!`,
        description: "Send your ticket on WhatsApp to confirm with Fazil.",
        variant: "success",
      });

      return newOrder;
    },
    [cart, cartSubtotal, showToast, setActiveOrderReceipt]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status } : order
        )
      );

      if (isSupabaseConfigured) {
        void supabaseService.updateOrderStatus(orderId, status);
      }

      const labelMap: Record<OrderStatus, string> = {
        received: "Order Received",
        preparing: "Preparing on Grill",
        ready: "Ready for Collection",
        completed: "Completed",
      };
      showToast({
        title: `Ticket updated: ${labelMap[status]}`,
        variant: "info",
      });
    },
    [showToast]
  );

  const toggleMenuItemStock = useCallback(
    (itemId: string) => {
      const target = menuItems.find((item) => item.id === itemId);
      if (!target) return;
      const nextSoldOut = !target.soldOut;

      setMenuItems((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, soldOut: nextSoldOut } : item
        )
      );

      if (isSupabaseConfigured) {
        void supabaseService.updateMenuItemStock(itemId, nextSoldOut);
      }

      showToast({
        title: `${target.name} marked ${
          nextSoldOut ? "SOLD OUT" : "IN STOCK"
        }`,
        variant: nextSoldOut ? "warning" : "success",
      });
    },
    [menuItems, showToast]
  );

  const addMenuItem = useCallback(
    (payload: Omit<MenuItem, "id" | "soldOut">) => {
      const slug = payload.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const tempId = `${slug || "dish"}-${Date.now()}`;
      const newItem: MenuItem = {
        ...payload,
        id: tempId,
        soldOut: false,
      };
      setMenuItems((prev) => [newItem, ...prev]);

      if (isSupabaseConfigured) {
        void supabaseService
          .insertMenuItem(payload, menuItems.length + 1)
          .then((saved) => {
            if (saved) {
              setMenuItems((prev) =>
                prev.map((m) => (m.id === tempId ? saved : m))
              );
            }
          });
      }

      showToast({
        title: `Added "${newItem.name}" to menu`,
        description: "Now live on the Customer Storefront.",
        variant: "success",
      });
    },
    [menuItems.length, showToast]
  );

  const removeMenuItem = useCallback(
    (itemId: string) => {
      const target = menuItems.find((item) => item.id === itemId);
      if (!target) return;
      setMenuItems((prev) => prev.filter((item) => item.id !== itemId));
      setCart((prev) => prev.filter((ci) => ci.menuItemId !== itemId));

      if (isSupabaseConfigured) {
        void supabaseService.deleteMenuItem(itemId);
      }

      showToast({
        title: `Removed "${target.name}" from menu`,
        variant: "info",
      });
    },
    [menuItems, showToast]
  );

  const updateTrailerStatus = useCallback(
    (patch: Partial<TrailerStatus>) => {
      const nextStatus: TrailerStatus = {
        ...trailerStatus,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      setTrailerStatus(nextStatus);

      if (isSupabaseConfigured) {
        void supabaseService.upsertTrailerStatus(nextStatus);
      }

      showToast({
        title: "Trailer live status updated",
        description: patch.locationName || undefined,
        variant: "info",
      });
    },
    [trailerStatus, showToast]
  );

  const value: StoreContextValue = {
    hydrated,
    isRealtimeConnected,
    menuItems,
    cart,
    orders,
    trailerStatus,
    activeMode,
    setActiveMode,
    isCartOpen,
    setIsCartOpen,
    isCateringOpen,
    setIsCateringOpen,
    isQrModalOpen,
    setIsQrModalOpen,
    activeOrderReceipt,
    setActiveOrderReceipt,
    toasts,
    showToast,
    dismissToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
    submitOrder,
    updateOrderStatus,
    toggleMenuItemStock,
    addMenuItem,
    removeMenuItem,
    updateTrailerStatus,
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return ctx;
}
