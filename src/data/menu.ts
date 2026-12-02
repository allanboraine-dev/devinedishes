import { MenuCategory, MenuItem, Order, TrailerLocationPreset, TrailerStatus } from "@/types";

export const BUSINESS_INFO = {
  name: "Devine Dishes",
  tagline: "Good Food... Good Mood... Taste the Difference!",
  owner: "Fazil",
  phoneDisplay: "061 840 0445",
  whatsappNumber: "27618400445",
  city: "Kimberley, South Africa",
  poweredBy: "Powered by Boraine Tech (Pty) Ltd • Kimberley",
};

export const MENU_CATEGORIES: MenuCategory[] = [
  "All",
  "Gatsbys",
  "Bunny Chows",
  "Steak Salomies",
  "Burgers",
  "Falooda Drinks",
  "Waffle on a Stick",
];

export const KIMBERLEY_LOCATION_PRESETS: TrailerLocationPreset[] = [
  {
    id: "north-cape-mall",
    name: "North Cape Mall – Main Entrance Parking, Kimberley",
    address: "Memorial Rd & Oliver Rd, Kimberley",
    lat: -28.7382,
    lng: 24.7637,
  },
  {
    id: "diamond-oval",
    name: "Diamond Oval – Cricket Stadium Gate, Kimberley",
    address: "Cassandra, Kimberley",
    lat: -28.7429,
    lng: 24.7824,
  },
  {
    id: "kimberley-golf-club",
    name: "Kimberley Golf Club – Clubhouse Parking",
    address: "Golf Course Rd, Kimberley",
    lat: -28.7654,
    lng: 24.7495,
  },
  {
    id: "civic-centre",
    name: "Cecil John Rhodes / Civic Centre, Kimberley",
    address: "Jan Smuts Blvd, Kimberley",
    lat: -28.7366,
    lng: 24.7623,
  },
];

