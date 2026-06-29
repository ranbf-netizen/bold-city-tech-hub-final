# Authentication Flow

Auth Provider: **Supabase Auth**
Session Strategy: **httpOnly cookie (server-side)**

---

## Auth Methods Supported

| Method | Status |
|--------|--------|
| Email + Password | ✅ Phase 2 |
| Google OAuth | 🔜 Future |
| Magic Link | 🔜 Future |

---

## Flow 1: Registration

```
1. User fills Register form
   → email, password, firstName, lastName

2. Client calls Server Action: registerUser()
   → Zod validates input
   → Check email not already in DB

3. supabase.auth.signUp({ email, password })
   → Supabase creates auth user
   → Sends verification email

4. Server Action creates Profile record in DB
   → users table (id from Supabase, email, role: CUSTOMER)
   → profiles table (firstName, lastName)

5. Redirect to /verify-email page
   → "Check your inbox to verify your account"

6. User clicks email link
   → Supabase verifies email
   → Redirect to /dashboard
   → Set emailVerified = true in DB
```

---

## Flow 2: Login

```
1. User fills Login form
   → email, password

2. Client calls Server Action: loginUser()
   → Zod validates input

3. supabase.auth.signInWithPassword({ email, password })
   → On success: session cookie set automatically

4. Check user record exists in DB
   → If not (edge case): create profile

5. Redirect to /dashboard
   → Role-based: ADMIN / SUPER_ADMIN → /admin
```

---

## Flow 3: Logout

```
1. User clicks "Log out"
2. Server Action: logoutUser()
   → supabase.auth.signOut()
   → Clears session cookie
3. Redirect to /login
```

---

## Flow 4: Password Reset

```
1. User visits /forgot-password
   → Enters email address

2. Server Action: requestPasswordReset()
   → supabase.auth.resetPasswordForEmail(email, {
       redirectTo: '/reset-password'
     })
   → Always returns success (don't reveal if email exists)

3. User receives email → clicks link
   → Supabase redirects to /reset-password?token=...

4. User enters new password
   → Server Action: resetPassword()
   → supabase.auth.updateUser({ password: newPassword })
   → Redirect to /login with success message
```

---

## Route Protection

### Middleware (`middleware.ts`)

```ts
// Runs on every request
// Checks Supabase session cookie

Protected routes:
  /dashboard/*   → requires CUSTOMER or higher
  /admin/*       → requires ADMIN or SUPER_ADMIN
  
Public routes (always accessible):
  /
  /services/*
  /portfolio
  /pricing
  /about
  /blog/*
  /contact
  /faq
  /login
  /register
  /forgot-password
  /reset-password
```

### Server Action Guard Pattern

```ts
// Every protected Server Action starts with:
const { user } = await getAuthUser();
if (!user) throw new Error('Unauthorized');
if (user.role !== 'ADMIN') throw new Error('Forbidden');
```

---

## Session Management

| Property | Value |
|----------|-------|
| Session storage | Supabase-managed httpOnly cookie |
| Access token lifetime | 1 hour (Supabase default) |
| Refresh token | Auto-refreshed by Supabase client |
| Logout | Clears session server-side |

---

## Role System

| Role | Can Access |
|------|-----------|
| GUEST | Public pages only |
| CUSTOMER | /dashboard/* |
| ADMIN | /admin/* + /dashboard/* |
| SUPER_ADMIN | Everything + role management |

Role is stored in the `users` table (`role` column) — **not** in the Supabase auth metadata, so it's always under our control.

---

## Security Measures

- Passwords never stored by us — Supabase handles hashing (bcrypt)
- Session cookie: `httpOnly`, `secure`, `SameSite=Lax`
- Email verification required before full access
- Rate limiting on auth endpoints (Supabase + middleware)
- All Server Actions validate session before any DB operation

---

## Helper Functions (`lib/auth.ts`)

```ts
getAuthUser()          // Returns current user or null
requireAuth()          // Returns user or throws Unauthorized
requireRole(role)      // Returns user or throws Forbidden
getUserProfile()       // Returns user + profile combined
```
