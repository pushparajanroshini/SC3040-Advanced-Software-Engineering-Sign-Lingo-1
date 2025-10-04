# Supabase OTP Configuration Guide

## 🔧 **Configure Supabase to Send OTP Codes (Not Magic Links)**

By default, Supabase sends magic links instead of 6-digit OTP codes. Follow these steps to configure it for OTP:

### **Step 1: Configure Authentication Settings**

1. **Go to your Supabase Dashboard**
2. **Navigate to Authentication → Settings**
3. **In the "Auth Settings" section:**
   - ✅ **Enable "Email OTP"** (if not already enabled)
   - ❌ **Disable "Magic Link"** (optional, but recommended for OTP-only)
   - ✅ **Enable "Email Confirmations"**

### **Step 2: Update Email Templates**

1. **Go to Authentication → Email Templates**
2. **Click on "Magic Link" template**
3. **Replace the template content with:**

```html
<h2>Your SignLingo Verification Code</h2>
<p>Your verification code is: <strong>{{ .Token }}</strong></p>
<p>Enter this 6-digit code in the app to complete your registration/login.</p>
<p>This code will expire in 1 hour.</p>
```

4. **Click "Save"**

### **Step 3: Configure Site URL (Important!)**

1. **In Authentication → Settings**
2. **Set "Site URL" to:** `http://localhost:3000` (for development)
3. **Add to "Redirect URLs":** `http://localhost:3000/**`

### **Step 4: Test the Configuration**

1. **Restart your development server:**
   ```bash
   npm run dev
   ```

2. **Test the flow:**
   - Go to http://localhost:3000
   - Click "Register" or "Login"
   - Enter your email
   - Check your email - you should now receive a 6-digit code
   - Enter the code in the OTP verification screen

## 🔍 **Troubleshooting**

### **Still receiving magic links?**
- Make sure you disabled Magic Link in Auth Settings
- Check that the email template shows `{{ .Token }}` instead of `{{ .ConfirmationURL }}`
- Verify Site URL is set correctly

### **OTP not working?**
- Check your email (including spam folder)
- Verify the email template is saved correctly
- Make sure Email OTP is enabled in Auth Settings

### **Getting "Invalid OTP" errors?**
- Ensure you're entering the exact 6-digit code from the email
- Check that the code hasn't expired (1 hour limit)
- Try requesting a new OTP

## 📧 **Email Template Examples**

### **Magic Link Template (Default - Replace This):**
```html
<h2>Confirm your signup</h2>
<p>Follow this link to confirm your user:</p>
<p><a href="{{ .ConfirmationURL }}">Confirm your email</a></p>
```

### **OTP Template (Use This Instead):**
```html
<h2>Your SignLingo Verification Code</h2>
<p>Your verification code is: <strong>{{ .Token }}</strong></p>
<p>Enter this 6-digit code in the app to complete your registration/login.</p>
<p>This code will expire in 1 hour.</p>
```

## ✅ **Verification Checklist**

- [ ] Email OTP is enabled in Auth Settings
- [ ] Magic Link is disabled (optional)
- [ ] Email template uses `{{ .Token }}` instead of `{{ .ConfirmationURL }}`
- [ ] Site URL is set to `http://localhost:3000`
- [ ] Redirect URLs include `http://localhost:3000/**`
- [ ] Test registration flow works with 6-digit codes
- [ ] Test login flow works with 6-digit codes

Once configured correctly, users will receive 6-digit OTP codes instead of magic links!
