-- Fix subscription plans with EXACT 20% yearly discount calculation
-- This will ensure exactly 20% discount, not 22%

BEGIN;

-- Show current pricing before update
SELECT 
    name,
    price_monthly,
    price_yearly,
    CASE 
        WHEN price_monthly > 0 THEN 
            ROUND(((price_monthly * 12 - price_yearly) / (price_monthly * 12)) * 100, 1)
        ELSE 0 
    END as current_discount_percentage
FROM subscription_plans 
ORDER BY display_order;

-- Update Free plan
UPDATE subscription_plans 
SET 
    price_monthly = 0.00,
    price_yearly = 0.00,
    updated_at = NOW()
WHERE name = 'free';

-- Update Standard plan with EXACT 20% yearly discount
-- €69 × 12 = €828/year, 20% off = €828 × 0.8 = €662.40
UPDATE subscription_plans 
SET 
    price_monthly = 69.00,
    price_yearly = 662.40,  -- EXACTLY €69 × 12 × 0.8
    updated_at = NOW()
WHERE name = 'standard';

-- Update Premium plan with EXACT 20% yearly discount  
-- €99 × 12 = €1,188/year, 20% off = €1,188 × 0.8 = €950.40
UPDATE subscription_plans 
SET 
    price_monthly = 99.00,
    price_yearly = 950.40,  -- EXACTLY €99 × 12 × 0.8
    updated_at = NOW()
WHERE name = 'premium';

-- Verify the EXACT calculations
SELECT 
    name,
    price_monthly,
    price_yearly,
    (price_monthly * 12) as full_year_price,
    ((price_monthly * 12) - price_yearly) as yearly_savings,
    CASE 
        WHEN price_monthly > 0 THEN 
            ROUND(((price_monthly * 12 - price_yearly) / (price_monthly * 12) * 100), 1)
        ELSE 0 
    END as discount_percentage
FROM subscription_plans 
ORDER BY display_order;

COMMIT;

-- Final verification - should show EXACTLY 20% discount
SELECT 
    name,
    CONCAT('€', price_monthly, '/month') as monthly_pricing,
    CONCAT('€', price_yearly, '/year') as yearly_pricing,
    CASE 
        WHEN price_monthly > 0 THEN 
            CONCAT('€', (price_monthly * 12 - price_yearly), ' saved per year')
        ELSE 'Free plan'
    END as savings,
    CASE 
        WHEN price_monthly > 0 THEN 
            CONCAT(ROUND(((price_monthly * 12 - price_yearly) / (price_monthly * 12) * 100), 0), '% discount')
        ELSE 'Always free'
    END as discount
FROM subscription_plans 
ORDER BY display_order;
