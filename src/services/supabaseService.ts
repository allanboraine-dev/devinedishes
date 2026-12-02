import { supabase } from "@/lib/supabase";
import {
  AddonModifier,
  CartItem,
  ChoiceModifierGroup,
  CollectionPreference,
  MenuItem,
  Order,
  OrderStatus,
  PaymentPreference,
  TrailerStatus,
} from "@/types";

export interface DbTrailerStatusRow {
  id: number;
  is_open: boolean;
  location_name: string;
  maps_query: string;
  operating_hours: string;
  updated_at: string;
}

export interface DbMenuItemRow {
  id: string;
  name: string;
  category: string;
  description: string;
  price_zar: number | string;
  image_url: string;
  modifiers: {
    popular?: boolean;
    addons?: AddonModifier[];
    choiceGroups?: ChoiceModifierGroup[];
  } | null;
  is_sold_out: boolean;
  sort_order: number;
}

export interface DbOrderRow {
  id: string;
  ticket_number: string;
  customer_name: string;
  customer_phone: string;
  items: CartItem[];
  total_zar: number | string;
  collection_time: string;
  payment_method: string;
  status: string;
  created_at: string;
}

export interface CateringLeadPayload {
  clientName?: string;
  clientPhone?: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  packageType: string;
  estimatedTotalZar: number;
  notes: string;
}

export function mapDbTrailerStatus(row: DbTrailerStatusRow): TrailerStatus {
  return {
    isOpen: Boolean(row.is_open),
    locationName: row.location_name,
    mapsQuery: row.maps_query,
    operatingHours: row.operating_hours,
    updatedAt: row.updated_at,
  };
}

export function mapDbMenuItem(row: DbMenuItemRow): MenuItem {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    price: Number(row.price_zar),
    imageUrl: row.image_url,
    popular: Boolean(row.modifiers?.popular),
    addons: row.modifiers?.addons,
    choiceGroups: row.modifiers?.choiceGroups,
    soldOut: Boolean(row.is_sold_out),
  };
}

export function mapDbOrder(row: DbOrderRow): Order {
  const scheduledMatch = /^Scheduled \((.+)\)$/.exec(row.collection_time || "");
  const collectionPreference: CollectionPreference = scheduledMatch
    ? "Scheduled Time"
    : "ASAP (15–20 mins)";
  const scheduledTime = scheduledMatch ? scheduledMatch[1] : undefined;

  const paymentPreference: PaymentPreference =
    row.payment_method === "Cash at Trailer"
      ? "Cash at Trailer"
      : "Pay on Collection (Card/Yoco)";

  const validStatuses: OrderStatus[] = [
    "received",
    "preparing",
    "ready",
    "completed",
  ];
  const status: OrderStatus = validStatuses.includes(row.status as OrderStatus)
    ? (row.status as OrderStatus)
    : "received";

  return {
    id: row.id,
    ticketNumber: row.ticket_number,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.total_zar),
    collectionPreference,
    scheduledTime,
    paymentPreference,
    status,
    createdAt: row.created_at,
  };
}

export const supabaseService = {
  async fetchTrailerStatus(): Promise<TrailerStatus | null> {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("trailer_status")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return null;
    return mapDbTrailerStatus(data as DbTrailerStatusRow);
  },

  async upsertTrailerStatus(status: TrailerStatus): Promise<void> {
    if (!supabase) return;
    await supabase.from("trailer_status").upsert({
      id: 1,
      is_open: status.isOpen,
      location_name: status.locationName,
      maps_query: status.mapsQuery,
      operating_hours: status.operatingHours,
      updated_at: status.updatedAt,
    });
  },

  async fetchMenuItems(): Promise<MenuItem[] | null> {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error || !data) return null;
    return (data as DbMenuItemRow[]).map(mapDbMenuItem);
  },

  async updateMenuItemStock(id: string, isSoldOut: boolean): Promise<void> {
    if (!supabase) return;
    await supabase
      .from("menu_items")
      .update({ is_sold_out: isSoldOut })
      .eq("id", id);
  },

  async insertMenuItem(
    item: Omit<MenuItem, "id" | "soldOut">,
    sortOrder: number
  ): Promise<MenuItem | null> {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("menu_items")
      .insert({
        name: item.name,
        category: item.category,
        description: item.description,
        price_zar: item.price,
        image_url: item.imageUrl,
        modifiers: {
          popular: Boolean(item.popular),
          addons: item.addons,
          choiceGroups: item.choiceGroups,
        },
        is_sold_out: false,
        sort_order: sortOrder,
      })
      .select("*")
      .single();

    if (error || !data) return null;
    return mapDbMenuItem(data as DbMenuItemRow);
  },

  async deleteMenuItem(id: string): Promise<void> {
    if (!supabase) return;
    await supabase.from("menu_items").delete().eq("id", id);
  },

  async fetchOrders(): Promise<Order[] | null> {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data) return null;
    return (data as DbOrderRow[]).map(mapDbOrder);
  },

  async insertOrder(order: Order): Promise<Order | null> {
    if (!supabase) return null;
    const collectionTime =
      order.collectionPreference === "Scheduled Time" && order.scheduledTime
        ? `Scheduled (${order.scheduledTime})`
        : order.collectionPreference;

    const { data, error } = await supabase
      .from("orders")
      .insert({
        ticket_number: order.ticketNumber,
        customer_name: order.customerName,
        customer_phone: order.customerPhone,
        items: order.items,
        total_zar: order.subtotal,
        collection_time: collectionTime,
        payment_method: order.paymentPreference,
        status: order.status,
      })
      .select("*")
      .single();

    if (error || !data) return null;
    return mapDbOrder(data as DbOrderRow);
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    if (!supabase) return;
    await supabase.from("orders").update({ status }).eq("id", orderId);
  },

  async insertCateringLead(payload: CateringLeadPayload): Promise<void> {
    if (!supabase) return;
    await supabase.from("catering_leads").insert({
      client_name: payload.clientName?.trim() || "Website Enquiry",
      client_phone: payload.clientPhone?.trim() || "",
      event_date: payload.eventDate || null,
      event_location: payload.eventLocation || "Kimberley",
      guest_count: payload.guestCount,
      package_type: payload.packageType,
      estimated_total_zar: payload.estimatedTotalZar,
      notes: payload.notes || "",
    });
  },
};
