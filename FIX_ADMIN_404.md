# 🔧 Fix Admin Dashboard 404 Error

## ❌ Error Message

```
404
This page could not be found.
```

**URL:** http://localhost:3000/dashboard/admin

---

## 🔍 Root Cause Analysis

### Kemungkinan Penyebab:

#### 1. ⚠️ **Belum Login Sebagai Admin** (PALING SERING)

**Middleware Protection:**
```javascript
// middleware.js line 28-30
if (pathname.startsWith("/dashboard/admin") && token?.role !== "admin") {
  return NextResponse.redirect(new URL("/login", req.url));
}
```

**Artinya:**
- Jika akses `/dashboard/admin` tapi **tidak login** → Redirect ke `/login`
- Jika login tapi **bukan admin** → Redirect ke `/login`
- Hanya user dengan `role === "admin"` yang bisa akses

**Solusi:**
✅ Login dengan akun admin yang benar

---

#### 2. ⚠️ **Database Belum Setup / User Admin Tidak Ada**

**Cek Database:**
```sql
SELECT * FROM users WHERE role = 'admin';
```

**Jika tidak ada hasil:**
- Database belum di-setup
- User admin belum dibuat
- Generate demo users belum dijalankan

**Solusi:**
✅ Jalankan `node generate-demo-users.js`

---

#### 3. ⚠️ **Session Expired atau Invalid**

**Session NextAuth mungkin:**
- Expired (lebih dari 30 hari)
- Corrupt
- Tidak valid

**Solusi:**
✅ Clear browser cookies dan login lagi

---

#### 4. ⚠️ **Login dengan Role Salah**

**Contoh:**
- Login dengan `guru@starbhak.com` (role: guru)
- Coba akses `/dashboard/admin`
- ❌ Middleware block karena bukan admin

**Solusi:**
✅ Logout dan login dengan admin account

---

## ✅ Step-by-Step Fix

### Step 1: Setup Database (Jika Belum)

**Cek MySQL Running:**
```bash
# Windows - Cek service
Get-Service -Name "MySQL*"

# Atau cek port
netstat -an | findstr :3306
```

**Start MySQL:**
- XAMPP: Start MySQL di Control Panel
- WAMP: Start All Services
- Service: `net start MySQL80`

**Generate Demo Users:**
```bash
node generate-demo-users.js
```

**Expected Output:**
```
🔄 Connecting to database...
✓ Connected to MySQL!

🔐 Password hash generated

👥 Inserting demo users...

✓ admin@starbhak.com - Created successfully (admin)
✓ heni@starbhak.com - Created successfully (guru)
...

✅ Demo users setup complete!
```

---

### Step 2: Login Sebagai Admin

**Buka Browser:**
```
http://localhost:3000/login
```

**Login Credentials:**
```
Email: admin@starbhak.com
Password: password123
```

**Expected Flow:**
```
1. Submit login form
   ↓
2. NextAuth verify credentials
   ↓
3. Session created with role: "admin"
   ↓
4. Login page redirect based on role
   ↓
5. ✅ Redirect to /dashboard/admin
```

---

### Step 3: Verify Access

**After Login:**
1. URL should be: `http://localhost:3000/dashboard/admin`
2. Page shows: "Dashboard Admin"
3. Header shows: "Admin Panel"
4. No 404 error

**If Still 404:**
→ Go to Step 4

---

### Step 4: Check Browser Console

**Open DevTools (F12):**

**Check for Errors:**
```javascript
// Red errors in Console tab?
// Example errors:
- "useCounseling must be used within CounselingProvider"
- "Failed to fetch session"
- "Unauthorized"
```

**Check Network Tab:**
```
1. Click Network tab
2. Navigate to /dashboard/admin
3. Check status codes:
   - 200 = OK
   - 301/302 = Redirect (normal for middleware)
   - 404 = Not Found
   - 401 = Unauthorized
```

---

### Step 5: Verify Session

**Check Current Session:**

Open browser console (F12) and run:
```javascript
// Check session
fetch('/api/auth/session')
  .then(r => r.json())
  .then(session => {
    console.log('Session:', session);
    console.log('Role:', session?.user?.role);
  });
```

**Expected Output:**
```javascript
{
  user: {
    id: "some-uuid",
    name: "Admin Starbhak",
    email: "admin@starbhak.com",
    role: "admin"  // ✅ Must be "admin"
  }
}
```

**If role is NOT "admin":**
→ Logout and login with correct admin account

---

## 🧪 Testing Checklist

### ✅ Pre-Login Test:

- [ ] MySQL server running
- [ ] Database `sim_bk` exists
- [ ] Table `users` exists
- [ ] Admin user exists in database
- [ ] Dev server running (`npm run dev`)

**Verify Database:**
```sql
USE sim_bk;
SELECT id, name, email, role FROM users WHERE role = 'admin';
```

