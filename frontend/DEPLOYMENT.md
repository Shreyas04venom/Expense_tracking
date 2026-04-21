# 🚀 Deployment Guide

## Pre-Deployment Checklist

- ✅ Supabase database tables created (`expense_groups`, `expenses`)
- ✅ Row Level Security policies enabled
- ✅ Environment variables configured
- ✅ App tested locally

## Deploy to Vercel (Recommended)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin YOUR_REPO_URL
git push -u origin main
```

### 2. Import to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click **New Project**
3. Import your GitHub repository
4. Framework Preset: **Vite**
5. Root Directory: `./` (or `frontend` if in monorepo)

### 3. Environment Variables

Add these in Vercel project settings:

```
VITE_CLERK_PUBLISHABLE_KEY=pk_test_cGVyZmVjdC10cmVlZnJvZy04OC5jbGVyay5hY2NvdW50cy5kZXYk
VITE_SUPABASE_URL=https://dbkqqhsnpguwmmupqvbt.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRia3FxaHNucGd1d21tdXBxdmJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUyOTkxNTcsImV4cCI6MjA5MDg3NTE1N30.ZRg29uuBRpHeOrhzSUOqi78O6zGbXel2wkabdWZMWPA
```

### 4. Deploy

Click **Deploy** — done in ~2 minutes!

## Deploy to Netlify

### 1. Push to GitHub (same as above)

### 2. Import to Netlify

1. Go to [netlify.com](https://netlify.com)
2. Click **Add new site** → **Import an existing project**
3. Connect to GitHub and select your repo

### 3. Build Settings

- Build command: `npm run build`
- Publish directory: `dist`
- Base directory: `./` (or `frontend`)

### 4. Environment Variables

Go to **Site settings** → **Environment variables** and add:

```
VITE_CLERK_PUBLISHABLE_KEY=pk_test_cGVyZmVjdC10cmVlZnJvZy04OC5jbGVyay5hY2NvdW50cy5kZXYk
VITE_SUPABASE_URL=https://dbkqqhsnpguwmmupqvbt.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRia3FxaHNucGd1d21tdXBxdmJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUyOTkxNTcsImV4cCI6MjA5MDg3NTE1N30.ZRg29uuBRpHeOrhzSUOqi78O6zGbXel2wkabdWZMWPA
```

### 5. Deploy

Click **Deploy site**!

## Update Clerk Allowed Origins

After deployment, add your production URL to Clerk:

1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Select your application
3. Go to **Domains**
4. Add your Vercel/Netlify URL (e.g., `https://your-app.vercel.app`)

## Custom Domain (Optional)

### Vercel
1. Go to project **Settings** → **Domains**
2. Add your custom domain
3. Update DNS records as instructed

### Netlify
1. Go to **Domain settings**
2. Add custom domain
3. Update DNS records

## Performance Tips

- ✅ Already optimized with Vite code splitting
- ✅ Tailwind CSS purged in production
- ✅ React production build
- ✅ Lazy loading with React.lazy (if needed)

## Monitoring

### Vercel Analytics
Enable in project settings for free analytics.

### Sentry (Error Tracking)
Add Sentry for production error tracking:

```bash
npm install @sentry/react
```

## Security Checklist

- ✅ Environment variables not committed to Git
- ✅ Supabase Row Level Security enabled
- ✅ Clerk authentication required for all routes
- ✅ HTTPS enforced (automatic on Vercel/Netlify)

## Post-Deployment

1. Test sign-up flow
2. Test adding expenses
3. Test creating groups
4. Check charts render correctly
5. Test on mobile devices

## Troubleshooting

### Build fails
- Check Node version (use 18+)
- Clear cache: `npm run build -- --force`

### Environment variables not working
- Make sure they start with `VITE_`
- Redeploy after adding variables

### 404 on refresh
- Vercel: Automatic (SPA fallback)
- Netlify: Add `_redirects` file:
  ```
  /*    /index.html   200
  ```

## Support

For issues, check:
- Build logs in Vercel/Netlify dashboard
- Browser console for errors
- Supabase logs for database issues
