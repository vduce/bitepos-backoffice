-- ----------------------------------------------------------------------
-- 1. offers table (stores promotional images / offers)
-- ----------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.offers (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  title         VARCHAR(255),
  title_de      VARCHAR(255),
  description   TEXT,
  description_de TEXT,
  image_url     TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------
-- 2. Enable Row‑Level Security
-- ----------------------------------------------------------------------
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------
-- 3. RLS policies
-- ----------------------------------------------------------------------
-- a) Restaurant owners – full CRUD on their own offers
CREATE POLICY "owner_manage_offers"
  ON public.offers
  FOR ALL
  TO authenticated
  USING (
    restaurant_id = (SELECT u.restaurant_id
                     FROM public.users u
                     WHERE u.id = (SELECT auth.uid())
                       AND u.role = 'restaurant_owner')
  )
  WITH CHECK (
    restaurant_id = (SELECT u.restaurant_id
                     FROM public.users u
                     WHERE u.id = (SELECT auth.uid())
                       AND u.role = 'restaurant_owner')
  );

-- b) Staff (chef / waiter) – read‑only view of their restaurant's offers
CREATE POLICY "staff_view_offers"
  ON public.offers
  FOR SELECT
  TO authenticated
  USING (
    restaurant_id = (SELECT u.restaurant_id
                     FROM public.users u
                     WHERE u.id = (SELECT auth.uid())
                       AND u.role IN ('chef', 'waiter')
                       AND u.is_active = true)
  );

-- c) Public (including anonymous) – only active offers are visible
CREATE POLICY "public_view_active_offers"
  ON public.offers
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- ----------------------------------------------------------------------
-- 4. Index for fast look‑ups (restaurant + active flag + ordering)
-- ----------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_offers_restaurant_active
  ON public.offers (restaurant_id, is_active, display_order);

-- ----------------------------------------------------------------------
-- 5. Trigger to keep updated_at in sync
-- ----------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_offers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_offers_updated_at
  BEFORE UPDATE ON public.offers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_offers_updated_at();