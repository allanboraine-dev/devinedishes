export type MenuCategory = string;

export interface AddonModifier {
  id: string;
  label: string;
  price: number;
}

export interface ChoiceModifierGroup {
  id: string;
  label: string;
  options: string[];
  defaultOption: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  imageUrl: string;
  popular?: boolean;
  addons?: AddonModifier[];
  choiceGroups?: ChoiceModifierGroup[];
  soldOut: boolean;
}

export interface CartItem {
  cartItemId: string;
  menuItemId: string;
  name: string;
  basePrice: number;
  quantity: number;
  selectedAddons: AddonModifier[];
  selectedChoices: Record<string, string>;
  unitTotal: number;
  imageUrl: string;
}

export type CollectionPreference = "ASAP (15–20 mins)" | "Scheduled Time";
export type PaymentPreference =
  | "Pay on Collection (Card/Yoco)"
  | "Cash at Trailer";

export type OrderStatus =
  | "received"
  | "preparing"
  | "ready"
  | "completed";

export interface Order {
  id: string;
  ticketNumber: string;
  customerName: string;
  customerPhone: string;
  collectionPreference: CollectionPreference;
  scheduledTime?: string;
  paymentPreference: PaymentPreference;
  items: CartItem[];
  subtotal: number;
  status: OrderStatus;
  createdAt: string;
  notes?: string;
}

export interface TrailerLocationPreset {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export interface TrailerStatus {
  isOpen: boolean;
  locationName: string;
  mapsQuery: string;
  operatingHours: string;
  updatedAt: string;
}

export interface CateringQuoteInput {
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  packageId: string;
  notes: string;
}
