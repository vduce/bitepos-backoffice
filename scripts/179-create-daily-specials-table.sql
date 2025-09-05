-- 1. Table
CREATE TABLE IF NOT EXISTS public.daily_specials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Enable RLS
ALTER TABLE public.daily_specials ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies
-- Owner full access
CREATE POLICY "owner_manage_daily_specials"
  ON public.daily_specials
  FOR ALL
  TO authenticated
  USING (
    restaurant_id = (SELECT u.restaurant_id FROM public.users u
                     WHERE u.id = (SELECT auth.uid())
                       AND u.role = 'restaurant_owner')
  )
  WITH CHECK (
    restaurant_id = (SELECT u.restaurant_id FROM public.users u
                     WHERE u.id = (SELECT auth.uid())
                       AND u.role = 'restaurant_owner')
  );

-- Staff read‑only
CREATE POLICY "staff_view_daily_specials"
  ON public.daily_specials
  FOR SELECT
  TO authenticated
  USING (
    restaurant_id = (SELECT u.restaurant_id FROM public.users u
                     WHERE u.id = (SELECT auth.uid())
                       AND u.role IN ('chef','waiter','restaurant_owner'))
  );

-- Public read of active specials
CREATE POLICY "public_view_active_specials"
  ON public.daily_specials
  FOR SELECT
  TO anon, authenticated
  USING ( is_active = true );

-- 4. Index
CREATE INDEX IF NOT EXISTS idx_daily_specials_restaurant_active
  ON public.daily_specials (restaurant_id, is_active, created_at DESC);

-- 5. Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_daily_specials_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_daily_specials_updated_at
  BEFORE UPDATE ON public.daily_specials
  FOR EACH ROW
  EXECUTE FUNCTION public.update_daily_specials_updated_at();