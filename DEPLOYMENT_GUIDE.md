# Restaurant App Deployment Guide

## Prerequisites
- Node.js 18+ installed
- Git installed
- Vercel account
- Supabase account

## Step 1: Download and Setup
1. Download the code from v0
2. Extract to your desired folder
3. Open terminal in the project folder

## Step 2: Install Dependencies
\`\`\`bash
npm install
\`\`\`

## Step 3: Environment Variables
Create a `.env.local` file with these variables:

\`\`\`env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Site Configuration
NEXT_PUBLIC_SITE_URL=https://your-domain.com

# Stripe Configuration (for payments)
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
STRIPE_STANDARD_MONTHLY_PRICE_ID=your_stripe_price_id
STRIPE_STANDARD_YEARLY_PRICE_ID=your_stripe_price_id
STRIPE_PREMIUM_MONTHLY_PRICE_ID=your_stripe_price_id
STRIPE_PREMIUM_YEARLY_PRICE_ID=your_stripe_price_id

# OneSignal Configuration (for notifications)
ONESIGNAL_APP_ID=your_onesignal_app_id
ONESIGNAL_REST_API_KEY=your_onesignal_rest_api_key
ONESIGNAL_API_KEY=your_onesignal_api_key
\`\`\`

## Step 4: Database Setup
1. Create a new Supabase project
2. Run all SQL scripts in the `scripts/` folder in order (01, 02, 03, etc.)
3. Enable Row Level Security (RLS) in Supabase dashboard

## Step 5: Local Development
\`\`\`bash
npm run dev
\`\`\`
Visit http://localhost:3000

## Step 6: Deploy to Vercel
1. Push code to GitHub repository
2. Connect repository to Vercel
3. Add all environment variables in Vercel dashboard
4. Deploy

## Step 7: Configure Domain
1. Add your custom domain in Vercel settings
2. Update `NEXT_PUBLIC_SITE_URL` environment variable
3. Wait for SSL certificate provisioning (24-48 hours)

## Step 8: Restaurant Configuration
1. Update `RESTAURANT_SUBDOMAIN` in `middleware.ts`
2. Access admin panel at `/admin` or `/bitepos`
3. Configure your restaurant settings

## Troubleshooting
- SSL certificate issues: Wait 24-48 hours for provisioning
- Database connection issues: Check Supabase URL and keys
- Build errors: Ensure all environment variables are set

## Support
For issues, check the deployment logs in Vercel dashboard.
