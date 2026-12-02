-- ============================================================================
-- Devine Dishes — Supabase PostgreSQL Schema, RLS, Realtime & Seed Data
-- Run this script in the Supabase SQL Editor.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Tables
CREATE TABLE IF NOT EXISTS public.trailer_status (
  id int PRIMARY KEY DEFAULT 1,
  is_open boolean NOT NULL DEFAULT true,
  location_name text NOT NULL,
  maps_query text NOT NULL,
  operating_hours text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL DEFAULT '',
  price_zar numeric NOT NULL,
  image_url text NOT NULL DEFAULT '',
  modifiers jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_sold_out boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number text UNIQUE NOT NULL,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_zar numeric NOT NULL,
  collection_time text NOT NULL,
  payment_method text NOT NULL,
  status text NOT NULL DEFAULT 'received',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.catering_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL DEFAULT 'Website Enquiry',
  client_phone text NOT NULL DEFAULT '',
  event_date date,
  event_location text NOT NULL,
  guest_count int NOT NULL,
  package_type text NOT NULL,
  estimated_total_zar numeric NOT NULL,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Permissions & Row Level Security (RLS)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated;

ALTER TABLE public.trailer_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catering_leads ENABLE ROW LEVEL SECURITY;

-- trailer_status policies
DROP POLICY IF EXISTS "Public read trailer_status" ON public.trailer_status;
CREATE POLICY "Public read trailer_status"
  ON public.trailer_status FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Staff upsert trailer_status" ON public.trailer_status;
CREATE POLICY "Staff upsert trailer_status"
  ON public.trailer_status FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Staff update trailer_status" ON public.trailer_status;
CREATE POLICY "Staff update trailer_status"
  ON public.trailer_status FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- menu_items policies
DROP POLICY IF EXISTS "Public read menu_items" ON public.menu_items;
CREATE POLICY "Public read menu_items"
  ON public.menu_items FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Staff insert menu_items" ON public.menu_items;
CREATE POLICY "Staff insert menu_items"
  ON public.menu_items FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Staff update menu_items" ON public.menu_items;
CREATE POLICY "Staff update menu_items"
  ON public.menu_items FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Staff delete menu_items" ON public.menu_items;
CREATE POLICY "Staff delete menu_items"
  ON public.menu_items FOR DELETE
  TO anon, authenticated
  USING (true);

-- orders policies
DROP POLICY IF EXISTS "Public read orders" ON public.orders;
CREATE POLICY "Public read orders"
  ON public.orders FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Customers insert orders" ON public.orders;
CREATE POLICY "Customers insert orders"
  ON public.orders FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Staff update orders" ON public.orders;
CREATE POLICY "Staff update orders"
  ON public.orders FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- catering_leads policies
DROP POLICY IF EXISTS "Customers insert catering_leads" ON public.catering_leads;
CREATE POLICY "Customers insert catering_leads"
  ON public.catering_leads FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Staff read catering_leads" ON public.catering_leads;
CREATE POLICY "Staff read catering_leads"
  ON public.catering_leads FOR SELECT
  TO anon, authenticated
  USING (true);

-- 3. Realtime Publication
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.orders, public.trailer_status, public.menu_items;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 4. Seed Data
INSERT INTO public.trailer_status (id, is_open, location_name, maps_query, operating_hours)
VALUES (
  1,
  true,
  'North Cape Mall – Main Entrance Parking, Kimberley',
  '-28.7382,24.7637',
  '10:00 – 20:00'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.menu_items (name, category, description, price_zar, image_url, modifiers, is_sold_out, sort_order)
SELECT * FROM (
  VALUES
    (
      'Full Masala Steak Gatsby',
      'Gatsbys',
      'Freshly baked roll loaded with spiced steak, slap chips, signature masala sauce & salads.',
      135::numeric,
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
      '{"popular":true,"addons":[{"id":"extra-cheese","label":"Extra Cheese","price":15},{"id":"extra-russian","label":"Extra Russian","price":20}],"choiceGroups":[{"id":"chilli-level","label":"Chilli Level","options":["Mild","Medium","Hot"],"defaultOption":"Medium"}]}'::jsonb,
      false,
      1
    ),
    (
      'Half Masala Steak Gatsby',
      'Gatsbys',
      'Half-portion loaded with spiced steak, slap chips & house sauces.',
      75::numeric,
      'https://images.unsplash.com/photo-1619740455993-9e612b1af08a?auto=format&fit=crop&w=800&q=80',
      '{"popular":false,"addons":[{"id":"extra-cheese","label":"Extra Cheese","price":15}],"choiceGroups":[{"id":"chilli-level","label":"Chilli Level","options":["Mild","Medium","Hot"],"defaultOption":"Medium"}]}'::jsonb,
      false,
      2
    ),
    (
      'Quarter Mutton Bunny Chow',
      'Bunny Chows',
      'Hollowed fresh white loaf filled with rich, slow-cooked Durban-style mutton curry & carrot sambal.',
      85::numeric,
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
      '{"popular":true,"addons":[{"id":"extra-gravy","label":"Extra Gravy","price":10}],"choiceGroups":[{"id":"chilli-level","label":"Chilli Level","options":["Mild","Medium","Hot"],"defaultOption":"Medium"}]}'::jsonb,
      false,
      3
    ),
    (
      'Quarter Chicken Bunny Chow',
      'Bunny Chows',
      'Tender boneless chicken curry served in a fresh quarter loaf with sambal.',
      65::numeric,
      'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
      '{"popular":false}'::jsonb,
      false,
      4
    ),
    (
      'Signature Steak Salomie',
      'Steak Salomies',
      'Soft handmade roti wrapped around tender masala steak strips, crispy chips, lettuce & creamy dressing.',
      65::numeric,
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80',
      '{"popular":true,"addons":[{"id":"extra-cheese","label":"Extra Cheese","price":12}],"choiceGroups":[{"id":"chilli-level","label":"Chilli Level","options":["Mild","Medium","Hot"],"defaultOption":"Medium"}]}'::jsonb,
      false,
      5
    ),
    (
      'Devine Double Cheese Burger & Chips',
      'Burgers',
      'Flame-grilled beef patty, melted cheddar, caramelized onions, house burger sauce & golden fries.',
      75::numeric,
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
      '{"popular":true,"addons":[{"id":"add-bacon","label":"Add Bacon","price":18},{"id":"add-egg","label":"Add Egg","price":10}]}'::jsonb,
      false,
      6
    ),
    (
      'Rose & Pistachio Falooda',
      'Falooda Drinks',
      'Chilled sweet milk drink layered with rose syrup, tukmaria (basil seeds), vermicelli, ice cream & crushed nuts.',
      45::numeric,
      'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80',
      '{"popular":false,"choiceGroups":[{"id":"flavour","label":"Flavour","options":["Classic Rose","Mango","Strawberry"],"defaultOption":"Classic Rose"}]}'::jsonb,
      false,
      7
    ),
    (
      'Loaded Waffle on a Stick',
      'Waffle on a Stick',
      'Warm golden Belgian waffle on a stick drizzled with Belgian chocolate, caramel & Oreo crumble.',
      40::numeric,
      'https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=800&q=80',
      '{"popular":false,"choiceGroups":[{"id":"topping","label":"Topping","options":["Choc-Oreo","Caramel-Nut","Strawberry-White Choc"],"defaultOption":"Choc-Oreo"}]}'::jsonb,
      false,
      8
    )
) AS seed(name, category, description, price_zar, image_url, modifiers, is_sold_out, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.menu_items);
