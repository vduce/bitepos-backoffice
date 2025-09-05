# Deployment Workflow

## Current Setup
- **v0 Development**: Make changes and test here
- **GitHub Repository**: Store your code
- **Vercel Production**: Your static URL for users

## Steps to Update Production

### 1. Make Changes in v0
- Test your changes in the v0 preview
- Ensure everything works correctly

### 2. Download Updated Code
- Click "Download Code" button in v0
- Extract the files

### 3. Update GitHub Repository
\`\`\`bash
# Navigate to your local repository
cd your-restaurant-app

# Copy new files from v0 download
# Replace existing files with updated ones

# Commit changes
git add .
git commit -m "Update from v0 - [describe changes]"
git push origin main
\`\`\`

### 4. Vercel Auto-Deploy
- Vercel detects GitHub changes
- Automatically builds and deploys
- Your static URL updates with new changes

## Environment Variables
Make sure these are set in Vercel dashboard:
- `NEXT_PUBLIC_SITE_URL`: Your static Vercel URL
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon key
- All other environment variables from your .env.local

## Testing Process
1. Test changes in v0 preview first
2. Deploy to Vercel
3. Test on your static URL
4. If issues, fix in v0 and repeat