export const DEFAULT_TRAILER_STATUS: TrailerStatus = {
  isOpen: true,
  locationName: "North Cape Mall – Main Entrance Parking, Kimberley",
  mapsQuery: "-28.7382,24.7637",
  operatingHours: "10:00 – 20:00",
  updatedAt: new Date().toISOString(),
};

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: "full-masala-steak-gatsby",
    name: "Full Masala Steak Gatsby",
    category: "Gatsbys",
    price: 135,
    description:
      "Freshly baked roll loaded with spiced steak, slap chips, signature masala sauce & salads.",
    imageUrl:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
    popular: true,
    soldOut: false,
    addons: [
      { id: "extra-cheese", label: "Extra Cheese", price: 15 },
      { id: "extra-russian", label: "Extra Russian", price: 20 },
    ],
    choiceGroups: [
      {
        id: "chilli-level",
        label: "Chilli Level",
        options: ["Mild", "Medium", "Hot"],
        defaultOption: "Medium",
      },
    ],
  },
  {
    id: "half-masala-steak-gatsby",
    name: "Half Masala Steak Gatsby",
    category: "Gatsbys",
    price: 75,
    description:
      "Half-portion loaded with spiced steak, slap chips & house sauces.",
    imageUrl:
      "https://images.unsplash.com/photo-1619740455993-9e612b1af08a?auto=format&fit=crop&w=800&q=80",
    soldOut: false,
    addons: [{ id: "extra-cheese", label: "Extra Cheese", price: 15 }],
    choiceGroups: [
      {
        id: "chilli-level",
        label: "Chilli Level",
        options: ["Mild", "Medium", "Hot"],
        defaultOption: "Medium",
      },
    ],
  },
  {
    id: "quarter-mutton-bunny-chow",
    name: "Quarter Mutton Bunny Chow",
    category: "Bunny Chows",
    price: 85,
    description:
      "Hollowed fresh white loaf filled with rich, slow-cooked Durban-style mutton curry & carrot sambal.",
    imageUrl:
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
    popular: true,
    soldOut: false,
    addons: [{ id: "extra-gravy", label: "Extra Gravy", price: 10 }],
    choiceGroups: [
      {
        id: "chilli-level",
        label: "Chilli Level",
        options: ["Mild", "Medium", "Hot"],
        defaultOption: "Medium",
      },
    ],
  },
  {
    id: "quarter-chicken-bunny-chow",
    name: "Quarter Chicken Bunny Chow",
    category: "Bunny Chows",
    price: 65,
    description:
      "Tender boneless chicken curry served in a fresh quarter loaf with sambal.",
    imageUrl:
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80",
    soldOut: false,
  },
  {
    id: "signature-steak-salomie",
    name: "Signature Steak Salomie",
    category: "Steak Salomies",
    price: 65,
    description:
      "Soft handmade roti wrapped around tender masala steak strips, crispy chips, lettuce & creamy dressing.",
    imageUrl:
      "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
    popular: true,
    soldOut: false,
    addons: [{ id: "extra-cheese", label: "Extra Cheese", price: 12 }],
    choiceGroups: [
      {
        id: "chilli-level",
        label: "Chilli Level",
        options: ["Mild", "Medium", "Hot"],
        defaultOption: "Medium",
      },
    ],
  },
  {
    id: "devine-double-cheese-burger",
    name: "Devine Double Cheese Burger & Chips",
    category: "Burgers",
    price: 75,
    description:
      "Flame-grilled beef patty, melted cheddar, caramelized onions, house burger sauce & golden fries.",
    imageUrl:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    popular: true,
    soldOut: false,
    addons: [
      { id: "add-bacon", label: "Add Bacon", price: 18 },
      { id: "add-egg", label: "Add Egg", price: 10 },
    ],
  },
  {
    id: "rose-pistachio-falooda",
    name: "Rose & Pistachio Falooda",
    category: "Falooda Drinks",
    price: 45,
    description:
      "Chilled sweet milk drink layered with rose syrup, tukmaria (basil seeds), vermicelli, ice cream & crushed nuts.",
    imageUrl:
      "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80",
    soldOut: false,
    choiceGroups: [
      {
        id: "flavour",
        label: "Flavour",
        options: ["Classic Rose", "Mango", "Strawberry"],
        defaultOption: "Classic Rose",
      },
    ],
  },
  {
    id: "loaded-waffle-on-a-stick",
    name: "Loaded Waffle on a Stick",
    category: "Waffle on a Stick",
    price: 40,
    description:
      "Warm golden Belgian waffle on a stick drizzled with Belgian chocolate, caramel & Oreo crumble.",
    imageUrl:
      "https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=800&q=80",
    soldOut: false,
    choiceGroups: [
      {
        id: "topping",
        label: "Topping",
        options: ["Choc-Oreo", "Caramel-Nut", "Strawberry-White Choc"],
        defaultOption: "Choc-Oreo",
      },
    ],
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-dd-101",
    ticketNumber: "DD-101",
    customerName: "Thabo Mokoena",
    customerPhone: "082 555 0194",
    collectionPreference: "ASAP (15–20 mins)",
    paymentPreference: "Pay on Collection (Card/Yoco)",
    status: "preparing",
    createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    subtotal: 215,
    items: [
      {
        cartItemId: "seed-1",
        menuItemId: "full-masala-steak-gatsby",
        name: "Full Masala Steak Gatsby",
        basePrice: 135,
        quantity: 1,
        selectedAddons: [
          { id: "extra-cheese", label: "Extra Cheese", price: 15 },
          { id: "extra-russian", label: "Extra Russian", price: 20 },
        ],
        selectedChoices: { "Chilli Level": "Hot" },
        unitTotal: 170,
        imageUrl: INITIAL_MENU_ITEMS[0].imageUrl,
      },
      {
        cartItemId: "seed-2",
        menuItemId: "rose-pistachio-falooda",
        name: "Rose & Pistachio Falooda",
        basePrice: 45,
        quantity: 1,
        selectedAddons: [],
        selectedChoices: { Flavour: "Classic Rose" },
        unitTotal: 45,
        imageUrl: INITIAL_MENU_ITEMS[6].imageUrl,
      },
    ],
  },
  {
    id: "ord-dd-102",
    ticketNumber: "DD-102",
    customerName: "Ayesha Abrahams",
    customerPhone: "073 412 8830",
    collectionPreference: "Scheduled Time",
    scheduledTime: "13:15",
    paymentPreference: "Cash at Trailer",
    status: "received",
    createdAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    subtotal: 150,
    items: [
      {
        cartItemId: "seed-3",
        menuItemId: "quarter-mutton-bunny-chow",
        name: "Quarter Mutton Bunny Chow",
        basePrice: 85,
        quantity: 1,
        selectedAddons: [],
        selectedChoices: { "Chilli Level": "Medium" },
        unitTotal: 85,
        imageUrl: INITIAL_MENU_ITEMS[2].imageUrl,
      },
      {
        cartItemId: "seed-4",
        menuItemId: "signature-steak-salomie",
        name: "Signature Steak Salomie",
        basePrice: 65,
        quantity: 1,
        selectedAddons: [],
        selectedChoices: { "Chilli Level": "Mild" },
        unitTotal: 65,
        imageUrl: INITIAL_MENU_ITEMS[4].imageUrl,
      },
    ],
  },
];

export interface CateringPackage {
  id: string;
  name: string;
  description: string;
  pricePerGuestMin: number;
  pricePerGuestMax: number;
  highlights: string[];
}

export const CATERING_PACKAGES: CateringPackage[] = [
  {
    id: "gatsby-falooda-pack",
    name: "Gatsby & Falooda Party Pack",
    description:
      "Ideal for birthdays, sports days & vibrant office lunches. Assorted Masala Steak Gatsbys & chilled Faloodas.",
    pricePerGuestMin: 95,
    pricePerGuestMax: 120,
    highlights: [
      "Masala Steak & Chicken Gatsby platters",
      "Chilled Rose & Mango Falooda cups",
      "House sauces & serviettes included",
    ],
  },
  {
    id: "burger-waffle-combo",
    name: "Burger & Waffle Combo",
    description:
      "Crowd-pleasing flame-grilled double cheese burgers with golden chips & loaded Belgian waffles on a stick.",
    pricePerGuestMin: 110,
    pricePerGuestMax: 135,
    highlights: [
      "Flame-grilled beef burgers & crispy fries",
      "Warm Choc-Oreo & Caramel waffles on a stick",
      "Fast high-volume serving setup",
    ],
  },
  {
    id: "full-trailer-hire",
    name: "Full Trailer Hire (VIP Event)",
    description:
      "The complete Devine Dishes mobile kitchen parked at your venue with Fazil & crew serving live.",
    pricePerGuestMin: 155,
    pricePerGuestMax: 195,
    highlights: [
      "Full menu: Gatsbys, Bunny Chows, Salomies & Burgers",
      "Falooda & Waffle dessert station",
      "Dedicated trailer crew & 4-hour live service",
    ],
  },
];
