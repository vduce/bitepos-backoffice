-- Update subscription plans with correct pricing
-- Standard: €69/month, €552/year (20% discount)
-- Premium: €99/month, €792/year (20% discount)

BEGIN;

-- First, let's see current pricing
SELECT 
    name,
    price_monthly,
    price_yearly,
    CASE 
        WHEN price_monthly > 0 THEN 
            ROUND(((price_monthly * 12 - price_yearly) / (price_monthly * 12)) * 100, 0)
        ELSE 0 
    END as discount_percentage
FROM subscription_plans 
ORDER BY display_order;

-- Update Standard plan pricing
UPDATE subscription_plans 
SET 
    price_monthly = 69.00,
    price_yearly = 552.00,  -- €69 × 12 × 0.8 = €552 (exactly 20% discount)
    updated_at = NOW()
WHERE name = 'standard';

-- Update Premium plan pricing  
UPDATE subscription_plans 
SET 
    price_monthly = 99.00,
    price_yearly = 792.00,  -- €99 × 12 × 0.8 = €792 (exactly 20% discount)
    updated_at = NOW()
WHERE name = 'premium';

-- Keep Free plan at €0
UPDATE subscription_plans 
SET 
    price_monthly = 0.00,
    price_yearly = 0.00,
    updated_at = NOW()
WHERE name = 'free';

-- Verify the pricing calculations
SELECT 
    name,
    price_monthly,
    price_yearly,
    (price_monthly * 12) as monthly_total_per_year,
    ((price_monthly * 12) - price_yearly) as yearly_savings,
    ROUND(((price_monthly * 12 - price_yearly) / (price_monthly * 12) * 100), 0) as discount_percentage
FROM subscription_plans 
WHERE price_monthly > 0
ORDER BY display_order;

COMMIT;

-- Final verification
SELECT 
    name,
    price_monthly,
    price_yearly,
    CASE 
        WHEN price_monthly > 0 THEN 
            ROUND(((price_monthly * 12 - price_yearly) / (price_monthly * 12) * 100), 0)
        ELSE 0 
    END as discount_percentage
FROM subscription_plans 
ORDER BY display_order;

-- Expected results:
-- Free: €0/month, €0/year, 0% discount
-- Standard: €69/month, €552/year, 20% discount (saves €276/year)
-- Premium: €99/month, €792/year, 20% discount (saves €396/year)
