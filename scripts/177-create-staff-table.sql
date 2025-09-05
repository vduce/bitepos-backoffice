-- Create staff table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.staff (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(50),
    role VARCHAR(50) NOT NULL DEFAULT 'waiter',
    password VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_staff_restaurant_id ON public.staff(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_staff_email ON public.staff(email);
CREATE INDEX IF NOT EXISTS idx_staff_role ON public.staff(role);

-- Enable RLS (Row Level Security)
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for staff table
DROP POLICY IF EXISTS "Users can view staff from their restaurant" ON public.staff;
CREATE POLICY "Users can view staff from their restaurant" ON public.staff
    FOR SELECT USING (
        restaurant_id IN (
            SELECT id FROM public.restaurants 
            WHERE user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can insert staff to their restaurant" ON public.staff;
CREATE POLICY "Users can insert staff to their restaurant" ON public.staff
    FOR INSERT WITH CHECK (
        restaurant_id IN (
            SELECT id FROM public.restaurants 
            WHERE user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can update staff from their restaurant" ON public.staff;
CREATE POLICY "Users can update staff from their restaurant" ON public.staff
    FOR UPDATE USING (
        restaurant_id IN (
            SELECT id FROM public.restaurants 
            WHERE user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can delete staff from their restaurant" ON public.staff;
CREATE POLICY "Users can delete staff from their restaurant" ON public.staff
    FOR DELETE USING (
        restaurant_id IN (
            SELECT id FROM public.restaurants 
            WHERE user_id = auth.uid()
        )
    );

-- Add some sample staff data for testing (optional)
INSERT INTO public.staff (restaurant_id, name, email, phone, role, password, is_active)
SELECT 
    r.id,
    'John Doe',
    'john.doe@example.com',
    '+1234567890',
    'waiter',
    'password123',
    true
FROM public.restaurants r
WHERE r.name = 'Demo Restaurant'
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.staff (restaurant_id, name, email, phone, role, password, is_active)
SELECT 
    r.id,
    'Jane Smith',
    'jane.smith@example.com',
    '+1234567891',
    'chef',
    'password123',
    true
FROM public.restaurants r
WHERE r.name = 'Demo Restaurant'
ON CONFLICT (email) DO NOTHING;

-- Verify the table was created
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'staff' 
AND table_schema = 'public'
ORDER BY ordinal_position;
