# Restaurant Management System - Fork

This is a fork of the Restaurant Management System, designed to run independently on a separate domain.

## Fork Information
- **Original Project**: Restaurant App V1
- **Fork Created**: For independent deployment
- **Purpose**: Separate instance with different domain and configuration

## Key Differences from Original
- Independent configuration
- Separate domain deployment
- Fork-specific branding
- Isolated database and services

## Setup Instructions

### 1. Domain Configuration
Update your environment variables:
\`\`\`env
NEXT_PUBLIC_SITE_URL=https://your-new-domain.com
\`\`\`

### 2. Database Setup
- Create a new Supabase project for this fork
- Update Supabase environment variables
- Run all database scripts in order

### 3. SSL Certificate Issues
If you encounter "Failed to load certs" errors:
- Ensure domain DNS is properly configured
- Wait for SSL certificate provisioning (can take up to 24 hours)
- Check domain verification status
- Verify CNAME/A records are correct

### 4. Deployment
- Deploy to your hosting platform
- Ensure all environment variables are set
- Test the health endpoint: `/api/health`

## Troubleshooting

### SSL Certificate Issues
1. Check DNS propagation
2. Verify domain ownership
3. Wait for certificate provisioning
4. Check hosting platform SSL settings

### Database Connection Issues
1. Verify Supabase URL and keys
2. Check RLS policies
3. Ensure database scripts have been run
4. Test connection with health endpoint

## Independence Guarantee
This fork operates completely independently from the original project:
- Separate codebase
- Independent database
- Different domain
- Isolated configuration
- No impact on original project
