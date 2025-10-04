# Account Management Setup

This document explains how to set up the account management features with Supabase authentication.

## Features Implemented

### 1. Account Management Page (`/main/account`)
- **Profile editing**: Users can update their full name and learning goals
- **Account information**: Shows member since date and last updated
- **Logout functionality**: Secure logout with session clearing
- **Real-time updates**: Changes are immediately reflected in the UI

### 2. OTP Authentication Flow
- **Email-based OTP**: No passwords required, uses Supabase's built-in OTP system
- **Registration flow**: New users get OTP via email
- **Login flow**: Existing users get OTP via email
- **Verification**: 6-digit OTP verification with resend functionality
- **Auto-redirect**: Successful verification redirects to main dashboard

### 3. Navigation Updates
- **Account link**: Added to navbar footer, links to `/main/account`
- **Logout button**: Functional logout with Supabase session clearing
- **Consistent styling**: Matches existing navbar design patterns

## Setup Instructions

### 1. Supabase Project Setup
1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Copy `.env.local.example` to `.env.local` and fill in your credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
   ```

### 2. Database Schema
1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the SQL commands from `supabase-schema.sql` to create the required tables and policies

### 3. Authentication Configuration
1. In Supabase dashboard, go to Authentication > Settings
2. Enable email authentication
3. Configure email templates if needed
4. Set up redirect URLs (add your domain to allowed origins)

### 4. Environment Variables
Make sure to set up the following environment variables in your deployment platform (Vercel, Netlify, etc.):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

## File Structure

```
app/frontend/src/app/
├── main/
│   └── account/
│       └── page.tsx          # Account management page
├── auth/
│   ├── auth.tsx              # Updated with OTP flow
│   ├── login.tsx             # Updated for OTP login
│   ├── register.tsx          # Updated for OTP registration
│   └── otp.tsx               # OTP verification component
└── main/navigation/
    └── navbar.tsx            # Updated with logout functionality
```

## Key Features

### Security
- **Row Level Security (RLS)**: Users can only access their own profile data
- **OTP-based auth**: No password storage, more secure than traditional auth
- **Session management**: Proper session handling with Supabase

### User Experience
- **Consistent styling**: Matches existing Mantine design system
- **Loading states**: Proper loading indicators during operations
- **Error handling**: User-friendly error messages
- **Success feedback**: Clear confirmation of successful operations

### Technical Implementation
- **TypeScript**: Full type safety for all components
- **Supabase integration**: Uses official Supabase client
- **React hooks**: Modern React patterns with useState and useEffect
- **Form handling**: Controlled components with validation

## Usage

1. **Registration**: Users enter email, receive OTP, verify to create account
2. **Login**: Users enter email, receive OTP, verify to access account
3. **Profile Management**: Users can edit name and learning goals in `/main/account`
4. **Logout**: Users can securely logout from navbar or account page

## Next Steps

To extend this implementation:
1. Add profile picture upload functionality
2. Implement learning goal tracking and reminders
3. Add email preferences and notification settings
4. Create admin panel for user management
5. Add social login options (Google, GitHub, etc.)
