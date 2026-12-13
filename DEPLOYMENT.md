# Deployment Guide — Onda Music Platform

This guide walks you through deploying Onda to production on Vercel.

## Pre-Deployment Checklist

### 1. Environment Variables ✓
Ensure all required environment variables are set:

- [ ] `VITE_SUPABASE_URL` - Your Supabase project URL
- [ ] `VITE_SUPABASE_ANON_KEY` - Supabase anonymous/public key
- [ ] `VITE_CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- [ ] `VITE_CLOUDINARY_UPLOAD_PRESET` - Unsigned upload preset
- [ ] `VITE_APP_URL` - Production domain (e.g., https://onda.vercel.app)

### 2. Database Setup ✓
Run all SQL migrations in Supabase SQL Editor:

1. **Phase 1**: `supabase/schema.sql` - Core tables and RLS
2. **Phase 2**: `supabase/phase2_functions.sql` - Functions and seed data
3. **Phase 3**: `supabase/phase3_follows_preferences.sql` - Follows and preferences

### 3. Supabase Configuration ✓
In Supabase Dashboard:

- [ ] Add production URL to **Authentication → URL Configuration → Redirect URLs**
  - Add: `https://your-domain.vercel.app/auth/callback`
- [ ] Enable email confirmations in **Authentication → Settings**
- [ ] Configure SMTP settings for password reset emails (optional)
- [ ] Verify RLS policies are enabled on all tables

### 4. Cloudinary Configuration ✓
In Cloudinary Dashboard:

- [ ] Create unsigned upload preset for client-side uploads
- [ ] Set folder structure: `onda/avatars`, `onda/audio`, `onda/images`
- [ ] Enable automatic format optimization (f_auto, q_auto)
- [ ] Set upload restrictions (file size, formats)

### 5. Code Quality ✓
Run these commands locally before deploying:

```bash
# Check for type errors (if using TypeScript)
npm run lint

# Build locally to catch errors
npm run build

# Test the production build
npm run preview
```

## Deployment Steps

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Ready for production deployment"
   git push origin main
   ```

2. **Import to Vercel**:
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import your GitHub repository
   - Vercel will auto-detect the Vite framework

3. **Configure Environment Variables**:
   - In Vercel project settings, go to **Environment Variables**
   - Add all variables from `.env.example`
   - Make sure to add them for **Production**, **Preview**, and **Development**

4. **Deploy**:
   - Click "Deploy"
   - Wait for build to complete (usually 1-2 minutes)

### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod

# Follow prompts to set up project and environment variables
```

## Post-Deployment Tasks

### 1. Update Supabase Redirect URLs
- Go to Supabase Dashboard → Authentication → URL Configuration
- Add your production URL: `https://your-domain.vercel.app/auth/callback`

### 2. Update Environment Variables in Vercel
- In Vercel Dashboard, update `VITE_APP_URL` to your production domain

### 3. Test Core Functionality
- [ ] Landing page loads
- [ ] User signup works
- [ ] Email confirmation (if enabled)
- [ ] Login works
- [ ] Profile editing and avatar upload
- [ ] Music playback
- [ ] Playlist creation
- [ ] Like/unlike tracks
- [ ] Follow/unfollow artists
- [ ] Search functionality

### 4. Performance Testing
- [ ] Run Lighthouse audit (aim for 90+ scores)
- [ ] Check Web Vitals in production
- [ ] Test on mobile devices
- [ ] Verify lazy loading works
- [ ] Check image optimization

### 5. SEO Verification
- [ ] Test meta tags with [Open Graph Debugger](https://www.opengraph.xyz/)
- [ ] Submit sitemap to Google Search Console
- [ ] Verify robots.txt is accessible
- [ ] Check structured data with [Schema Validator](https://validator.schema.org/)

## Monitoring & Maintenance

### Error Tracking
Set up error logging service (optional):
1. Create account on Sentry, LogRocket, or similar
2. Add `VITE_ERROR_LOGGING_ENDPOINT` to environment variables
3. Errors will be automatically captured by `errorTracking.js`

### Analytics
Add analytics tracking (optional):
1. Create Google Analytics or Mixpanel account
2. Add `VITE_ANALYTICS_ID` to environment variables
3. Implement tracking in key user flows

### Database Backups
In Supabase Dashboard:
- Enable automatic daily backups
- Set up point-in-time recovery (PITR)
- Export database periodically

## Troubleshooting

### Build Fails
**Error**: "Cannot find module '@/...'"
- **Solution**: Check import aliases in `vite.config.js`

**Error**: "Environment variable not defined"
- **Solution**: Add missing variables in Vercel dashboard

### Runtime Errors
**Error**: "Failed to fetch"
- **Solution**: Check CORS settings in Supabase
- Verify API URLs are correct

**Error**: "Authentication required"
- **Solution**: Check Supabase RLS policies
- Verify JWT tokens are valid

### Performance Issues
**Slow page loads**:
- Enable CDN caching in Vercel
- Optimize images in Cloudinary
- Check bundle size with `npm run build -- --analyze`

**High memory usage**:
- Review React component memoization
- Check for memory leaks in audio player
- Optimize large lists with virtualization

## Rollback Procedure

If deployment fails:

1. **Via Vercel Dashboard**:
   - Go to Deployments tab
   - Find previous successful deployment
   - Click "..." → "Promote to Production"

2. **Via CLI**:
   ```bash
   vercel rollback
   ```

## Custom Domain Setup

1. **Add Domain in Vercel**:
   - Project Settings → Domains
   - Add your custom domain

2. **Update DNS Records**:
   - Add A record or CNAME as instructed by Vercel
   - Wait for DNS propagation (up to 48 hours)

3. **Enable HTTPS**:
   - Vercel automatically provisions SSL certificates
   - Force HTTPS redirect in `vercel.json` (already configured)

4. **Update Environment Variables**:
   - Change `VITE_APP_URL` to your custom domain
   - Redeploy for changes to take effect

## Security Checklist

- [x] CSP headers configured in `vercel.json`
- [x] XSS prevention implemented
- [x] CSRF protection in forms
- [x] Input validation on all user inputs
- [x] Rate limiting on sensitive operations
- [x] Secure headers (X-Frame-Options, etc.)
- [ ] Enable Vercel's DDoS protection
- [ ] Set up Web Application Firewall (WAF)
- [ ] Regular security audits
- [ ] Keep dependencies updated

## Performance Benchmarks

Target metrics for production:
- **Lighthouse Performance**: 90+
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Time to Interactive**: < 3.5s
- **Cumulative Layout Shift**: < 0.1
- **First Input Delay**: < 100ms

## Support

For deployment issues:
- **Vercel**: [vercel.com/support](https://vercel.com/support)
- **Supabase**: [supabase.com/support](https://supabase.com/support)
- **Cloudinary**: [support.cloudinary.com](https://support.cloudinary.com)

---

**Last Updated**: December 11, 2026
