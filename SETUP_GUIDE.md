# SignLingo Account Management Setup Guide

This guide will walk you through setting up the account management system with Supabase authentication.

## Prerequisites
- A Supabase account (free tier available)
- Node.js and npm installed
- Your project already has the frontend code

## Step 1: Create Supabase Project

1. **Go to [supabase.com](https://supabase.com)**
2. **Click "Start your project"**
3. **Sign up/Login with GitHub, Google, or email**
4. **Click "New Project"**
5. **Fill in project details:**
   - Organization: Create new or use existing
   - Project name: `signlingo-auth` (or your preferred name)
   - Database password: Generate a strong password (save this!)
   - Region: Choose closest to your users
6. **Click "Create new project"**
7. **Wait for project to be ready (2-3 minutes)**

## Step 2: Get Supabase Credentials

1. **In your Supabase dashboard, go to Settings > API**
2. **Copy these values:**
   - Project URL (starts with `https://`)
   - Project API keys > `anon` `public` key (long string)

## Step 3: Configure Environment Variables

1. **Navigate to your frontend directory:**
   ```bash
   cd app/frontend
   ```

2. **Create environment file:**
   ```bash
   cp .env.local.example .env.local
   ```

3. **Edit `.env.local` and add your credentials:**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-anon-key-here
   ```

## Step 4: Set Up Database Schema

1. **In Supabase dashboard, go to SQL Editor**
2. **Click "New query"**
3. **Copy and paste the entire content from `supabase-schema.sql`**
4. **Click "Run" to execute the SQL**

This creates:
- `profiles` table for user data
- Row Level Security policies
- Triggers for automatic profile creation
- Updated timestamp handling

## Step 5: Configure Authentication

1. **Go to Authentication > Settings in Supabase dashboard**
2. **Under "Auth Providers", ensure Email is enabled**
3. **Under "Site URL", add your development URL:**
   - `http://localhost:3000` (for local development)
4. **Under "Redirect URLs", add:**
   - `http://localhost:3000/**` (for local development)
   - Your production domain when ready

## Step 6: Test the Setup

1. **Start your development server:**
   ```bash
   cd app/frontend
   npm run dev
   ```

2. **Open http://localhost:3000**
3. **Try the registration flow:**
   - Click "Register"
   - Enter your email
   - Check your email for OTP
   - Enter OTP to complete registration

4. **Test the account page:**
   - After login, go to Account in the navbar
   - Try editing your profile
   - Test logout functionality

## Step 7: Verify Database

1. **In Supabase dashboard, go to Table Editor**
2. **Check the `profiles` table**
3. **You should see your user profile data**

## Troubleshooting

### Common Issues:

**"Invalid API key" error:**
- Double-check your `.env.local` file
- Make sure there are no extra spaces or quotes
- Restart your development server

**"Email not found" during login:**
- Make sure you're using the same email you registered with
- Check Supabase Authentication > Users to see registered users

**OTP not received:**
- Check spam folder
- Verify email configuration in Supabase
- Try resending OTP

**Database errors:**
- Make sure you ran the SQL schema correctly
- Check Table Editor to see if `profiles` table exists
- Verify RLS policies are enabled

### Getting Help:

1. **Check Supabase logs:** Dashboard > Logs
2. **Check browser console:** F12 > Console tab
3. **Verify environment variables:** Make sure they're loaded correctly

## Next Steps

Once everything is working:

1. **Deploy to production** (Vercel, Netlify, etc.)
2. **Update Supabase redirect URLs** with your production domain
3. **Set up email templates** in Supabase for better UX
4. **Add additional profile fields** as needed
5. **Implement user roles** if needed

## Security Notes

- Never commit `.env.local` to version control
- Use environment variables in production
- Regularly update Supabase dependencies
- Monitor authentication logs for suspicious activity

## Support

If you encounter issues:
1. Check the Supabase documentation
2. Review the browser console for errors
3. Verify all environment variables are set correctly
4. Make sure the database schema was applied successfully
