-- Update subscription plan names and pricing
-- Change starter -> standard, enterprise -> premium
-- Add 20% yearly discount

BEGIN;

-- First, let's check if subscription_plans table exists
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'subscription_plans') THEN
        -- Update existing plans
        UPDATE subscription_plans 
        SET 
            name = 'standard',
            display_name = 'Standard',
            price_monthly = 69.00,
            price_yearly = 552.00  -- 20% discount: 69 * 12 * 0.8 = 552
        WHERE name = 'starter';

        UPDATE subscription_plans 
        SET 
            name = 'premium',
            display_name = 'Premium', 
            price_monthly = 99.00,
            price_yearly = 792.00  -- 20% discount: 99 * 12 * 0.8 = 792
        WHERE name = 'enterprise';

        -- Update restaurants table subscription_plan references
        UPDATE restaurants 
        SET subscription_plan = 'standard' 
        WHERE subscription_plan = 'starter';

        UPDATE restaurants 
        SET subscription_plan = 'premium' 
        WHERE subscription_plan = 'enterprise';

        -- Update subscription_history table if it exists
        IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'subscription_history') THEN
            UPDATE subscription_history 
            SET from_plan = 'standard' 
            WHERE from_plan = 'starter';

            UPDATE subscription_history 
            SET to_plan = 'standard' 
            WHERE to_plan = 'starter';

            UPDATE subscription_history 
            SET from_plan = 'premium' 
            WHERE from_plan = 'enterprise';

            UPDATE subscription_history 
            SET to_plan = 'premium' 
            WHERE to_plan = 'enterprise';
        END IF;

        RAISE NOTICE 'Subscription plans updated successfully';
    ELSE
        RAISE NOTICE 'subscription_plans table does not exist, skipping updates';
    END IF;
END
$$;

-- Verify the changes
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'subscription_plans') THEN
        -- Show updated plans with discount verification
        RAISE NOTICE 'Updated subscription plans:';
        
        -- Use CASE to avoid division by zero
        PERFORM 
            name,
            display_name,
            price_monthly,
            price_yearly,
            CASE 
                WHEN price_monthly > 0 THEN 
                    ROUND(((price_monthly * 12 - price_yearly) / (price_monthly * 12.0)) * 100, 2)
                ELSE 0 
            END as yearly_discount_percentage
        FROM subscription_plans 
        ORDER BY display_order;
    END IF;
END
$$;

COMMIT;