**Expected Result:**
```
+--------------------------------------+----------------+----------------------+-------+
| id                                   | name           | email                | role  |
+--------------------------------------+----------------+----------------------+-------+
| xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx | Admin Starbhak | admin@starbhak.com   | admin |
+--------------------------------------+----------------+----------------------+-------+
```

---

### ✅ Login Test:

- [ ] Navigate to `/login`
- [ ] Enter: admin@starbhak.com / password123
- [ ] Click "Login"
- [ ] No error message
- [ ] Redirects to `/dashboard/admin`

---

### ✅ Dashboard Test:

- [ ] Page loads (not 404)
- [ ] Shows "Dashboard Admin" heading
- [ ] Shows stats cards
- [ ] Shows user list
- [ ] No console errors
- [ ] Notification bell visible

---

## 🐛 Common Issues & Solutions

### Issue 1: "Cannot read properties of undefined (reading 'id')"

**Cause:** `currentUser` is undefined in admin dashboard

**Check:**
```javascript
// In app/dashboard/admin/page.jsx
const { currentUser } = useCounseling();
console.log('Current User:', currentUser);
```

**Solution:**
- Verify CounselingProvider wraps the app
- Check if session is loaded
- Refresh page

---

### Issue 2: Infinite Redirect Loop

**Symptoms:**
- Page keeps redirecting
- URL flickers between `/login` and `/dashboard/admin`

**Cause:**
- Session not properly set
- Middleware logic conflict

**Solution:**
```bash
# Clear all cookies
# Close browser
# Restart dev server
npm run dev
# Login again
```

---

### Issue 3: "Failed to load resource: 404"

**Check Network Tab:**
```
GET /dashboard/admin → 404
```

**Possible Causes:**
1. File `app/dashboard/admin/page.jsx` not found
2. Build cache issue
3. Next.js not detecting route

**Solution:**
```bash
# Stop server (Ctrl+C)
# Delete .next folder
Remove-Item -Recurse -Force .next
# Restart
npm run dev
```

---

### Issue 4: Middleware Blocking Even with Admin Role

**Debug Middleware:**

Add console.log to `middleware.js`:
```javascript
export async function middleware(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  console.log('Middleware:', {
    pathname,
    role: token?.role,
    hasToken: !!token
  });

  // ... rest of code
}
```

**Check Server Console:**
```
Middleware: { pathname: '/dashboard/admin', role: 'admin', hasToken: true }
```

**If role is NOT "admin":**
→ Database issue, regenerate users

---

## 📋 Quick Fix Commands

```bash
# 1. Stop server
Ctrl+C

# 2. Clear cache
Remove-Item -Recurse -Force .next

# 3. Clear node_modules (if needed)
Remove-Item -Recurse -Force node_modules
npm install

# 4. Restart database
# Stop MySQL
# Start MySQL

# 5. Regenerate demo users
node generate-demo-users.js

# 6. Restart server
npm run dev

# 7. Clear browser cache
# Ctrl+Shift+Delete → Clear cookies

# 8. Login again
# http://localhost:3000/login
# admin@starbhak.com / password123
```

---

## ✅ Final Verification

### Working Admin Dashboard Should Show:

```
URL: http://localhost:3000/dashboard/admin

Header:
┌─────────────────────────────────────────────┐
│ Admin Panel                    [Bell] Admin  │
│ Kelola pengguna, tambah guru BK             │
└─────────────────────────────────────────────┘

Title:
┌─────────────────────────────────────────────┐
│         Dashboard Admin                      │
│  Kelola Pengguna, Tambah guru BK...         │
└─────────────────────────────────────────────┘

Stats Cards:
┌────────┬────────┬────────┬────────┐
│ Users  │ Guru   │ Siswa  │ Sessions│
│   10   │   4    │   5    │    12   │
└────────┴────────┴────────┴────────┘

User Table:
┌─────────────────┬──────────────────────┬────────┐
│ Name            │ Email                │ Role   │
│ Admin Starbhak  │ admin@starbhak.com   │ admin  │
│ Heni Guru       │ heni@starbhak.com    │ guru   │
│ ...             │ ...                  │ ...    │
└─────────────────┴──────────────────────┴────────┘
```

---

## 🎉 Summary

### Main Causes of 404:

1. ✅ **Not logged in as admin** (90% of cases)
2. ✅ Database not setup / admin user missing
3. ✅ Session expired
4. ✅ Wrong role

### Solutions:

1. ✅ Setup database: `node generate-demo-users.js`
2. ✅ Login with: admin@starbhak.com / password123
3. ✅ Clear cookies if session issue
4. ✅ Restart server if cache issue

### Verification:

```javascript
// Check session
fetch('/api/auth/session').then(r => r.json()).then(console.log);

// Expected: { user: { role: "admin" } }
```

**Jika masih 404 setelah semua step, screenshot error di console!** 📸
