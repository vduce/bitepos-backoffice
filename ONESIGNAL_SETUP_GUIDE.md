# OneSignal Email Integration Setup Guide

## Step 1: Create OneSignal Account and App

1. **Sign up at OneSignal**
   - Go to [https://onesignal.com](https://onesignal.com)
   - Create a free account
   - Click "New App/Website"

2. **Configure Email Channel**
   - Choose "Email" as your platform
   - Enter your app name (e.g., "BitePOS Email")
   - Click "Next"

3. **Email Configuration**
   - Choose "Custom SMTP" or use OneSignal's email service
   - Configure your sender email (e.g., noreply@yourdomain.com)
   - Complete the setup wizard

## Step 2: Get API Credentials

1. **Get App ID**
   - Go to Settings > Keys & IDs
   - Copy your "OneSignal App ID"

2. **Get REST API Key**
   - In the same section, copy your "REST API Key"
   - This will be used for server-side API calls

## Step 3: Configure Environment Variables

Add these to your `.env.local` file:

\`\`\`env
# OneSignal Email Configuration
ONESIGNAL_APP_ID=your-app-id-here
ONESIGNAL_API_KEY=your-rest-api-key-here
\`\`\`

## Step 4: Set Up Email Templates (Optional)

1. **Go to Messaging > Templates**
2. **Create Email Template**
   - Name: "Email Verification"
   - Subject: "Verify Your Email - BitePOS"
   - Use the HTML template from our code

## Step 5: Configure Webhook URLs (If Needed)

1. **Go to Settings > Webhooks**
2. **Add Webhook URL**
   - URL: `https://yourdomain.com/api/onesignal-webhook`
   - Events: Email events (delivered, opened, etc.)

## Step 6: Test Email Delivery

1. **Run the database script**:
   \`\`\`sql
   -- Run scripts/110-create-email-verification-table.sql
   \`\`\`

2. **Test the API endpoints**:
   \`\`\`bash
   # Test sending verification email
   curl -X POST https://yourdomain.com/api/send-verification-email \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","userId":"test-user-id"}'
   \`\`\`

3. **Test email verification**:
   \`\`\`bash
   # Test verifying email with token
   curl -X POST https://yourdomain.com/api/verify-email \
     -H "Content-Type: application/json" \
     -d '{"token":"verification-token-here"}'
   \`\`\`

## Step 7: Update Your Domain Settings

1. **Update NEXT_PUBLIC_SITE_URL**
   - Set to your production domain
   - This is used for verification links

2. **Configure CORS (if needed)**
   - Add your domain to OneSignal's allowed origins

## Step 8: Disable Supabase Email Confirmation

1. **Go to Supabase Dashboard**
2. **Authentication > Settings**
3. **Disable "Enable email confirmations"**
4. **Save changes**

## Step 9: Test Complete Flow

1. **Sign up a new user**
2. **Check OneSignal dashboard for email delivery**
3. **Click verification link in email**
4. **Verify user can log in after verification**

## Troubleshooting

### Common Issues:

1. **Email not sending**
   - Check OneSignal API credentials
   - Verify email configuration in OneSignal dashboard
   - Check server logs for API errors

2. **Verification link not working**
   - Ensure NEXT_PUBLIC_SITE_URL is correct
   - Check token generation and verification logic
   - Verify database table exists

3. **User still can't log in after verification**
   - Check if email_verified field is updated in users table
   - Verify auth context is checking custom email_verified field

### Debug Steps:

1. **Check OneSignal Dashboard**
   - Go to Delivery > Email
   - Check delivery status and errors

2. **Check Database**
   \`\`\`sql
   SELECT * FROM email_verifications WHERE email = 'user@example.com';
   SELECT email_verified FROM users WHERE email = 'user@example.com';
   \`\`\`

3. **Check Server Logs**
   - Look for API errors in your deployment logs
   - Check OneSignal API response errors

## Security Notes

- Verification tokens expire after 24 hours
- Tokens are single-use only
- All API endpoints validate token authenticity
- User email verification status is stored securely in database

## Cost Considerations

- OneSignal free tier: 10,000 emails/month
- Paid plans available for higher volume
- Monitor usage in OneSignal dashboard
